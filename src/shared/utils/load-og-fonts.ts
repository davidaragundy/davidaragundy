import fs from "fs/promises";
import path from "path";
import { cacheLife } from "next/cache";

/**
 * Satori (behind ImageResponse) needs raw TTF bytes. The `geist` package only
 * exposes a next/font object for the browser through its exports map, and ships
 * woff2, which satori cannot parse — so the TTFs are vendored here, as the
 * Next.js docs recommend. Build-time only; never shipped to the client.
 *
 * Cached so the OG images and icons that use it can still be prerendered.
 */
const FONTS_DIR = path.join(process.cwd(), "src", "shared", "fonts");

// Satori needs an ArrayBuffer, and a cached Buffer comes back as a plain
// Uint8Array view, so hand over the underlying bytes instead.
const readFont = async (file: string) => {
  const font = await fs.readFile(path.join(FONTS_DIR, file));

  return font.buffer.slice(
    font.byteOffset,
    font.byteOffset + font.byteLength,
  ) as ArrayBuffer;
};

export const loadOGFonts = async () => {
  "use cache";
  cacheLife("max");

  const [regular, bold] = await Promise.all([
    readFont("Geist-Regular.ttf"),
    readFont("Geist-Bold.ttf"),
  ]);

  return [
    {
      name: "Geist",
      data: regular,
      weight: 400 as const,
      style: "normal" as const,
    },
    {
      name: "Geist",
      data: bold,
      weight: 700 as const,
      style: "normal" as const,
    },
  ];
};
