import type { ReactNode } from "react";
import "@/styles/global.css";

export const metadata = {
  title: "stickymd",
};

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
