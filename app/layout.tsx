import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomelandJobs — Kenya's Premier Job Platform",
  description:
    "Find top freelance and full-time jobs in Kenya. Browse by category, location, and budget. Connect with top employers across Nairobi, Mombasa, and beyond.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
