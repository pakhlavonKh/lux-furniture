// src/components/common/Figures.tsx — a row of big figures with a few words under each.

export interface Figure {
  id: string;
  /** "from ", "up to ". */
  before?: string;
  figure: string;
  /** Unit of measure. */
  after?: string;
  text: string;
}

export function Figures({ items, className = "" }: { items: Figure[]; className?: string }) {
  return (
    <dl className={`figures ${className}`}>
      {items.map(({ id, before, figure, after, text }) => (
        <div key={id}>
          <dt className="mk-visually-hidden">{text}</dt>
          <dd>
            <span className="figures__value">
              {before && <small>{before}</small>}
              <b className="mk-num">{figure}</b>
              {after && <small>{after}</small>}
            </span>
            <span aria-hidden="true">{text}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
