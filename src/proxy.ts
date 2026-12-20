import { NextResponse, type NextRequest } from "next/server";

// - www.truecolorsbykat.lu → truecolorsbykat.lu (one address only, better for Google)
// - the bare address opens the English site; visitors switch to French with the EN · FR links
export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (host.startsWith("www.")) {
    const url = new URL(req.url);
    url.host = host.slice(4);
    url.port = "";
    url.protocol = "https:";
    if (url.pathname === "/") url.pathname = "/en";
    return NextResponse.redirect(url, 308);
  }
  if (req.nextUrl.pathname === "/") return NextResponse.redirect(new URL("/en", req.url));
  return NextResponse.next();
}

// Every page except Next.js files and static images
export const config = { matcher: ["/((?!_next/|api/|favicon|.*\\.(?:png|jpg|jpeg|svg|ico|webp|txt|xml)$).*)"] };
