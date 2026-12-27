import { ImageResponse } from "next/og";

import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  OGImage,
} from "@/shared/components/og-image";
import {
  PROJECTS_HEADING,
  PROJECTS_TAGLINE,
  PROJECTS_TITLE,
} from "@/shared/constants/app";
import { loadOGFonts } from "@/shared/utils/load-og-fonts";

export const alt = PROJECTS_TITLE;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return new ImageResponse(
    <OGImage title={PROJECTS_HEADING} description={PROJECTS_TAGLINE} />,
    { ...size, fonts: await loadOGFonts() },
  );
}
