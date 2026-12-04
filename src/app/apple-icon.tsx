import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#111111",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFF6",
          fontSize: 132,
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
