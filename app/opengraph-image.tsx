import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { getPatchMap } from "@/lib/patch-map";
import { formatBytes, formatPercent } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name} — ${site.tagline}`;

function fontFile(pkg: string, file: string) {
  return readFileSync(
    join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file),
  );
}

const archivoRegular = fontFile("archivo", "archivo-latin-400-normal.woff");
const archivoSemiBold = fontFile("archivo", "archivo-latin-600-normal.woff");

export default function OpengraphImage() {
  const map = getPatchMap("summon-night-swordcraft-story");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#09090b",
          color: "#f4f4f6",
          padding: "56px 64px 48px",
          fontFamily: "Archivo",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            backgroundColor: "#cabaff",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #2f2f37",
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
                backgroundColor: "#cabaff",
                color: "#14101d",
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: 17,
              }}
            >
              AP
            </div>
            <span
              style={{
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: 19,
                letterSpacing: "-0.01em",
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
              color: "#8a8a93",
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
              color: "#8a8a93",
            }}
          >
            <div style={{ width: 10, height: 10, backgroundColor: "#cabaff" }} />
            GBA · SNES · NDS · PSP · PS1 · PC
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: "18px",
              fontFamily: "Archivo",
              fontWeight: 600,
              fontSize: 68,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
            }}
          >
            <span>Berkasnya bisa hilang.</span>
            <span style={{ display: "flex" }}>
              <span style={{ color: "#cabaff" }}>Catatannya</span>
              <span>{"\u00A0tidak."}</span>
            </span>
          </div>

          <div
            style={{
              marginTop: "26px",
              fontSize: 23,
              lineHeight: 1.4,
              color: "#8a8a93",
              maxWidth: "830px",
            }}
          >
            Format, region ROM, dan SHA-1 tercatat supaya tiap rilis tetap bisa
            dicek walau tautan aslinya mati.
          </div>

          {map ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: "auto",
                borderTop: "1px solid #2f2f37",
                paddingTop: "16px",
                fontSize: 14,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#8a8a93",
              }}
            >
              <div style={{ display: "flex", gap: "28px" }}>
                <span>{map.blocks.length} blok</span>
                <span>{formatBytes(map.patchedBytes)} ditulis</span>
                <span>{formatPercent(map.coveragePct)} ROM</span>
              </div>
              <span style={{ color: "#cabaff" }}>Peta patch · IPS</span>
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#8a8a93",
            borderTop: "1px solid #2f2f37",
            paddingTop: "16px",
            fontSize: 15,
          }}
        >
          <span>{new URL(site.url).host}</span>
          <span
            style={{
              color: "#cabaff",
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
      ],
    },
  );
}
