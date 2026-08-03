import type { ReactNode } from "react";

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
