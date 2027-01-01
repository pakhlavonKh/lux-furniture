// src/lib/api.ts
import type { OrderConfiguration } from "@/lib/productConfig";
import { randomId } from "@/lib/utils";

/**
 * Base URL of the backend.
 * - dev: "" so requests go through the Vite proxy (vite.config.ts).
 * - prod: VITE_API_URL (e.g. https://api.example.uz). When it is not set the site
 *   calls its own origin, which works with a reverse proxy such as the Netlify
 *   `/api/*` redirect described in README. It must never fall back to localhost:
 *   a phone cannot reach the developer's machine.
 */
export const API_URL = import.meta.env.DEV
  ? ""
  : String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

/** Error thrown by apiFetch. status 0 means the server could not be reached. */
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  /** True when the backend is down/unreachable rather than rejecting the request. */
  get isUnavailable(): boolean {
    return this.status === 0 || this.status >= 500;
  }
}

/**
 * Turns an image URL stored in the database into something the browser can load.
 * Uploaded files are stored as "/uploads/<file>" and are served by the backend,
 * not by the site's host.
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (url.startsWith("/uploads/")) return `${API_URL}${url}`;
  return url;
}

/* ===========================
   API FETCH
=========================== */

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("authToken");
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  let response: Response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers,
    });
  } catch {
    // Offline, DNS failure, CORS rejection or the backend is not running.
    throw new ApiError("Server is unreachable", 0);
  }

  if (response.status === 204) {
    return {} as T;
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (data === null && response.status < 500) {
    // A page instead of JSON means that the request reached the static host and not the API, i.e.
    // VITE_API_URL / the /api proxy is not configured. For the shop it is the same as "no server".
    throw new ApiError("Unexpected response from server", 0);
  }

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("adminUser");
      localStorage.removeItem("user");
      // The admin panel listens for this to redirect to login.
      window.dispatchEvent(new CustomEvent("unauthorized"));
    }
    throw new ApiError(
      data?.message || `Request failed (${response.status})`,
      response.status,
      data?.code
    );
  }

  return data as T;
}

/* ===========================
   LOCALIZED STRING TYPE
=========================== */
export interface LocalizedString {
  en: string;
  ru: string;
  uz: string;
}

/* ===========================
   NEWS API
=========================== */
export interface News {
  _id?: string;
  id?: string;
  title: LocalizedString;
  description: LocalizedString;
  content?: LocalizedString;
  image?: {
    url?: string;
    public_id?: string;
    alt?: string;
  };
  isActive: boolean;
  publishedAt?: string;
  updatedAt?: string;
  order?: number;
}

export async function getAllNews(activeOnly = true): Promise<News[]> {
  const response = await apiFetch<{ success: boolean; data: News[] }>(
    `/api/news?active=${activeOnly}`
  );
  return response.data || [];
}

export async function getNewsById(id: string): Promise<News> {
  const response = await apiFetch<{ success: boolean; data: News }>(
    `/api/news/${id}`
  );
  return response.data;
}

export async function createNews(news: News): Promise<News> {
  const response = await apiFetch<{ success: boolean; data: News }>(
    "/api/news",
    {
      method: "POST",
      body: JSON.stringify(news),
    }
  );
  return response.data;
}

export async function updateNews(id: string, news: Partial<News>): Promise<News> {
  const response = await apiFetch<{ success: boolean; data: News }>(
    `/api/news/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(news),
    }
  );
  return response.data;
}

export async function deleteNews(id: string): Promise<void> {
  await apiFetch(`/api/news/${id}`, {
    method: "DELETE",
  });
}

/* ===========================
   DISCOUNTS API
=========================== */
export interface Discount {
  _id?: string;
  id?: string;
  code?: string | null;
  title: LocalizedString;
  description: LocalizedString;
  percentage: number;
  productIds: string[];
  image?: {
    url?: string;
    public_id?: string;
    alt?: string;
  };
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
  order?: number;
}

export async function getAllDiscounts(activeOnly = true): Promise<Discount[]> {
  const response = await apiFetch<{ success: boolean; data: Discount[] }>(
    `/api/discounts?active=${activeOnly}`
  );
  return response.data || [];
}

export async function getDiscountById(id: string): Promise<Discount> {
  const response = await apiFetch<{ success: boolean; data: Discount }>(
    `/api/discounts/${id}`
  );
  return response.data;
}

export async function getDiscountForProduct(productId: string): Promise<Discount | null> {
  const response = await apiFetch<{ success: boolean; data: Discount | null }>(
    `/api/discounts/product/${encodeURIComponent(productId)}`
  );
  return response.data;
}

export async function createDiscount(discount: Discount): Promise<Discount> {
  const response = await apiFetch<{ success: boolean; data: Discount }>(
    "/api/discounts",
    {
      method: "POST",
      body: JSON.stringify(discount),
    }
  );
  return response.data;
}

export async function updateDiscount(
  id: string,
  discount: Partial<Discount>
): Promise<Discount> {
  const response = await apiFetch<{ success: boolean; data: Discount }>(
    `/api/discounts/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(discount),
    }
  );
  return response.data;
}

export async function deleteDiscount(id: string): Promise<void> {
  await apiFetch(`/api/discounts/${id}`, {
    method: "DELETE",
  });
}

/* ===========================
   PRODUCTS API
=========================== */

export interface ProductImage {
  url: string;
  public_id: string;
  alt?: string;
  isPrimary?: boolean;
}

export interface ProductVariantData {
  sku: string;
  name?: string | LocalizedString;
  color?: string;
  size?: string;
  material?: string;
  price: number;
  stock: number;
  isActive?: boolean;
  /** Photo of this variant; shown when it is selected on the product page. */
  image?: ProductImage | null;
}

export interface ProductData {
  _id?: string;
  name: LocalizedString;
  slug: string;
  description?: LocalizedString | null;
  shortDescription?: LocalizedString | null;
  category: string;
  subcategory?: string | null;
  collections?: string[];
  ikpu: string;
  packageNumber: string;
  basePrice: number;
  vatPercent?: number;
  availability?: "in_stock" | "preorder" | "made_to_order";
  images: ProductImage[];
  variants: ProductVariantData[];
  materials?: { frame?: string; upholstery?: string; legs?: string } | null;
  /** Centimetres. */
  dimensions?: { width?: number; height?: number; depth?: number } | null;
  weight?: number | null;
  shippingClass?: string;
  productionTimeDays?: number | null;
  warrantyMonths?: number | null;
  assemblyAvailable?: boolean;
  assemblyPrice?: number;
  assemblyTimeDays?: number;
  customizable?: boolean;
  seo?: { title?: LocalizedString; description?: LocalizedString };
  isFeatured?: boolean;
  isActive?: boolean;
  totalStock?: number;
  createdAt?: string;
  updatedAt?: string;
}

export async function getApiProducts(params?: {
  category?: string;
  collection?: string;
  active?: boolean;
  featured?: boolean;
  search?: string;
}): Promise<ProductData[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.collection) query.set("collection", params.collection);
  if (params?.active !== undefined) query.set("active", String(params.active));
  if (params?.featured !== undefined) query.set("featured", String(params.featured));
  if (params?.search) query.set("search", params.search);
  const qs = query.toString();
  const response = await apiFetch<{ success: boolean; data: ProductData[] }>(
    `/api/products${qs ? `?${qs}` : ""}`
  );
  return response.data || [];
}

export async function getApiProductById(id: string): Promise<ProductData> {
  const response = await apiFetch<{ success: boolean; data: ProductData }>(
    `/api/products/${id}`
  );
  return response.data;
}

export async function getApiProductBySlug(slug: string): Promise<ProductData> {
  const response = await apiFetch<{ success: boolean; data: ProductData }>(
    `/api/products/slug/${encodeURIComponent(slug)}`
  );
  return response.data;
}

export async function createApiProduct(product: Omit<ProductData, "_id">): Promise<ProductData> {
  const response = await apiFetch<{ success: boolean; data: ProductData }>(
    "/api/products",
    { method: "POST", body: JSON.stringify(product) }
  );
  return response.data;
}

export async function updateApiProduct(id: string, product: Partial<ProductData>): Promise<ProductData> {
  const response = await apiFetch<{ success: boolean; data: ProductData }>(
    `/api/products/${id}`,
    { method: "PUT", body: JSON.stringify(product) }
  );
  return response.data;
}

export async function deleteApiProduct(id: string): Promise<void> {
  await apiFetch(`/api/products/${id}`, { method: "DELETE" });
}

export async function updateVariantStock(
  productId: string,
  sku: string,
  stock: number
): Promise<ProductData> {
  const response = await apiFetch<{ success: boolean; data: ProductData }>(
    `/api/products/${productId}/variants/${encodeURIComponent(sku)}/stock`,
    { method: "PATCH", body: JSON.stringify({ stock }) }
  );
  return response.data;
}

export async function uploadImages(files: File[]): Promise<ProductImage[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("images", file);
  }
  
  try {
    const response = await apiFetch<{ success: boolean; data: ProductImage[] }>("/api/upload", {
      method: "POST",
      body: formData,
    });
    return response.data || [];
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
}

/* ===========================
   COLLECTIONS API
=========================== */
export interface Collection {
  _id?: string;
  name: string;
  displayName: string;
  description?: string;
  image?: {
    url?: string;
    public_id?: string;
  };
  order?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export async function getAllCollections(activeOnly = false): Promise<Collection[]> {
  const qs = activeOnly ? "?active=true" : "";
  const response = await apiFetch<{ success: boolean; data: Collection[] }>(
    `/api/collections${qs}`
  );
  return response.data || [];
}

export async function createCollection(collection: Omit<Collection, "_id" | "createdAt" | "updatedAt">): Promise<Collection> {
  const response = await apiFetch<{ success: boolean; data: Collection }>(
    "/api/collections",
    {
      method: "POST",
      body: JSON.stringify(collection),
    }
  );
  return response.data;
}

export async function updateCollection(
  id: string,
  collection: Partial<Omit<Collection, "_id" | "createdAt" | "updatedAt">>
): Promise<Collection> {
  const response = await apiFetch<{ success: boolean; data: Collection }>(
    `/api/collections/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(collection),
    }
  );
  return response.data;
}

export async function deleteCollection(id: string): Promise<void> {
  await apiFetch(`/api/collections/${id}`, {
    method: "DELETE",
  });
}

export interface OrderItem {
  _id?: string;
  nameSnapshot?: string;
  priceSnapshot?: number;
  variantSnapshot?: {
    sku?: string;
    color?: string;
    size?: string;
    material?: string;
  };
  configuration?: OrderConfiguration;
  /** Why the price is lower than in the catalogue; `code` is set for a promo code. */
  discountSnapshot?: { percentage: number; code?: string | null };
  quantity?: number;
  assemblySelected?: boolean;
  assemblyPriceSnapshot?: number;
  totalItemPrice?: number;
  product?: {
    _id?: string;
    name?: { en?: string; ru?: string; uz?: string } | string;
  };
}

export interface Order {
  _id?: string;
  orderNumber?: string;
  orderStatus?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  discountAmount?: number;
  grandTotal?: number;
  createdAt?: string;
  updatedAt?: string;
  /** null for guest orders (placed without an account). */
  user?: {
    _id?: string;
    email?: string | null;
    name?: string;
    phone?: string | null;
  } | null;
  items?: OrderItem[];
  deliveryAddress?: {
    fullName?: string;
    phone?: string;
    city?: string;
    address?: string;
  };
}

export async function getAllOrders(): Promise<Order[]> {
  const response = await apiFetch<{ success: boolean; data: Order[] }>(
    "/api/orders"
  );
  return response.data || [];
}

export async function getOrderById(id: string): Promise<Order> {
  const response = await apiFetch<{ success: boolean; data: Order }>(
    `/api/orders/${encodeURIComponent(id)}`
  );
  return response.data;
}

export async function updateOrderStatus(
  id: string,
  payload: { orderStatus?: string; paymentStatus?: string }
): Promise<Order> {
  const response = await apiFetch<{ success: boolean; data: Order }>(
    `/api/orders/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  return response.data;
}

/* ===========================
   REQUESTS (site forms)
=========================== */

/** A model of the calculation, in words: the manager reads it as it is. */
export interface LeadItem {
  name: string;
  slug?: string;
  sku?: string;
  size?: string;
  material?: string;
  color?: string;
  note?: string;
  quantity: number;
}

export interface LeadInput {
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  items?: LeadItem[];
}

/** A file sent with a request; opened by the administrator with getLeadFile. */
export interface LeadFile {
  id: string;
  name: string;
  size: number;
}

export type LeadStatus = "new" | "in_progress" | "done";

export interface Lead extends LeadInput {
  _id: string;
  status: LeadStatus;
  files?: LeadFile[] | null;
  /** Empty when Telegram did not get the notification: the panel is the only place to see it. */
  notifiedAt?: string | null;
  createdAt: string;
}

/** Resolves only when the shop really has the request. */
export async function createLead(lead: LeadInput, files: File[] = []): Promise<void> {
  if (files.length === 0) {
    await apiFetch("/api/leads", { method: "POST", body: JSON.stringify(lead) });
    return;
  }
  const form = new FormData();
  form.append("payload", JSON.stringify(lead));
  for (const file of files) form.append("files", file, file.name);
  await apiFetch("/api/leads", { method: "POST", body: form });
}

export async function getLeads(): Promise<Lead[]> {
  const response = await apiFetch<{ success: boolean; data: Lead[] }>("/api/leads");
  return response.data || [];
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<Lead> {
  const response = await apiFetch<{ success: boolean; data: Lead }>(
    `/api/leads/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify({ status }) }
  );
  return response.data;
}

/**
 * A file sent with a request. The server gives it only to an administrator and only as a download,
 * so it is fetched with the sign-in token and cannot be a plain link.
 */
export async function getLeadFile(leadId: string, fileId: string): Promise<Blob> {
  const token = localStorage.getItem("authToken");
  const response = await fetch(
    `${API_URL}/api/leads/${encodeURIComponent(leadId)}/files/${encodeURIComponent(fileId)}`,
    { credentials: "include", headers: token ? { Authorization: `Bearer ${token}` } : {} }
  ).catch(() => {
    throw new ApiError("Server is unreachable", 0);
  });
  const isPage = (response.headers.get("content-type") || "").includes("text/html");
  if (!response.ok || isPage) throw new ApiError("File not found", response.ok ? 0 : response.status);
  return response.blob();
}

/* ===========================
   USERS ADMIN API
=========================== */

export interface AdminUser {
  _id?: string;
  id?: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  role?: string;
  is_admin?: boolean;
  ordersCount?: number;
  last_login_at?: string | null;
  createdAt?: string;
}

export async function getAllUsers(): Promise<AdminUser[]> {
  const response = await apiFetch<{ success: boolean; data: AdminUser[] }>("/api/users");
  return response.data || [];
}

/** Sets a new password and returns it once, for the manager to dictate over the phone. */
export async function resetUserPassword(id: string): Promise<string> {
  const response = await apiFetch<{ success: boolean; data: { password: string } }>(
    `/api/users/${encodeURIComponent(id)}/reset-password`,
    { method: "POST" }
  );
  return response.data.password;
}

export async function updateUserRole(id: string, is_admin: boolean): Promise<AdminUser> {
  const response = await apiFetch<{ success: boolean; data: AdminUser }>(
    `/api/users/${encodeURIComponent(id)}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ is_admin }),
    }
  );
  return response.data;
}

/* ===========================
   CHECKOUT
=========================== */

export interface CheckoutItemInput {
  productId: string;
  variantSku: string;
  quantity: number;
  assemblySelected?: boolean;
  configuration?: OrderConfiguration;
}

/** "manual" = the order is confirmed by a manager, no online payment. */
export type PaymentMethod = "manual" | "payme" | "click" | "uzum";

export interface CheckoutContact {
  name: string;
  /** "+998XXXXXXXXX" */
  phone: string;
  address?: string;
}

/**
 * Places an order, with or without an account. Guests get a `claimToken`: registering
 * with it moves the order into the new account.
 */
export async function createOrder(input: {
  items: CheckoutItemInput[];
  contact: CheckoutContact;
  paymentMethod: PaymentMethod;
  comment?: string;
  promoCode?: string;
  /** The total the customer has seen; the order is refused if it is no longer the same. */
  expectedTotal?: number;
}): Promise<{ order: Order; claimToken?: string }> {
  const response = await apiFetch<{ success: boolean; order: Order; claimToken?: string }>(
    "/api/checkout",
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
  return { order: response.order, claimToken: response.claimToken };
}

/** What the order will cost. Counted by the server with the same rules as the order itself. */
export interface CheckoutQuote {
  subtotal: number;
  assemblyTotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  /** Some lines have own dimensions or a special decor: the manager confirms the price. */
  priceToConfirm: boolean;
  /** `applied` is false when the products already have a larger discount (they do not add up). */
  promo: { code: string; percentage: number; applied: boolean } | null;
}

export async function getCheckoutQuote(input: {
  items: CheckoutItemInput[];
  promoCode?: string;
}): Promise<CheckoutQuote> {
  const response = await apiFetch<{ success: boolean; data: CheckoutQuote }>("/api/checkout/quote", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

/* ===========================
   TELEGRAM ADMIN API
=========================== */

export interface TelegramStatus {
  configured: boolean;
  bot_token: string;
  group_chat_id: string;
  webhook_url: string;
  connection_test?: {
    success: boolean;
    message: string;
    bot?: { username?: string; first_name?: string; id?: number };
  };
}

export async function getTelegramStatus(): Promise<TelegramStatus> {
  return apiFetch<TelegramStatus>("/api/telegram/status");
}

export async function sendTelegramTestMessage(): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/telegram/test-message", {
    method: "POST",
  });
}

export async function setupTelegramWebhook(webhookUrl: string, dropPendingUpdates = false): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/telegram/webhook/setup", {
    method: "POST",
    body: JSON.stringify({ webhookUrl, dropPendingUpdates }),
  });
}

export async function removeTelegramWebhook(): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/telegram/webhook", {
    method: "DELETE",
  });
}

export async function getOnlinePaymentMethods(): Promise<PaymentMethod[]> {
  const response = await apiFetch<{ success: boolean; data: PaymentMethod[] }>(
    "/api/payments/methods"
  );
  return response.data || [];
}

export async function startOnlinePayment(input: {
  orderId: string;
  method: PaymentMethod;
  returnUrl: string;
  phone?: string;
}): Promise<string | undefined> {
  const response = await apiFetch<{
    success: boolean;
    data: { payment_url?: string; paymentUrl?: string };
  }>("/api/payments/create", {
    method: "POST",
    headers: { "Idempotency-Key": randomId() },
    body: JSON.stringify({
      order_id: input.orderId,
      method: input.method,
      return_url: input.returnUrl,
      phone: input.phone || "",
    }),
  });
  return response.data?.payment_url || response.data?.paymentUrl;
}
