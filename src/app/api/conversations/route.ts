import { NextResponse } from "next/server";
import { storage } from "@server/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const conversation = await storage.createConversation();
  return NextResponse.json({ id: conversation.id }, { status: 201 });
}

