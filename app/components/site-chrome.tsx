"use client";

import Link from "next/link";
import projectEvidence from "@/content/project-evidence.json";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function Wordmark() {
  return (
    <Link className="wordmark" href="/#top" aria-label="Leon Westermeir, zur Startseite">
      <span className="wordmark-mark" aria-hidden="true">LW</span>
      <span>Leon Westermeir</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header" id="top">
      <Wordmark />
      <nav aria-label="Hauptnavigation">
        <Link href="/#projekte">Projekte</Link>
        <Link href="/arbeitsweise">Arbeitsweise</Link>
        <a className="header-contact" href="mailto:leon.westermeir@ibmw-engineering.com">Kontakt ↗</a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <Wordmark />
      <p>
        Projektbelege vom {formatDate(projectEvidence.verifiedAt)}.
        {" "}Repositories abgeglichen am {formatDate(projectEvidence.repositoryVerifiedAt)}.
      </p>
      <nav aria-label="Rechtliches und Profile">
        <Link href="/impressum">Impressum</Link>
        <Link href="/datenschutz">Datenschutz</Link>
        <a href="https://github.com/leonwwest" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>
    </footer>
  );
}
