import { NextResponse } from "next/server";
import { storage } from "@server/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  const { id } = params;
  const conversationId = Number(id);
  if (!Number.isFinite(conversationId)) {
    return NextResponse.json({ message: "Invalid conversation id" }, { status: 400 });
  }

  const conversation = await storage.getConversation(conversationId);
  if (!conversation) {
    return NextResponse.json({ message: "Conversation not found" }, { status: 404 });
  }

  const messages = await storage.getMessages(conversationId);
  return NextResponse.json({ id: conversation.id, messages });
}

