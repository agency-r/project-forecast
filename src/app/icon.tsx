import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#111111",
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFF6",
          fontSize: 48,
          fontStyle: "italic",
          fontWeight: 800,
          fontFamily: "Arial",
        }}
      >
        F
      </div>
    ),
    { ...size },
  );
}
