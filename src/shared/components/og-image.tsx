import { Logo } from "@/shared/components/logo";
import { AUTHOR_NAME, SITE_DOMAIN } from "@/shared/constants/app";
import { OG_COLORS } from "@/shared/constants/og";

export const OG_SIZE = { width: 1200, height: 630 };

export const OG_CONTENT_TYPE = "image/png";

const truncate = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;

export const OGImage = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      background: OG_COLORS.background,
      color: OG_COLORS.foreground,
      fontFamily: "Geist",
      padding: 72,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: 28,
        letterSpacing: -0.7,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Logo color={OG_COLORS.foreground} width={34} height={48} />
        <div style={{ display: "flex", fontWeight: 500 }}>{AUTHOR_NAME}</div>
      </div>

      <div style={{ display: "flex", color: OG_COLORS.mutedForeground }}>
        {SITE_DOMAIN}
      </div>
    </div>

    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          maxWidth: 1000,
          fontSize: 92,
          fontWeight: 500,
          letterSpacing: -5.5,
          lineHeight: 1.1,
          textWrap: "balance",
        }}
      >
        {truncate(title, 80)}
      </div>

      <div
        style={{
          display: "flex",
          maxWidth: 900,
          marginTop: 32,
          fontSize: 32,
          lineHeight: 1.45,
          color: OG_COLORS.mutedForeground,
        }}
      >
        {truncate(description, 140)}
      </div>
    </div>
  </div>
);
