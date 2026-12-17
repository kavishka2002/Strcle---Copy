import documents from "../../src/data/verified-documents.json";
import pictures from "../../src/data/verified-picture-sheets.json";
import { GET as download } from "../api/picture-sheet/route";

// Keep old bookmarked public URLs working after the originals move to Drive.
export async function GET(request: Request, context: { params: Promise<{ asset: string[] }> }) {
  const path = (await context.params).asset.join("/");
  const file = Object.hasOwn(documents.files, path)
    ? (documents.files as Record<string, string>)[path]
    : Object.hasOwn(pictures.files, path) ? path : null;
  if (!file) return new Response(null, { status: 404 });
  const url = new URL("/api/picture-sheet", request.url);
  url.searchParams.set("file", file);
  return download(new Request(url));
}
