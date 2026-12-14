import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name} — ${site.tagline}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f4ec",
          color: "#141210",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #ddd6c6",
            paddingBottom: "20px",
            fontSize: 20,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#6b6459",
          }}
        >
          <span>Arsip Patch ID</span>
          <span>Katalog terjemahan Indonesia</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: "900px",
            }}
          >
            Patch Indonesia, diarsipkan rapi.
          </div>
          <div style={{ fontSize: 26, color: "#6b6459", maxWidth: "820px" }}>
            Format patch, region ROM, dan hash sumber tercatat. Hanya tautan,
            tanpa menyimpan ROM.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: "1px solid #ddd6c6",
            paddingTop: "20px",
            fontSize: 20,
            color: "#6b6459",
          }}
        >
          <span>{new URL(site.url).host}</span>
          <span style={{ color: "#2f5d46" }}>IPS / BPS / xdelta / PPF</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
