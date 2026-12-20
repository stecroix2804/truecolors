import { NextResponse, type NextRequest } from "next/server";

// The bare address (truecolorsbykat.lu) opens the English site; visitors switch to French with the EN · FR links.
export function proxy(req: NextRequest) {
  return NextResponse.redirect(new URL("/en", req.url));
}

export const config = { matcher: ["/"] };
