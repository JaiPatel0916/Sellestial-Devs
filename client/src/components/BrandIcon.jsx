export default function BrandIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 120 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sellestial Devs"
      role="img"
      className={className}
    >
      <ellipse
        cx="58"
        cy="24"
        rx="48"
        ry="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.6"
        opacity="0.52"
        transform="rotate(-10 58 24)"
      />

      <text
        x="24"
        y="38"
        fontSize="44"
        fontWeight="900"
        fontFamily="Trebuchet MS, Avenir Next, Segoe UI, sans-serif"
        fill="currentColor"
      >
        S
      </text>

      <text
        x="48"
        y="38"
        fontSize="44"
        fontWeight="900"
        fontFamily="Trebuchet MS, Avenir Next, Segoe UI, sans-serif"
        fill="currentColor"
      >
        D
      </text>

      <text
        x="80"
        y="40"
        fontSize="30"
        fontWeight="700"
        fontFamily="Trebuchet MS, Avenir Next, Segoe UI, sans-serif"
        fill="currentColor"
        opacity="0.9"
      >
        s
      </text>
    </svg>
  );
}