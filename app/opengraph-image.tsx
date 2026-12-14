import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name} — ${site.tagline}`;

function fontFile(pkg: string, file: string) {
  return readFileSync(
    join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file),
  );
}

const archivoBlack = fontFile(
  "archivo-black",
  "archivo-black-latin-400-normal.woff",
);
const archivoRegular = fontFile("archivo", "archivo-latin-400-normal.woff");
const archivoSemiBold = fontFile("archivo", "archivo-latin-600-normal.woff");

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f1f0ea",
          color: "#0e0e0c",
          padding: "56px 64px 48px",
          fontFamily: "Archivo",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid #0e0e0c",
            paddingBottom: "18px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: 40,
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#0e0e0c",
                color: "#f1f0ea",
                fontFamily: "Archivo Black",
                fontSize: 17,
              }}
            >
              AP
            </div>
            <span
              style={{
                fontFamily: "Archivo Black",
                fontSize: 19,
                letterSpacing: "0.01em",
                textTransform: "uppercase",
              }}
            >
              Arsip Patch ID
            </span>
          </div>
          <span
            style={{
              fontSize: 15,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#5f5f56",
            }}
          >
            Katalog terjemahan Indonesia
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginTop: "44px",
              fontSize: 15,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#5f5f56",
            }}
          >
            <div style={{ width: 10, height: 10, backgroundColor: "#f24a10" }} />
            GBA · SNES · NDS · PSP · PS1 · PC
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: "18px",
              fontFamily: "Archivo Black",
              fontSize: 74,
              lineHeight: 0.94,
              letterSpacing: "-0.035em",
            }}
          >
            <span>Patch Indonesia,</span>
            <span style={{ color: "#f24a10" }}>biar tidak hilang.</span>
          </div>

          <div
            style={{
              marginTop: "26px",
              fontSize: 23,
              lineHeight: 1.4,
              color: "#5f5f56",
              maxWidth: "830px",
            }}
          >
            Format patch, region ROM, dan SHA-1 tercatat. Hanya tautan, tanpa
            menyimpan ROM.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#0e0e0c",
            color: "#f1f0ea",
            padding: "18px 22px",
            fontSize: 17,
          }}
        >
          <span>{new URL(site.url).host}</span>
          <span
            style={{
              color: "#f24a10",
              letterSpacing: "0.08em",
              fontSize: 15,
              fontFamily: "Archivo",
              fontWeight: 600,
            }}
          >
            IPS / BPS / XDELTA / PPF
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: archivoRegular, weight: 400, style: "normal" },
        { name: "Archivo", data: archivoSemiBold, weight: 600, style: "normal" },
        {
          name: "Archivo Black",
          data: archivoBlack,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
