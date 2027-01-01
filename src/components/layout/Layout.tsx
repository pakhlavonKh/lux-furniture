import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mk-page">
      <Header />
      <main className="mk-page__main">{children}</main>
      <Footer />
    </div>
  );
}
