import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface LayoutProps {
  children: ReactNode;
  /** The page begins with a picture: the header lies on it. */
  over?: boolean;
}

export function Layout({ children, over }: LayoutProps) {
  return (
    <div className={cn("mk-page", over && "mk-page--over")}>
      <Header over={over} />
      <main className="mk-page__main">{children}</main>
      <Footer />
    </div>
  );
}
