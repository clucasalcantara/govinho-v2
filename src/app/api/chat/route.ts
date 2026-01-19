import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "@server/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeServiceUrl(item: any): string | undefined {
  const toAbsoluteUrl = (raw: string): string | undefined => {
    const trimmed = raw.trim();
    if (!trimmed || /undefined|null/i.test(trimmed)) return undefined;

    // Absolute
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.startsWith("//")) return `https:${trimmed}`;

    // Domain-like (missing scheme)
    if (/^(www\.)/i.test(trimmed)) return `https://${trimmed}`;
    if (/^(ba\.gov\.br)/i.test(trimmed)) return `https://${trimmed}`;
    if (/^(www\.ba\.gov\.br)/i.test(trimmed)) return `https://${trimmed}`;

    // Relative
    if (trimmed.startsWith("/")) return `https://www.ba.gov.br${trimmed}`;
    if (/^servico\//i.test(trimmed)) return `https://www.ba.gov.br/${trimmed}`;

    return undefined;
  };

  const candidates = [
    item?.url,
    item?.link,
    item?.href,
    item?.linkAcesso,
    item?.urlAcesso,
    item?.url_acesso,
    item?.urlServico,
    item?.url_servico,
    item?.urlAcessoServico,
    item?.url_acesso_servico,
    item?.links?.[0]?.url,
    item?.links?.[0]?.href,
  ].filter((v) => typeof v === "string" && v.trim().length > 0) as string[];

  for (const raw of candidates) {
    const abs = toAbsoluteUrl(raw);
    if (abs) return abs;
  }

  const slugOrId =
    item?.slug ??
    item?.slugServico ??
    item?.slug_servico ??
    item?.id ??
    item?.codigo ??
    item?.codigoServico ??
    item?.codigo_servico;

  if (slugOrId === undefined || slugOrId === null) return undefined;
  const token = String(slugOrId).trim();
  if (!token || /undefined|null/i.test(token)) return undefined;

  return `https://www.ba.gov.br/servico/${encodeURIComponent(token)}`;
}

const openai = new OpenAI({
  apiKey: process.env.TOGETHER_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL:
    process.env.TOGETHER_BASE_URL ??
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ??
    "https://api.together.xyz/v1",
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { conversationId, message } = api.chat.sendMessage.input.parse(body);

    // 1) Store user message
    await storage.addMessage({
      conversationId,
      role: "user",
      content: message,
    });

    // 2) Interpret intent
    const intentResponse = await openai.chat.completions.create({
      model: "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      messages: [
        {
          role: "system",
          content: `You are an assistant for the Bahia State Government Service Portal.
Interpret the user's request and extract keywords for searching public services.
Return a JSON object with:
- search_text: string (The MOST RELEVANT search keywords. Keep it brief. For "rg", use "identidade". For "segunda via rg", use "segunda via identidade")
- intent: "search" | "chat" (if they are just saying hi, use chat)
- direct_response: string (if intent is chat, provide a friendly response here)`,
        },
        { role: "user", content: message },
      ],
      response_format: { type: "json_object" },
    });

    const intentData = JSON.parse(intentResponse.choices[0].message.content || "{}") as {
      search_text?: string;
      intent?: "search" | "chat";
      direct_response?: string;
    };

    let assistantContent = intentData.direct_response || "Estou procurando essa informação...";
    let services: any[] = [];

    // 3) Call Bahia API if intent is search
    if (intentData.intent === "search" || intentData.search_text) {
      try {
        const searchText = encodeURIComponent(intentData.search_text || "");
        const apiUrl = `https://servicosaocidadao.ba.gov.br/api/conteudo/v3/catalogo/pesquisa-avancada?texto=${searchText}&categorias=&orgaos=`;
        const apiRes = await fetch(apiUrl);

        if (apiRes.ok) {
          const data = await apiRes.json();
          let results: any[] = [];
          if (Array.isArray(data)) results = data;
          else if (data?.content && Array.isArray(data.content)) results = data.content;
          else if (data?.results && Array.isArray(data.results)) results = data.results;

          services = results.slice(0, 5).map((item: any) => ({
            id: item.id || item.codigo || String(Math.random()),
            nome: item.nome || item.titulo || "Serviço",
            descricao: item.descricao || item.resumo || "",
            url: normalizeServiceUrl(item),
            categoria: item.categoria?.nome || "",
            orgao: item.orgao?.nome || "",
          }));

          // 4) Summarize results
          if (services.length > 0) {
            const summaryRes = await openai.chat.completions.create({
              model: "meta-llama/Llama-4-Scout-17B-16E-Instruct",
              messages: [
                {
                  role: "system",
                  content:
                    "Summarize the following service search results for the user in Portuguese. Do NOT include any URLs or links in your text response. Just explain what the services are and mention that details are available in the cards below.",
                },
                { role: "user", content: JSON.stringify(services) },
              ],
            });
            assistantContent =
              summaryRes.choices[0].message.content || "Encontrei estes serviços para você:";
          } else {
            assistantContent = `Não encontrei serviços específicos para "${intentData.search_text}". Tente reformular sua busca.`;
          }
        } else {
          assistantContent =
            "Encontrei um erro ao conectar ao portal de serviços. Por favor, tente novamente mais tarde.";
        }
      } catch {
        assistantContent = "Estou com dificuldade para acessar os serviços do governo agora.";
      }
    }

    // 5) Store assistant message
    await storage.addMessage({
      conversationId,
      role: "assistant",
      content: assistantContent,
      metadata: { services },
    });

    // 6) Return response
    return NextResponse.json({
      role: "assistant",
      content: assistantContent,
      metadata: { services },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }
    console.error("Chat Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

