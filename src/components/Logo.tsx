import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="logo-container" aria-label="Britline Centr">
      <Image
        src="/logos/britline-centr-wordmark.png"
        alt="Britline Centr"
        width={340}
        height={110}
        className="logo-image"
        unoptimized
        preload
      />
    </Link>
  );
}
