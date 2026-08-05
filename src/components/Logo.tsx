"use client";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="logo-container" aria-label="Britline Centr">
      <span className="logo-text">Britline Centr</span>
    </Link>
  );
}
