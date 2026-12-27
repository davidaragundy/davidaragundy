import type { SVGProps } from "react";

/**
 * A "d" with a cut in its stem, so what's below the cut is an "a". Shared by the
 * header, the icons and the share images, which can't read CSS: pass them a
 * `color`.
 */
export const Logo = ({
  color = "currentColor",
  ...props
}: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 34 48" fill="none" aria-hidden="true" {...props}>
    <circle cx="17" cy="31" r="13.25" stroke={color} strokeWidth="7.5" />
    <path fill={color} d="M26.5 10 34 14v34h-7.5zM26.5 0H34v10.5l-7.5-4z" />
  </svg>
);
