import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CATALIST｜コンサル赤ペン先生",
  description: "CATALISTガイドラインに準拠した戦略・ロードマップAI添削アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
