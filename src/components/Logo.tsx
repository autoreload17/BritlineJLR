import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="logo-container" aria-label="Britline Centr">
      <svg
        viewBox="53 42 240 53"
        width={240}
        height={53}
        className="logo-image"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {/* The artwork is #004226 over #fafafa. Recover its coverage from red. */}
          <filter id="britline-wordmark-alpha" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0
                      0 0 0 0 0.258824
                      0 0 0 0 0.149020
                      -1.02 0 0 1 0"
            />
          </filter>
        </defs>
        <image
          href="/logos/britline-centr-wordmark.png"
          width={340}
          height={110}
          filter="url(#britline-wordmark-alpha)"
        />
      </svg>
    </Link>
  );
}
