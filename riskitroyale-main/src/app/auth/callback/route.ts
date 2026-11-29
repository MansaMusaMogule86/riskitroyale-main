import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/server/auth/client";

export async function GET(request: NextRequest) {
  const origin = process.env.ROYAL_APP_ORIGIN || request.nextUrl.origin;
  const client = await authClient();
  const code = request.nextUrl.searchParams.get("code");
  if (client && code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/login/update", origin));
  }
  return NextResponse.redirect(new URL("/login/recovery?expired=1", origin));
}
