import type { Metadata } from "next";
import Script from "next/script";
import "@/components/sketchbook/base.css";
import { ThemeProvider } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Aakash Mallik | Forward Deployed Engineer & Generalist",
  description:
    "Aakash Mallik is a software development engineer at Wells Fargo and an NITK Surathkal graduate with experience in AI engineering and customer-facing consulting.",
  keywords: [
    "Aakash Mallik",
    "Software Development Engineer",
    "AI Consultant",
    "AI Engineer",
    "Machine Learning",
    "Full Stack Developer",
  ],
  authors: [{ name: "Aakash Mallik" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        {/* Umami Analytics - Replace with your own website ID after setup */}
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <Script
            src={
              process.env.NEXT_PUBLIC_UMAMI_URL ||
              "https://analytics.umami.is/script.js"
            }
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
            strategy="lazyOnload"
          />
        )}
      </body>
    </html>
  );
}
