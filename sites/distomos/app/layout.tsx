import type { Metadata } from "next";
import "./globals.css";
import pages from "../build/analytics-pages.json";
import { AnalyticsNavigation } from "./analytics-navigation";

export const metadata: Metadata = {
  metadataBase: new URL("https://distomostech.com"),
  title: "Distomos — ScriptRunner Cloud ports for Jira admins and Atlassian partners",
  description:
    "For Jira admins and Atlassian partners: Distomos ports ScriptRunner for Jira Data Center Groovy scripts to Jira Cloud, with tests that compare each port to the original.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Distomos — ScriptRunner Cloud ports for Jira admins and Atlassian partners",
    description:
      "ScriptRunner Data Center Groovy scripts ported to Jira Cloud and tested against the original. Free risk report for 5 scripts.",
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
      <body>
        {children}
        <AnalyticsNavigation />
        <script src="/analytics.js" data-pages={JSON.stringify(pages)} defer />
      </body>
    </html>
  );
}
