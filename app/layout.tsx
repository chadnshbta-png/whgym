import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-mont",
});

const SITE_URL = "https://whgym.com";
const DESCRIPTION =
  "Warehouse Gym — Dubai & Abu Dhabi's home of strength, community and culture. One membership. Multiple experiences. A cinematic journey through the floor.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Warehouse Gym — One Membership. Multiple Experiences.",
    template: "%s — Warehouse Gym",
  },
  description: DESCRIPTION,
  applicationName: "Warehouse Gym",
  keywords: [
    "Warehouse Gym",
    "Dubai gym",
    "Abu Dhabi gym",
    "CrossFit",
    "Hyrox",
    "strength training",
    "fitness UAE",
  ],
  authors: [{ name: "Warehouse Gym" }],
  alternates: { canonical: "/" },
  icons: {
    icon: "/logo/apple-touch-icon.png",
    apple: "/logo/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: "Warehouse Gym",
    title: "Warehouse Gym — One Membership. Multiple Experiences.",
    description: DESCRIPTION,
    images: [{ url: "/images/73.webp", width: 1600, height: 900, alt: "Warehouse Gym" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Warehouse Gym — One Membership. Multiple Experiences.",
    description: DESCRIPTION,
    images: ["/images/73.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
