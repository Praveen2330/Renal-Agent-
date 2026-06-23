import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // Dummy webhook handler
  return NextResponse.json({ success: true });
}
