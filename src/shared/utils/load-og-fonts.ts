import fs from "fs/promises";
import path from "path";
import { cacheLife } from "next/cache";

/**
 * Satori (behind ImageResponse) needs raw TTF bytes. The `geist` package only
 * exposes a next/font object for the browser through its exports map, and ships
 * woff2, which satori cannot parse — so the TTFs are vendored here, as the
 * Next.js docs recommend. Build-time only; never shipped to the client.
 *
 * They are the package's TTFs minus the GPOS (kerning) table. Satori draws words
 * with kerning but measures them without it, which leaves uneven gaps between
 * words, and it has no option to turn kerning off.
 *
 * Cached so the OG images that use it can still be prerendered.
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

  const [regular, medium] = await Promise.all([
    readFont("Geist-Regular.ttf"),
    readFont("Geist-Medium.ttf"),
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
      data: medium,
      weight: 500 as const,
      style: "normal" as const,
    },
  ];
};
