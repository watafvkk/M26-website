import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { Providers } from "@/components/Providers";
import { getSiteBranding } from "@/lib/settings/store";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
});

const barlow = Barlow({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export async function generateMetadata(): Promise<Metadata> {
  const branding = getSiteBranding();
  const title = `${branding.siteName} — ${branding.taglineId}`;
  const description = branding.aboutId;

  return {
    title: {
      default: title,
      template: `%s — ${branding.shortName}`,
    },
    description,
    openGraph: {
      title,
      description,
      siteName: branding.siteName,
      locale: "id_ID",
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${barlowCondensed.variable} ${barlow.variable} h-full`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-background font-body text-foreground antialiased"
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
