import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f2ed",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "14px",
            right: "14px",
            bottom: "14px",
            left: "14px",
            border: "2px solid #ccd2dd",
            borderRadius: "24px",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "28px",
            right: "28px",
            width: "18px",
            height: "18px",
            borderRadius: "9999px",
            background: "#244ac0",
          }}
        />
        {/* Crisp vector serif "AR" monogram (no runtime font dependency in Satori) */}
        <svg
          width="112"
          height="72"
          viewBox="0 0 112 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Serif "A" */}
          <path
            d="M8 62L27 10L46 62M15 44H39"
            stroke="#1d293b"
            strokeWidth="5.5"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <path
            d="M3 62H15M39 62H51"
            stroke="#1d293b"
            strokeWidth="4.5"
            strokeLinecap="square"
          />
          {/* Serif "R" */}
          <path
            d="M64 10V62M64 10H84C93 10 99 15.5 99 24C99 32.5 93 38 84 38H64M81 38L101 62"
            stroke="#1d293b"
            strokeWidth="5.5"
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <path
            d="M58 10H70M58 62H70M95 62H108"
            stroke="#1d293b"
            strokeWidth="4.5"
            strokeLinecap="square"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
