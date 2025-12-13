export default function BrandIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 120 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sellestial Devs"
      role="img"
      className={className}
    >
      {/* Orbit accent (subtle, premium) */}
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

      {/* S */}
      <text
        x="24"
        y="38"
        fontSize="44"
        fontWeight="900"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fill="currentColor"
      >
        S
      </text>

      {/* D */}
      <text
        x="48"
        y="38"
        fontSize="44"
        fontWeight="900"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fill="currentColor"
      >
        D
      </text>

      {/* s (brand suffix) */}
      <text
        x="80"
        y="40"
        fontSize="30"
        fontWeight="700"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fill="currentColor"
        opacity="0.9"
      >
        s
      </text>
    </svg>
  );
}
