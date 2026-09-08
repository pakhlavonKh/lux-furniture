import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { motion } from "framer-motion";
import { ShoppingBag, Trash2, Plus, Minus, AlertCircle } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getImageUrl } from "@/data/catalogData";
import { apiFetch, getAllDiscounts, type Discount } from "@/lib/api";
import { AuthPromptModal } from "@/components/auth/AuthPromptModal";

// Helper to resolve image URLs - handles both local assets and backend uploads
function resolveImageUrl(imagePath: string): string {
  if (!imagePath) return "";
  // Already a full HTTP URL (Cloudinary, etc)
  if (imagePath.startsWith("http")) return imagePath;
  // Backend upload path - needs full backend URL
  if (imagePath.startsWith("/uploads/")) {
    const backendUrl = import.meta.env.DEV
      ? "http://localhost:5001"
      : (import.meta.env.VITE_API_URL || "http://localhost:5001");
    return `${backendUrl}${imagePath}`;
  }
  // Local asset - use the asset mapping
  return getImageUrl(imagePath);
}

interface CartItem {
  id: string;
  productId?: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  variantSku?: string;
  color?: string;
  size?: string;
  material?: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export default function Cart() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const token = localStorage.getItem("authToken");

  const { data: userData } = useQuery({
    queryKey: ["me"],
    queryFn: () =>
      apiFetch<{ success: boolean; user: User }>("/api/users/me"),
    enabled: !!token,
    retry: false,
  });

  const user = userData?.user;

  useEffect(() => {
    try {
      const cartJson = localStorage.getItem("cart") || "[]";
      setCart(JSON.parse(cartJson));
    } catch {
      setCart([]);
    }
    
    // Fetch active discounts
    getAllDiscounts(true)
      .then(setDiscounts)
      .catch((error) => {
        console.error("Failed to fetch discounts:", error);
        setDiscounts([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) return removeItem(id);
    const updated = cart.map((i) =>
      i.id === id ? { ...i, quantity: newQuantity } : i,
    );
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = (id: string) => {
    const updated = cart.filter((i) => i.id !== id);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const subtotal = cart.reduce((s, i) => {
    const productId = i.productId || i.id.split(":")[0] || i.id;
    const discount = discounts.find((d) => {
      const ids = Array.isArray(d.productIds) ? d.productIds : [];
      return ids.some((id) => String(id) === String(productId)) && d.isActive;
    });
    const itemPrice = discount 
      ? Math.round(i.price * (1 - (discount.percentage || 0) / 100))
      : i.price;
    return s + itemPrice * i.quantity;
  }, 0);
  // VAT is already included in item prices. We only show it in the bill
  // without increasing the final total.
  const tax = Math.round(subtotal * (0.12 / 1.12));
  const total = subtotal;

  if (isLoading) {
    return (
      <Layout>
        <section className="pt-28 pb-12 min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">{t("cart.loading") || "Loading cart..."}</p>
        </section>
      </Layout>
    );
  }

  if (cart.length === 0) {
    return (
      <Layout>
        <section className="pt-28 pb-12 min-h-screen flex flex-col items-center justify-center text-center">
          <ShoppingBag className="w-16 h-16 text-muted-foreground mb-6" />
          <h1 className="heading-section mb-4">{t("cart.empty") || "Your basket is empty"}</h1>
          <Link to="/" className="btn-luxury">
            {t("cart.continueShopping") || "Continue Shopping"}
          </Link>
        </section>
      </Layout>
    );
  }

  return (
    <>
      <SEO
        title={t("cart.seo.title") || "Cart | Manaku"}
        description={
          t("cart.seo.description") || "Your shopping cart."
        }
        url="https://lux-furniture-demo.netlify.app/cart"
      />
      <Layout>
        <section className="pt-28 pb-12 min-h-screen">
          <div className="container-luxury">
            <h1 className="heading-section mb-10">{t("account.basket")}</h1>

            <div className="flex flex-col md:flex-row md:items-start gap-8 lg:gap-10">
              {/* LEFT: Products */}
              <div className="space-y-4 md:min-w-0" style={{ flex: 3 }}>
                {cart.map((item) => {
                  const discount = discounts.find((d) => {
                    const ids = Array.isArray(d.productIds) ? d.productIds : [];
                    return ids.some((id) => String(id) === String(item.id)) && d.isActive;
                  });
                  const discountedPrice = discount
                    ? Math.round(item.price * (1 - (discount.percentage || 0) / 100))
                    : item.price;
                  const showDiscount = discount && discount.percentage > 0;

                  return (
                    <motion.div key={item.id} layout className="cart-item">
                      {/* Thumbnail */}
                      <Link to={`/product/${item.slug}`} className="cart-thumb">
                        {item.image ? (
                          <img 
                            src={resolveImageUrl(item.image)} 
                            alt={item.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              console.log("Image load failed:", { src: target.src, item: item.name });
                            }}
                            onLoad={() => {
                              console.log("Image loaded successfully:", item.name);
                            }}
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '12px' }}>
                            No image
                          </div>
                        )}
                      </Link>

                      {/* Info */}
                      <div className="cart-info">
                        <div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="cart-title"
                          >
                            {item.name}
                          </Link>
                          {(item.color || item.size || item.material) && (
                            <p className="text-sm text-muted-foreground">
                              {[
                                item.color ? item.color.charAt(0).toUpperCase() + item.color.slice(1) : null,
                                item.size,
                                item.material,
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                          <p className="cart-price-each">
                            {showDiscount ? (
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <span style={{ textDecoration: "line-through", color: "#999", fontSize: 12 }}>
                                  {item.price.toLocaleString()} UZS
                                </span>
                                <span style={{ fontWeight: 600, color: "#e53e3e" }}>
                                  {discountedPrice.toLocaleString()} UZS
                                </span>
                              </div>
                            ) : (
                              item.price.toLocaleString() + " UZS"
                            )}
                            {(item.color || item.size) && ` ${t("cart.each") || "each"}`}
                          </p>
                        </div>

                        {/* Quantity */}
                        <div className="cart-qty">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="icon-btn"
                          >
                            <Minus className="icon" />
                          </button>

                          <span className="cart-qty-value">{item.quantity}</span>

                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="icon-btn"
                          >
                            <Plus className="icon" />
                          </button>
                        </div>
                      </div>

                      {/* Price + Remove */}
                      <div className="cart-side">
                        <p className="cart-total">
                          {(discountedPrice * item.quantity).toLocaleString()} UZS
                        </p>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="remove-btn"
                        >
                          <Trash2 className="icon icon-remove" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* RIGHT: Summary */}
              <div className="order-summary">
                <h2 className="order-summary-title">{t("cart.orderSummary") || "Order Summary"}</h2>

                <div className="order-summary-details">
                  <div className="order-summary-row">
                    <span className="order-summary-label">{t("cart.subtotal") || "Subtotal"}</span>
                    <span>{subtotal.toLocaleString()} UZS</span>
                  </div>
                </div>

                <div className="order-summary-total">
                  <span>{t("cart.total") || "Total"}</span>
                  <span>{total.toLocaleString()} UZS</span>
                </div>

                {token && user && (!user.phone || !user.address) ? (
                  <div className="space-y-3">
                    <div className="flex rounded-full items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-sm text-rose-900 dark:text-rose-400">
                          {t("checkout.completeProfile") || "Complete Your Profile"}
                        </p>
                        <p className="text-xs text-rose-800 dark:text-rose-300 mt-1">
                          {!user.phone && !user.address
                            ? t("checkout.profileRequired") || "Add phone and delivery address to continue."
                            : !user.phone
                            ? t("checkout.phoneRequired") || "Phone number required"
                            : t("checkout.addressRequired") || "Delivery address required"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate("/profile", { state: { focus: "address" } })}
                      className="w-full rounded-full py-4 mb-4 px-6 bg-primary hover:bg-primary/90 text-white transition-all"
                    >
                      {t("checkout.editAddress") || "Edit my address"}
                    </button>
                  </div>
                ) : (
                  <button
                    className="checkout-btn btn-luxury"
                    onClick={() => {
                      const currentToken = localStorage.getItem("authToken");
                      if (!currentToken) {
                        setShowAuthModal(true);
                        return;
                      }
                      navigate("/checkout");
                    }}
                  >
                    {t("cart.checkout") || "Proceed to Checkout"}
                  </button>
                )}

                <Link to="/" className="continue-shopping">
                  {t("cart.continueShopping") || "Continue Shopping"}
                </Link>
              </div>
            </div>
          </div>
        </section>
        <AuthPromptModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          redirectUrl="/checkout"
        />
      </Layout>
    </>
  );
}
