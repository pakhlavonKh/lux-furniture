// src/pages/Profile/ProfilePage.tsx — customer profile: orders + delivery details.
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, MapPin, Phone, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Layout } from "@/components/layout/Layout";
import { ProductImage } from "@/components/catalog/ProductImage";
import { SHOP_PHONE } from "@/lib/site";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useSeo } from "@/hooks/useSeo";
import { useToast } from "@/hooks/use-toast";
import { useOrders, useUpdateProfile, useUser, type MeUser, type Order } from "@/hooks/profileHooks";
import { addOrderToCart, orderItemImage, orderStatusKey, orderStatusTone, orderTitle } from "@/lib/orders";
import { DATE_LOCALES } from "@/lib/format";
import { normalizeUzPhone } from "@/lib/phone";
import { pageSeo } from "@/lib/seo";
import "@/components/catalog/catalog.css";
import "./profile.css";

function useFormatDate() {
  const { language } = useLanguage();
  return (date?: string) => {
    if (!date) return "";
    const d = new Date(date);
    return Number.isNaN(d.getTime())
      ? ""
      : d.toLocaleDateString(DATE_LOCALES[language], { year: "numeric", month: "short", day: "numeric" });
  };
}

function parseAddress(address?: string) {
  const parts = (address || "").split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return { city: parts[0], district: parts[1], street: parts.slice(2).join(", "), comment: "" };
  }
  if (parts.length === 2) return { city: parts[0], district: "", street: parts[1], comment: "" };
  return { city: "", district: "", street: (address || "").trim(), comment: "" };
}

function buildAddress(city: string, district: string, street: string, comment: string) {
  const base = [city, district, street].map((p) => p.trim()).filter(Boolean).join(", ");
  const note = comment.trim();
  return note ? `${base}${base ? ", " : ""}${note}` : base;
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function OrderThumb({ order, className }: { order: Order; className: string }) {
  const title = orderTitle(order);
  return (
    <div className={className}>
      <ProductImage src={orderItemImage(order.items?.[0])} alt={title} />
    </div>
  );
}

function LastOrderCard({ order, failed, onView, onAgain, onCatalog }: {
  order?: Order;
  failed: boolean;
  onView: (id: string) => void;
  onAgain: (order: Order) => void;
  onCatalog: () => void;
}) {
  const { t } = useLanguage();
  const formatDate = useFormatDate();

  return (
    <section id="lastOrder" className="profile-last-order-card">
      <p className="profile-last-order-title">{t("profile.myOrders")}</p>
      {!order ? (
        <>
          <p className="profile-info-sub">{t(failed ? "account.ordersFailed" : "profile.noOrders")}</p>
          <Button className="profile-last-order-btn" onClick={onCatalog}>
            {t("profile.goToCatalog")}
          </Button>
        </>
      ) : (
        <>
          <div className="profile-order-thumb-wrap">
            <OrderThumb order={order} className="profile-order-thumb" />
            <span className={`profile-order-status-badge profile-order-status-badge--${orderStatusTone(order.orderStatus)}`}>
              {t(orderStatusKey(order.orderStatus))}
            </span>
          </div>
          <div>
            <p className="profile-last-order-name">{orderTitle(order)}</p>
            <p className="profile-last-order-date">
              {order.orderNumber} · {formatDate(order.createdAt)}
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Button className="profile-last-order-btn" onClick={() => onView(order._id)}>
              {t("profile.viewOrder")}
            </Button>
            <Button variant="outline" style={{ borderRadius: "9999px", height: "2.5rem" }} onClick={() => onAgain(order)}>
              {t("profile.orderAgain")}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

function OrdersList({ orders, onView, onAgain }: {
  orders: Order[];
  onView: (id: string) => void;
  onAgain: (order: Order) => void;
}) {
  const { t } = useLanguage();
  const formatDate = useFormatDate();
  if (orders.length === 0) return null;

  return (
    <section id="orders" className="profile-orders-section">
      <h2 className="profile-section-heading">{t("profile.myOrders")}</h2>
      <div className="profile-orders-list-card" role="list">
        {orders.map((order) => (
          <div key={order._id} className="profile-order-row" role="listitem">
            <OrderThumb order={order} className="profile-order-row-img" />
            <div className="profile-order-row-info">
              <p className="profile-order-row-name">{orderTitle(order)}</p>
              <p className="profile-order-row-address">
                {order.orderNumber} · {t(orderStatusKey(order.orderStatus))}
              </p>
              <p className="profile-order-row-date">{formatDate(order.createdAt)}</p>
            </div>
            <div className="profile-order-row-actions">
              <Button className="profile-order-again-btn" onClick={() => onAgain(order)}>
                {t("profile.orderAgain")}
              </Button>
              <Button
                className="profile-order-more-btn"
                onClick={() => onView(order._id)}
                aria-label={t("profile.viewOrder")}
                title={t("profile.viewOrder")}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function DeliveryDetails({ user, startEditing }: { user: MeUser; startEditing: boolean }) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const updateProfile = useUpdateProfile();
  const parsed = useMemo(() => parseAddress(user.address), [user.address]);

  const [editing, setEditing] = useState(startEditing);
  const [phone, setPhone] = useState(user.phone || "");
  const [city, setCity] = useState(parsed.city);
  const [district, setDistrict] = useState(parsed.district);
  const [street, setStreet] = useState(parsed.street);
  const [comment, setComment] = useState(parsed.comment);
  const [phoneError, setPhoneError] = useState(false);

  useEffect(() => setEditing(startEditing), [startEditing]);

  const save = async () => {
    const normalizedPhone = normalizeUzPhone(phone);
    if (!normalizedPhone) {
      setPhoneError(true);
      return;
    }
    try {
      await updateProfile.mutateAsync({
        phone: normalizedPhone,
        fullAddress: buildAddress(city, district, street, comment),
      });
      setPhone(normalizedPhone);
      setEditing(false);
      toast({ title: t("profile.saved") });
    } catch (e) {
      toast({
        title: t("profile.saveFailed"),
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  return (
    <section id="address">
      <h2 className="profile-section-heading">{t("profile.deliveryDetails")}</h2>
      <Card className="profile-premium-card" style={{ padding: "1.5rem" }}>
        {!editing ? (
          <div>
            <div className="profile-address-view">
              <Phone className="profile-address-view-icon" aria-hidden="true" />
              {user.phone ? (
                <p className="profile-address-view-text">{user.phone}</p>
              ) : (
                <p className="profile-address-empty">{t("profile.noPhone")}</p>
              )}
            </div>
            <div className="profile-address-view" style={{ marginTop: "0.75rem" }}>
              <MapPin className="profile-address-view-icon" aria-hidden="true" />
              {user.address?.trim() ? (
                <p className="profile-address-view-text">{user.address}</p>
              ) : (
                <p className="profile-address-empty">{t("profile.noAddress")}</p>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.75rem" }}>
              <Button className="profile-address-edit-btn" onClick={() => setEditing(true)}>
                {t("profile.edit")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="profile-address-form-fields">
            <div>
              <label className="profile-field-label" htmlFor="profile-phone">
                {t("profile.phone")}
              </label>
              <Input
                id="profile-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(false);
                }}
                placeholder={t("profile.phonePlaceholder")}
                aria-invalid={phoneError}
              />
              {phoneError && (
                <p className="profile-info-sub" style={{ color: "hsl(var(--destructive))" }}>
                  {t("profile.phoneInvalid")}
                </p>
              )}
            </div>
            <div>
              <label className="profile-field-label" htmlFor="addr-city">{t("profile.city")}</label>
              <Input id="addr-city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
            </div>
            <div>
              <label className="profile-field-label" htmlFor="addr-district">{t("profile.district")}</label>
              <Input id="addr-district" value={district} onChange={(e) => setDistrict(e.target.value)} />
            </div>
            <div>
              <label className="profile-field-label" htmlFor="addr-street">{t("profile.street")}</label>
              <Input id="addr-street" value={street} onChange={(e) => setStreet(e.target.value)} autoComplete="street-address" />
            </div>
            <div>
              <label className="profile-field-label" htmlFor="addr-comment">{t("profile.addressComment")}</label>
              <Textarea id="addr-comment" value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <Button
                size="lg"
                className="w-full justify-center profile-primary-action"
                onClick={save}
                disabled={updateProfile.isPending || !street.trim()}
              >
                {updateProfile.isPending ? t("profile.saving") : t("profile.save")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full justify-center"
                onClick={() => setEditing(false)}
                disabled={updateProfile.isPending}
              >
                {t("profile.cancel")}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  useSeo(pageSeo("/profile", t));
  const { toast } = useToast();
  const token = localStorage.getItem("authToken");
  const { data: user, isLoading: userLoading, error: userError } = useUser();
  const { data: orders = [], isLoading: ordersLoading, isError: ordersFailed } = useOrders();

  useEffect(() => {
    if (!token) navigate("/login", { replace: true });
  }, [token, navigate]);

  const focus = (location.state as { focus?: "orders" | "address" } | null)?.focus;
  useEffect(() => {
    if (!focus || userLoading || ordersLoading) return;
    requestAnimationFrame(() => scrollToSection(focus === "address" ? "address" : "orders"));
  }, [focus, userLoading, ordersLoading]);

  const orderAgain = (order: Order) => {
    if (addOrderToCart(order) > 0) {
      toast({ title: t("profile.orderAgainDone") });
      navigate("/cart");
    } else {
      toast({ title: t("profile.orderAgainFailed"), variant: "destructive" });
    }
  };

  if (!token) return null;

  if (userLoading || ordersLoading) {
    return (
      <Layout>
        <div className="profile-loading-wrap">
          <div className="profile-loading-inner">{t("common.loading")}</div>
        </div>
      </Layout>
    );
  }

  if (userError || !user) {
    return (
      <Layout>
        <div className="profile-content" style={{ maxWidth: "480px" }}>
          <Card className="profile-premium-card" style={{ padding: "1.5rem", display: "grid", gap: "1rem" }}>
            <p style={{ fontWeight: 500 }}>{t("profile.loadFailed")}</p>
            <Button className="profile-hero-btn-primary" onClick={() => navigate("/")}>
              {t("profile.goToCatalog")}
            </Button>
          </Card>
        </div>
      </Layout>
    );
  }

  // Coming from checkout with missing phone/address: open the form right away.
  const needsDetails = !user.phone || !user.address;

  return (
    <Layout>
      <section className="profile-hero">
        <div className="profile-hero-inner">
          <h1 className="profile-hero-title">{t("profile.welcome", { name: user.name })}</h1>
          <p className="profile-hero-subtitle">{t("profile.subtitle")}</p>
          <div className="profile-hero-actions">
            <Button className="profile-hero-btn-primary" onClick={() => scrollToSection(orders.length ? "orders" : "lastOrder")}>
              {t("profile.myOrders")}
            </Button>
            <Button className="profile-hero-btn-outline" onClick={() => scrollToSection("address")}>
              {t("profile.editDetails")}
            </Button>
          </div>
        </div>
      </section>

      <div className="profile-content">
        <div>
          <h2 className="profile-section-heading">{t("profile.myProfile")}</h2>
          <div className="profile-cards-grid">
            <div className="profile-info-card">
              <div className="profile-info-row">
                <User className="profile-info-icon" aria-hidden="true" />
                <div className="profile-info-text">
                  <span className="profile-info-name">{user.name}</span>
                  {user.email && <p className="profile-info-sub">{user.email}</p>}
                </div>
              </div>
              <div className="profile-info-row">
                <Phone className="profile-info-icon" aria-hidden="true" />
                <div className="profile-info-text">
                  <span className={user.phone ? "profile-info-name" : "profile-info-sub"}>
                    {user.phone || t("profile.noPhone")}
                  </span>
                </div>
              </div>
              <div className="profile-info-row">
                <MapPin className="profile-info-icon" aria-hidden="true" />
                <div className="profile-info-text">
                  <span className={user.address ? "profile-info-name" : "profile-info-sub"}>
                    {user.address || t("profile.noAddress")}
                  </span>
                </div>
              </div>
              <div className="profile-info-footer">
                <button type="button" className="profile-edit-btn" onClick={() => scrollToSection("address")}>
                  {t("profile.edit")}
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            <LastOrderCard
              order={orders[0]}
              failed={ordersFailed}
              onView={(id) => navigate(`/profile/orders/${id}`)}
              onAgain={orderAgain}
              onCatalog={() => navigate("/")}
            />
          </div>
        </div>

        <OrdersList orders={orders} onView={(id) => navigate(`/profile/orders/${id}`)} onAgain={orderAgain} />

        <DeliveryDetails user={user} startEditing={needsDetails && focus === "address"} />

        <section>
          <h2 className="profile-section-heading">{t("profile.support")}</h2>
          <div className="profile-support-actions">
            <Button className="profile-support-btn-primary" onClick={() => navigate("/contact")}>
              {t("navigation.contact")}
            </Button>
            <a className="profile-support-btn-outline" href={`tel:${SHOP_PHONE}`}>
              {t("profile.callSupport")}
            </a>
          </div>
        </section>
      </div>
    </Layout>
  );
}
