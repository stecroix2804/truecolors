import { NextResponse, type NextRequest } from "next/server";

// Sends visitors of the bare address (truecolorsbykat.lu) to the French or English site, by browser language.
export function proxy(req: NextRequest) {
  const accept = req.headers.get("accept-language") || "";
  const prefersEnglish = /^en\b/i.test(accept.trim());
  return NextResponse.redirect(new URL(prefersEnglish ? "/en" : "/fr", req.url));
}

export const config = { matcher: ["/"] };
