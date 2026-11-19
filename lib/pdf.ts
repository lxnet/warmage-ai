import "server-only";
import { PDFParse } from "pdf-parse";

export async function extractPdfText(bytes: Buffer): Promise<string> {
  const parser = new PDFParse({ data: new Uint8Array(bytes) });
  try {
    // Ignore generated page numbers when detecting an image-only PDF.
    const result = await parser.getText({ pageJoiner: "" });
    return typeof result.text === "string" ? result.text : "";
  } finally {
    await parser.destroy();
  }
}
