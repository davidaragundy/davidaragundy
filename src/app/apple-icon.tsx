import { ImageResponse } from "next/og";

import { AppIcon } from "@/shared/components/app-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Square on purpose: iOS rounds the corners itself.
export default function AppleIcon() {
  return new ImageResponse(<AppIcon size={size.width} />, size);
}
