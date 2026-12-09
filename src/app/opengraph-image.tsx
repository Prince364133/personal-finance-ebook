import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #7A1820 0%, #4B0D13 60%, #2B0609 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span
            style={{
              background: "#FDE2B8",
              color: "#4B0D13",
              fontWeight: 800,
              fontSize: "24px",
              padding: "8px 18px",
              borderRadius: "8px",
              letterSpacing: "3px",
            }}
          >
            THIR30
          </span>
          <span style={{ fontSize: "24px", color: "#FDE2B8", fontWeight: 600 }}>
            INDIA ₹ EDITION · 93-PAGE WORKBOOK + INTERACTIVE READER
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "68px", fontWeight: 800, lineHeight: 1.08 }}>
            Your loans shouldn&apos;t control your life.
          </div>
          <div style={{ fontSize: "30px", color: "#FAF6F5", opacity: 0.92 }}>
            30 days. 30 actions. One smarter repayment plan — ₹199 Digital Kit
          </div>
        </div>

        <div style={{ fontSize: "22px", color: "#FDE2B8" }}>
          Includes Fillable PDF + 3D Swipe Reader + Live Calculators + 5-Tab Excel Pack
        </div>
      </div>
    ),
    { ...size },
  );
}
