import { ImageResponse } from "next/og";
import { ROWS } from "@/components/brand/pixel-mascot";

export const alt = "MiniVerse: track your minifigure collection";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FILL: Record<string, string> = {
  o: "#E8895F",
  d: "#F5F5F4",
  g: "#A8A29E",
  k: "#0C0C0B",
};

export default function OpengraphImage() {
  const cell = 24;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 96px",
          background: "#0C0C0B",
          color: "#F5F5F4",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ fontSize: 28, color: "#E8895F", letterSpacing: 4 }}>MINIVERSE</div>
          <div style={{ fontSize: 68, lineHeight: 1.05, marginTop: 24, fontWeight: 700 }}>
            Know exactly which figures you&apos;re missing.
          </div>
          <div style={{ fontSize: 28, color: "#A8A29E", marginTop: 28 }}>
            A collection tracker for minifigure collectors.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {ROWS.map((row, y) => (
            <div key={y} style={{ display: "flex" }}>
              {row.split("").map((c, x) => (
                <div
                  key={x}
                  style={{ width: cell, height: cell, background: FILL[c] ?? "transparent" }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
