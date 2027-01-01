// src/pages/Cart.tsx — the calculation: everything chosen stands along one wall, and the list goes to
// the manager. Models that have a price can be ordered at once.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import { QuantityInput } from "@/components/common/QuantityInput";
import { RequestForm } from "@/components/common/RequestForm";
import { Layout } from "@/components/layout/Layout";
import { DecorSwatch } from "@/components/scene/DecorPicker";
import { PiecesInRow } from "@/components/scene/PiecesInRow";
import { useLanguage } from "@/contexts/useLanguageHook";
import { toLeadItem, useCartLines, type CartLine } from "@/hooks/useCartLines";
import { usePlural } from "@/hooks/usePlural";
import { useSeo } from "@/hooks/useSeo";
import { useSeries } from "@/hooks/useSeries";
import { productSeries } from "@/lib/catalog";
import { clearCart, useCart } from "@/lib/cart";
import { CATALOG_PATH, catalogHref } from "@/lib/catalogUrl";
import { decorOfSelection } from "@/lib/decor";
import { formatPrice } from "@/lib/format";
import { colorLabel } from "@/lib/productConfig";
import { pageSeo } from "@/lib/seo";
import "./cart-page.css";

export default function Cart() {
  const { t, language } = useLanguage();
  useSeo(pageSeo("/cart", t));
  const plural = usePlural();
  const { seriesBySlug } = useSeries();
  const { lines: current, total, live } = useCartLines();
  /** What has been sent stays on the page, although the calculation is empty again. */
  const [sent, setSent] = useState<CartLine[] | null>(null);
  const lines = sent ?? current;
  // Only after the page holds its copy: a change of the cart is painted ahead of a change of the state.
  useEffect(() => {
    if (sent) clearCart();
  }, [sent]);

  if (lines.length === 0) {
    return (
      <Layout>
        <section className="mk-band request-empty">
          <div className="mk-container mk-state">
            <h1 className="mk-h1">{t("cart.empty")}</h1>
            <p className="mk-state__text">{t("cart.emptyText")}</p>
            <div className="mk-row">
              <Link to={CATALOG_PATH} className="mk-btn mk-btn--scene">
                {t("cart.openCatalog")}
              </Link>
              <Link to={catalogHref({ type: "document-cabinets" })} className="mk-btn mk-btn--scene-line">
                {t("home.fitWall")}
              </Link>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  const pieces = lines.reduce((sum, l) => sum + l.item.quantity, 0);
  const length = lines.reduce((sum, l) => sum + (l.size?.width ?? 0) * l.item.quantity, 0);
  const metres = (length / 1000).toLocaleString(language === "en" ? "en-GB" : "ru-RU", { maximumFractionDigits: 1 });
  const priced = lines.filter((l) => l.available);
  const seriesName = ({ product }: CartLine) => (product && seriesBySlug(productSeries(product))?.name) || "";

  return (
    <Layout>
      <div className="request">
        <div className="request__main">
          <section className="mk-scene request__scene">
            <div className="mk-container">
              <div className="request__head">
                <h1 className="mk-h1">{t("cart.title")}</h1>
                <p>
                  {plural("cart.pieces", pieces)}
                  {length > 0 && `, ${t("cart.alongWall", { metres })}`}
                </p>
              </div>
              <PiecesInRow lines={lines} />
            </div>
          </section>

          <section className="mk-container request__list" aria-label={t("cart.listLabel")}>
            <ul>
              {lines.map((line) => (
                <RequestLine key={line.item.id} line={line} editable={!sent} />
              ))}
            </ul>
            <p>
              <Link to={CATALOG_PATH} className="mk-link">
                {t("cart.addMore")}
              </Link>
            </p>
          </section>
        </div>

        <aside className="request__aside">
          {!sent && priced.length > 0 && live && (
            <div className="request__order">
              <h2 className="mk-h3">
                {priced.length === lines.length ? t("cart.canOrder") : t("cart.canOrderPart", { count: priced.length })}
              </h2>
              <p className="request__total">{formatPrice(total, language)}</p>
              {priced.some((l) => l.priceToConfirm) && (
                <p className="mk-muted">{t("product.customImpactNotice")}</p>
              )}
              <Link to="/checkout" className="mk-btn mk-btn--primary mk-btn--large">
                {t("cart.checkout")}
              </Link>
            </div>
          )}

          {!sent && <h2 className="mk-h2 mk-h2--small">{t("cart.formTitle")}</h2>}
          <RequestForm
            items={lines.map((line) => toLeadItem(line, seriesName(line)))}
            messageLabel={t("cart.wishes")}
            submitLabel={t("cart.send")}
            note={t("cart.notOrder")}
            onSent={() => setSent(current)}
          />
        </aside>
      </div>
    </Layout>
  );
}

function RequestLine({ line, editable }: { line: CartLine; editable: boolean }) {
  const { t, language } = useLanguage();
  const { setQuantity, remove } = useCart();
  const { item, size, product } = line;
  const decor = decorOfSelection(item.selection);
  const isOwn = Boolean(item.selection?.width || item.selection?.depth || item.selection?.height);
  const color = decor ? t(`decor.${decor.id}`) : item.selection ? colorLabel(item.selection, language) : item.color;

  return (
    <li className="request-line">
      <div className="request-line__what">
        {product ? (
          <Link to={`/product/${item.slug}`} className="request-line__name">
            {line.name}
          </Link>
        ) : (
          <span className="request-line__name">{line.name}</span>
        )}
        <p className="mk-muted">
          {size && (
            <span className="mk-num">
              {size.width} × {size.depth} × {size.height}
            </span>
          )}
          {[
            isOwn && t("product.customSize").toLowerCase(),
            line.version && t("cart.version", { number: line.version }),
            item.material,
            item.assembly && t("product.assembly"),
          ]
            .filter(Boolean)
            .map((text) => ` · ${text}`)
            .join("")}
        </p>
        {color && (
          <p className="request-line__decor">
            {decor && <DecorSwatch body={decor.body} front={decor.front} />}
            {color}
          </p>
        )}
        {item.selection?.note && <p className="mk-muted">{item.selection.note}</p>}
        {line.onlyLeft !== undefined && line.onlyLeft > 0 && (
          <p className="request-line__warning">{t("cart.onlyLeft", { count: line.onlyLeft })}</p>
        )}
      </div>

      <div className="request-line__side">
        {line.available && (
          <p className="request-line__price">
            <b>{formatPrice(line.lineTotal, language)}</b>
            {line.discountPercent ? <s className="mk-muted">{formatPrice((line.basePrice + line.assemblyPrice) * item.quantity, language)}</s> : null}
          </p>
        )}
        {editable ? (
          <>
            <div className="pqty pqty--small" role="group" aria-label={`${t("product.quantity")}: ${line.name}`}>
              <button
                type="button"
                onClick={() => setQuantity(item.id, item.quantity - 1)}
                aria-label={t("cart.decrease")}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <QuantityInput
                value={item.quantity}
                max={line.available ? line.maxQuantity : 99}
                label={t("product.quantity")}
                onChange={(quantity) => setQuantity(item.id, quantity)}
              />
              <button
                type="button"
                onClick={() => setQuantity(item.id, item.quantity + 1)}
                disabled={item.quantity >= (line.available ? line.maxQuantity : 99)}
                aria-label={t("cart.increase")}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              className="mk-modal__close request-line__remove"
              onClick={() => remove(item.id)}
              aria-label={`${t("cart.remove")}: ${line.name}`}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </>
        ) : (
          <span className="mk-num request-line__count">× {item.quantity}</span>
        )}
      </div>
    </li>
  );
}
