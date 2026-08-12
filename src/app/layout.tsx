import type { Metadata } from "next";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/dm-sans/400";
import "@fontsource/dm-sans/500";
import "@fontsource/dm-sans/700";
import "@fontsource/jetbrains-mono/500";
import "@fontsource/jetbrains-mono/700";
import "./globals.css";

export const metadata: Metadata = {
  title: "オリジナルビンゴメーカー",
  description:
    "好きな項目でビンゴカードを作り、ルームでリアルタイム対戦できるWebアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
