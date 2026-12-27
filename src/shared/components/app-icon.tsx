import { Logo } from "@/shared/components/logo";
import { OG_COLORS } from "@/shared/constants/og";

export const AppIcon = ({
  size,
  radius = 0,
}: {
  size: number;
  radius?: number;
}) => {
  const height = size * 0.68;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: OG_COLORS.background,
        borderRadius: radius,
      }}
    >
      <Logo
        color={OG_COLORS.foreground}
        width={(height * 34) / 48}
        height={height}
      />
    </div>
  );
};
