import { ImageResponse } from "next/og";

import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  OGImage,
} from "@/shared/components/og-image";
import {
  ABOUT_HEADING,
  ABOUT_TAGLINE,
  ABOUT_TITLE,
} from "@/shared/constants/app";
import { loadOGFonts } from "@/shared/utils/load-og-fonts";

export const alt = ABOUT_TITLE;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return new ImageResponse(
    <OGImage title={ABOUT_HEADING} description={ABOUT_TAGLINE} />,
    { ...size, fonts: await loadOGFonts() },
  );
}
