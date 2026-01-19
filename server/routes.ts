import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Conversation Management
  app.post(api.conversations.create.path, async (req, res) => {
    const conversation = await storage.createConversation();
    res.status(201).json({ id: conversation.id });
  });

  app.get(api.conversations.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    
    const messages = await storage.getMessages(id);
    res.json({ id: conversation.id, messages });
  });

  // Chat Logic
  app.post(api.chat.sendMessage.path, async (req, res) => {
    try {
      const { conversationId, message } = api.chat.sendMessage.input.parse(req.body);

      // 1. Store User Message
      await storage.addMessage({
        conversationId,
        role: "user",
        content: message,
      });

      // 2. Interpret Intent using OpenAI
      // We want to extract search parameters for the Bahia API
      const intentResponse = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          {
            role: "system",
            content: `You are an assistant for the Bahia State Government Service Portal. 
            Interpret the user's request and extract keywords for searching public services.
            Return a JSON object with:
            - search_text: string (The MOST RELEVANT search keywords. Keep it brief. For "rg", use "identidade". For "segunda via rg", use "segunda via identidade")
            - intent: "search" | "chat" (if they are just saying hi, use chat)
            - direct_response: string (if intent is chat, provide a friendly response here)`
          },
          { role: "user", content: message }
        ],
        response_format: { type: "json_object" }
      });

      const intentData = JSON.parse(intentResponse.choices[0].message.content || "{}");
      console.log("Intent Data:", intentData);

      let assistantContent = intentData.direct_response || "I'm searching for that information...";
      let services = [];

      // 3. Call Bahia API if intent is search
      if (intentData.intent === "search" || intentData.search_text) {
        try {
          const searchText = encodeURIComponent(intentData.search_text || "");
          const apiUrl = `https://servicosaocidadao.ba.gov.br/api/conteudo/v3/catalogo/pesquisa-avancada?texto=${searchText}&categorias=&orgaos=`;
          
          console.log("Fetching from:", apiUrl);
          const apiRes = await fetch(apiUrl);
          
          if (apiRes.ok) {
            const data = await apiRes.json();
            // Assuming data is the array or data.content is the array. 
            // Based on similar APIs, let's inspect what we get.
            // If it's a list, take top 5.
            
            // NOTE: Since we don't know the exact structure, we'll try to adapt.
            // Usually these return { content: [...], ... } or just [...]
            
            let results = [];
            if (Array.isArray(data)) {
              results = data;
            } else if (data.content && Array.isArray(data.content)) {
              results = data.content;
            } else if (data.results && Array.isArray(data.results)) {
              results = data.results;
            }

            services = results.slice(0, 5).map((item: any) => ({
              id: item.id || item.codigo || String(Math.random()),
              nome: item.nome || item.titulo || "Service",
              descricao: item.descricao || item.resumo || "",
              url: item.url || item.link || `https://www.ba.gov.br/servico/${item.slug || item.id}`,
              categoria: item.categoria?.nome || "",
              orgao: item.orgao?.nome || ""
            }));

            // 4. Summarize results with OpenAI
            if (services.length > 0) {
              const summaryRes = await openai.chat.completions.create({
                model: "gpt-5.1",
                messages: [
                  {
                    role: "system",
                    content: "Summarize the following service search results for the user in Portuguese. Do NOT include any URLs or links in your text response. Just explain what the services are and mention that details are available in the cards below."
                  },
                  { role: "user", content: JSON.stringify(services) }
                ]
              });
              assistantContent = summaryRes.choices[0].message.content || "Encontrei estes serviços para você:";
            } else {
              assistantContent = `I couldn't find any specific services matching "${intentData.search_text}". Try rephrasing your search.`;
            }
          } else {
            console.error("Bahia API Error:", apiRes.status, apiRes.statusText);
            assistantContent = "I encountered an error connecting to the service portal. Please try again later.";
          }
        } catch (error) {
          console.error("Fetch Error:", error);
          assistantContent = "I'm having trouble accessing the government services right now.";
        }
      }

      // 5. Store Assistant Message
      await storage.addMessage({
        conversationId,
        role: "assistant",
        content: assistantContent,
        metadata: { services }
      });

      // 6. Return Response
      res.json({
        role: "assistant",
        content: assistantContent,
        metadata: { services }
      });

    } catch (error) {
      console.error("Chat Error:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  return httpServer;
}
