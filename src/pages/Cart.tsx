// src/pages/Cart.tsx
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCartLines } from "@/hooks/useCartLines";
import { useSeo } from "@/hooks/useSeo";
import { ProductImage } from "@/components/catalog/ProductImage";
import { QuantityInput } from "@/components/common/QuantityInput";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { pageSeo } from "@/lib/seo";
import "@/components/catalog/catalog.css";
import "./cart-page.css";

export default function Cart() {
  const { t, language } = useLanguage();
  useSeo(pageSeo("/cart", t));
  const navigate = useNavigate();
  const { setQuantity, remove } = useCart();
  const { lines, total, vat, isLoading, live } = useCartLines();
  const hasUnavailable = lines.some((l) => !l.available);
  const vatRates = [...new Set(lines.map((l) => l.vatPercent))].sort((a, b) => a - b).join("/");

  if (lines.length === 0) {
    return (
      <Layout>
        <section className="cart-page container-luxury">
          <div className="cstate">
            <ShoppingBag className="cstate__icon" aria-hidden="true" />
            <h1 className="cart-page__title">{t("cart.empty")}</h1>
            <Link to="/" className="btn-luxury cart-page__cta">
              {t("cart.continueShopping")}
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="cart-page container-luxury">
        <h1 className="cart-page__title">{t("cart.title")}</h1>

        <div className="cart-layout">
          <ul className="cart-lines">
            {lines.map((line) => (
              <li key={line.item.id} className={line.available ? "cart-line" : "cart-line is-unavailable"}>
                <Link to={`/product/${line.item.slug}`} className="cart-line__media">
                  <ProductImage src={line.image} alt={line.name} />
                </Link>

                <div className="cart-line__info">
                  <Link to={`/product/${line.item.slug}`} className="cart-line__name">
                    {line.name}
                  </Link>
                  {line.label && <p className="cart-line__meta">{line.label}</p>}
                  {line.available ? (
                    <p className="cart-line__price">
                      {formatPrice(line.unitPrice, language)}
                      {line.discountPercent && <s>{formatPrice(line.basePrice, language)}</s>}
                    </p>
                  ) : (
                    <p className="cart-line__warning">
                      <AlertCircle className="w-4 h-4" aria-hidden="true" />{" "}
                      {line.onlyLeft ? t("cart.onlyLeft", { count: line.onlyLeft }) : t("cart.unavailable")}
                    </p>
                  )}

                  <div className="cart-line__actions">
                    <div className="pqty pqty--small" role="group" aria-label={t("product.quantity")}>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.item.id, line.item.quantity - 1)}
                        aria-label={t("cart.decrease")}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <QuantityInput
                        value={line.item.quantity}
                        max={line.maxQuantity}
                        label={t("product.quantity")}
                        onChange={(quantity) => setQuantity(line.item.id, quantity)}
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity(line.item.id, line.item.quantity + 1)}
                        disabled={line.item.quantity >= line.maxQuantity}
                        aria-label={t("cart.increase")}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="cart-line__aside">
                  {line.available ? (
                    <p className="cart-line__total">{formatPrice(line.lineTotal, language)}</p>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    className="cart-line__remove"
                    onClick={() => remove(line.item.id)}
                    aria-label={t("cart.remove")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="cart-summary">
            <h2 className="cart-summary__title">{t("cart.orderSummary")}</h2>
            <div className="cart-summary__row cart-summary__row--total">
              <span>{t("cart.total")}</span>
              <span>{isLoading ? "…" : formatPrice(total, language)}</span>
            </div>
            <p className="cart-summary__vat">
              {t("cart.vatIncluded", { percent: vatRates })}: {formatPrice(vat, language)}
            </p>
            {lines.some((l) => l.available && l.priceToConfirm) && (
              <p className="cart-summary__vat">{t("product.customImpactNotice")}</p>
            )}

            {!live && !isLoading && <p className="cart-summary__warning">{t("product.orderOffline")}</p>}
            {hasUnavailable && live && <p className="cart-summary__warning">{t("cart.removeUnavailable")}</p>}

            <button
              type="button"
              className="btn-luxury cart-summary__cta"
              disabled={!live || hasUnavailable || total <= 0}
              onClick={() => navigate("/checkout")}
            >
              {t("cart.checkout")}
            </button>

            <Link to="/" className="cart-summary__continue">
              {t("cart.continueShopping")}
            </Link>
          </aside>
        </div>
      </section>
    </Layout>
  );
}
