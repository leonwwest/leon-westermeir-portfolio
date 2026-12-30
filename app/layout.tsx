import type { Metadata } from "next";
import { Fragment_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const fragmentMono = Fragment_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ibmw-automations.de"),
  title: {
    default: "Leon Westermeir - IT Consulting & Automatisierung",
    template: "%s - Leon Westermeir",
  },
  description: "Datenprüfung und Reporting: prüfbare Azure-, GitOps-, Microsoft- und Automationsprojekte mit CI, Telemetrie und Recovery.",
  keywords: ["Leon Westermeir", "Excel", "Microsoft 365", "Python", "Power BI", "DevOps Engineer", "Platform Engineer", "Cloud Engineer", "Azure", "Terraform", "Kubernetes", "GitOps", "CI/CD", "SRE", "Observability"],
  authors: [{ name: "Leon Westermeir" }],
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: "https://ibmw-automations.de",
    siteName: "Leon Westermeir",
    title: "Leon Westermeir - IT Consulting & Automatisierung",
    description: "Leon Westermeir aus Augsburg automatisiert Monatsberichte, Excel-Auswertungen und Microsoft-365-Prozesse. Mit interaktiver Demo und technischen Projektbeispielen.",
    images: [{ url: "/projects/data-quality.png", width: 1280, height: 640, alt: "Leon Westermeir - Datenprüfung und Reporting" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Leon Westermeir - IT Consulting & Automatisierung",
    description: "Leon Westermeir aus Augsburg automatisiert Monatsberichte, Excel-Auswertungen und Microsoft-365-Prozesse. Mit interaktiver Demo und technischen Projektbeispielen.",
    images: ["/projects/data-quality.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body className={`${instrumentSans.variable} ${fragmentMono.variable}`}>{children}</body>
    </html>
  );
}
