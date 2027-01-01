// src/components/common/PageHead.tsx — the title of a page without a picture, and at most one sentence.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface PageHeadProps {
  title: string;
  text?: ReactNode;
  /** The title of a document: its words are too long for the large size. */
  small?: boolean;
  back?: { label: string; href: string };
  /** Under the title: a search, a choice. */
  children?: ReactNode;
}

export function PageHead({ title, text, small, back, children }: PageHeadProps) {
  return (
    <section className="mk-container mk-head">
      {back && (
        <Link to={back.href} className="mk-head__back">
          {back.label}
        </Link>
      )}
      <h1 className={small ? "mk-h2 mk-h2--small" : "mk-h1"}>{title}</h1>
      {text && <p className="mk-head__text">{text}</p>}
      {children}
    </section>
  );
}
