import { ImageResponse } from "next/og";

import { AppIcon } from "@/shared/components/app-icon";

// A multiple of 48, which is what Google asks for in search results.
export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<AppIcon size={size.width} radius={22} />, size);
}
