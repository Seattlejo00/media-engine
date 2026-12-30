import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://distomostech.com"),
  title: "Distomos — ScriptRunner Cloud ports and software for small businesses",
  description:
    "Distomos is a one-person engineering studio. It ports ScriptRunner for Jira Data Center Groovy scripts to Jira Cloud and Forge, with behavior tests that compare each port to the original.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Distomos — ScriptRunner Cloud ports and software for small businesses",
    description:
      "Port ScriptRunner Data Center Groovy scripts to Jira Cloud and Forge, with behavior tests. Free risk report for 5 scripts.",
    type: "website",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Distomos engineering studio" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
