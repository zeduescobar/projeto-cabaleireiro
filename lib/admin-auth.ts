import { NextRequest } from "next/server";

export function isAdmin(req: NextRequest): boolean {
  const cookie = req.cookies.get("admin_token")?.value;
  const header = req.headers.get("x-admin-token");
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return cookie === expected || header === expected;
}
