// src/pages/Cart.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useCartLines } from "@/hooks/useCartLines";
import { ProductImage } from "@/components/catalog/ProductImage";
import { AuthPromptModal } from "@/components/auth/AuthPromptModal";
import { useUser } from "@/hooks/profileHooks";
import { MAX_QUANTITY, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import "@/components/catalog/catalog.css";
import "./cart-page.css";

export default function Cart() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { setQuantity, remove } = useCart();
  const { lines, total, isLoading, live } = useCartLines();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const token = localStorage.getItem("authToken");

  const { data: user } = useUser();
  const profileIncomplete = Boolean(token && user && (!user.phone || !user.address));
  const hasUnavailable = lines.some((l) => !l.available);
  const vat = Math.round(total * (12 / 112));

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
      <SEO
        title={t("cart.seo.title")}
        description={t("cart.seo.description")}
        url="https://lux-furniture-demo.netlify.app/cart"
      />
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
                      <AlertCircle className="w-4 h-4" aria-hidden="true" /> {t("cart.unavailable")}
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
                      <span>{line.item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(line.item.id, line.item.quantity + 1)}
                        disabled={line.item.quantity >= MAX_QUANTITY}
                        aria-label={t("cart.increase")}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-line__remove"
                      onClick={() => remove(line.item.id)}
                      aria-label={t("cart.remove")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {line.available && (
                  <p className="cart-line__total">{formatPrice(line.unitPrice * line.item.quantity, language)}</p>
                )}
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
              {t("cart.vatIncluded")}: {formatPrice(vat, language)}
            </p>

            {!live && !isLoading && <p className="cart-summary__warning">{t("product.orderOffline")}</p>}
            {hasUnavailable && live && <p className="cart-summary__warning">{t("cart.removeUnavailable")}</p>}

            {profileIncomplete ? (
              <>
                <p className="cart-summary__warning">
                  {!user?.phone && !user?.address
                    ? t("checkout.profileRequired")
                    : !user?.phone
                      ? t("checkout.phoneRequired")
                      : t("checkout.addressRequired")}
                </p>
                <button
                  type="button"
                  className="btn-luxury cart-summary__cta"
                  onClick={() => navigate("/profile", { state: { focus: "address" } })}
                >
                  {t("checkout.editAddress")}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-luxury cart-summary__cta"
                disabled={!live || hasUnavailable || total <= 0}
                onClick={() => {
                  const currentToken = localStorage.getItem("authToken");
                  if (!currentToken) {
                    setShowAuthModal(true);
                    return;
                  }
                  navigate("/checkout");
                }}
              >
                {t("cart.checkout")}
              </button>
            )}

            <Link to="/" className="cart-summary__continue">
              {t("cart.continueShopping")}
            </Link>
          </aside>
        </div>
      </section>
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        redirectUrl="/checkout"
      />
    </Layout>
  );
}
