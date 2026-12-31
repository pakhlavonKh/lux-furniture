import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn, X, Loader2 } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  API_URL,
  News as NewsType,
  Discount as DiscountType,
  ProductData,
  ProductImage,
  LocalizedString,
  Collection,
  Order,
  AdminUser,
  Lead,
  LeadStatus,
  getAllNews,
  createNews,
  updateNews,
  deleteNews,
  getAllDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getAllCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  updateUserRole,
  resetUserPassword,
  getLeads,
  updateLeadStatus,
  getApiProducts,
  deleteApiProduct,
  updateVariantStock,
} from "@/lib/api";
import { ProductForm } from "@/components/admin/ProductForm";
import { MultiLangInput } from "@/components/admin/MultiLangInput";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { AdminLayout, type AdminTab } from "@/components/admin/AdminLayout";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminProducts } from "@/components/admin/AdminProducts";
import { AdminInventory } from "@/components/admin/AdminInventory";
import { AdminCollections } from "@/components/admin/AdminCollections";
import { AdminOrders } from "@/components/admin/AdminOrders";
import { AdminLeads } from "@/components/admin/AdminLeads";
import { AdminNews } from "@/components/admin/AdminNews";
import { AdminDiscounts } from "@/components/admin/AdminDiscounts";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminTelegram } from "@/components/admin/AdminTelegram";
import { clearSession } from "@/lib/auth";
import { shopDate } from "@/lib/discounts";
import { pageSeo } from "@/lib/seo";
import "./admin/admin.css";

interface User {
  email: string;
  id?: string;
  is_admin?: boolean;
}

const emptyLocalized = (): LocalizedString => ({ en: "", ru: "", uz: "" });
const emptyImage = () => ({ url: "", public_id: "", alt: "" });

const emptyNews = (): Partial<NewsType> => ({
  title: emptyLocalized(),
  description: emptyLocalized(),
  content: emptyLocalized(),
  image: emptyImage(),
  isActive: true,
  order: 0,
});

const emptyDiscount = (): Partial<DiscountType> => ({
  title: emptyLocalized(),
  description: emptyLocalized(),
  code: "",
  percentage: 0,
  startDate: "",
  endDate: "",
  image: emptyImage(),
  isActive: true,
  order: 0,
});

const emptyCollection = (): Partial<Collection> => ({
  name: "",
  displayName: "",
  description: "",
  order: 0,
  isActive: true,
});

/** Name of a record in a confirmation: what exactly is about to disappear. */
const titleOf = (value: LocalizedString | string | undefined, fallback = "") =>
  typeof value === "string" ? value : value?.ru || value?.uz || value?.en || fallback;

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, language } = useLanguage();
  useSeo(pageSeo("/admin", t));
  const API_BASE = API_URL;

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Layout state
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  // Inventory
  const [stockInputs, setStockInputs] = useState<Record<string, string>>({});
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryCategory, setInventoryCategory] = useState("all");
  const [inventoryCategories, setInventoryCategories] = useState<string[]>([]);
  const [savingStockId, setSavingStockId] = useState<string | null>(null);

  // Products
  const [dbProducts, setDbProducts] = useState<ProductData[]>([]);
  const [dbProductsLoading, setDbProductsLoading] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // News
  const [newsList, setNewsList] = useState<NewsType[]>([]);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsType | null>(null);
  const [newsFormData, setNewsFormData] = useState<Partial<NewsType>>(emptyNews);
  const [newsLoading, setNewsLoading] = useState(false);

  // Discounts
  const [discounts, setDiscounts] = useState<DiscountType[]>([]);
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountType | null>(null);
  const [discountFormData, setDiscountFormData] = useState<Partial<DiscountType>>(emptyDiscount);
  const [selectedProductsForDiscount, setSelectedProductsForDiscount] = useState<string[]>([]);

  // Collections
  const [collections, setCollections] = useState<Collection[]>([]);
  const [showCollectionForm, setShowCollectionForm] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [collectionFormData, setCollectionFormData] = useState<Partial<Collection>>(emptyCollection);
  const [collectionsLoading, setCollectionsLoading] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Requests from the site
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  // Users
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  // Loaders run from effects. They read the translation through a ref: switching the language must
  // not load everything again.
  const tRef = useRef(t);
  tRef.current = t;
  const loadFailed = useCallback(() => {
    toast({ title: tRef.current("admin.loadFailed"), variant: "destructive" });
  }, [toast]);

  const showError = (title: string, error: unknown) =>
    toast({
      title,
      description: error instanceof Error ? error.message : undefined,
      variant: "destructive",
      duration: 5000,
    });

  // === Data loading ===

  const loadDbProducts = useCallback(async () => {
    setDbProductsLoading(true);
    try {
      const data = await getApiProducts();
      setDbProducts(data);
      const categories = Array.from(
        new Set(data.map((p) => p.category).filter(Boolean)),
      ).sort();
      setInventoryCategories(categories);
    } catch {
      loadFailed();
    } finally {
      setDbProductsLoading(false);
    }
  }, [loadFailed]);

  const loadNewsAndDiscounts = useCallback(async () => {
    try {
      const [newsData, discountsData] = await Promise.all([
        getAllNews(false),
        getAllDiscounts(false),
      ]);
      setNewsList(newsData);
      setDiscounts(discountsData);
    } catch {
      loadFailed();
    }
  }, [loadFailed]);

  const loadCollections = useCallback(async () => {
    setCollectionsLoading(true);
    try {
      const data = await getAllCollections(false);
      setCollections(data);
    } catch {
      loadFailed();
    } finally {
      setCollectionsLoading(false);
    }
  }, [loadFailed]);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch {
      loadFailed();
    } finally {
      setOrdersLoading(false);
    }
  }, [loadFailed]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch {
      loadFailed();
    } finally {
      setUsersLoading(false);
    }
  }, [loadFailed]);

  const loadLeads = useCallback(async () => {
    setLeadsLoading(true);
    try {
      setLeads(await getLeads());
    } catch {
      loadFailed();
    } finally {
      setLeadsLoading(false);
    }
  }, [loadFailed]);

  const handleUpdateOrderStatus = async (
    orderId: string,
    payload: { orderStatus?: string; paymentStatus?: string }
  ) => {
    const order = orders.find((o) => o._id === orderId);
    if (
      payload.orderStatus === "cancelled" &&
      order?.orderStatus !== "cancelled" &&
      !window.confirm(t("admin.confirmCancelOrder", { number: order?.orderNumber || orderId }))
    ) {
      return;
    }
    setUpdatingOrderId(orderId);
    try {
      const updated = await updateOrderStatus(orderId, payload);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      setSelectedOrder((prev) => (prev?._id === orderId ? updated : prev));
      if (payload.orderStatus === "cancelled") {
        loadDbProducts();
      }
      toast({ title: t("admin.orderUpdated"), duration: 3000 });
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleLeadStatus = async (lead: Lead, status: LeadStatus) => {
    setUpdatingLeadId(lead._id);
    try {
      const updated = await updateLeadStatus(lead._id, status);
      setLeads((prev) => prev.map((l) => (l._id === lead._id ? updated : l)));
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const customerName = (target: AdminUser) =>
    target.name || target.phone || target.email || t("admin.unknownCustomer");

  const handleResetPassword = async (target: AdminUser) => {
    const uid = target._id || target.id;
    const name = customerName(target);
    if (!uid || !window.confirm(t("admin.confirmResetPassword", { name }))) return;
    setUpdatingUserId(uid);
    try {
      const password = await resetUserPassword(uid);
      // A prompt keeps the password on the screen until it is read out, and it can be copied.
      window.prompt(t("admin.newPassword", { name }), password);
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleAdmin = async (target: AdminUser) => {
    const uid = target._id || target.id;
    if (!uid) return;
    const nextIsAdmin = !(target.is_admin || target.role === "admin");
    const question = t(nextIsAdmin ? "admin.confirmGrant" : "admin.confirmRevoke", {
      name: customerName(target),
    });
    if (!window.confirm(question)) return;
    setUpdatingUserId(uid);
    try {
      const updated = await updateUserRole(uid, nextIsAdmin);
      setUsers((prev) =>
        prev.map((u) => ((u._id || u.id) === uid ? { ...u, ...updated } : u))
      );
      toast({ title: t(nextIsAdmin ? "admin.accessGranted" : "admin.accessRevoked"), duration: 3000 });
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setUpdatingUserId(null);
    }
  };

  // === Auth ===

  const verifyAdminToken = useCallback(async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/auth/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        // Token invalid or expired
        localStorage.removeItem("authToken");
        localStorage.removeItem("adminUser");
        setUser(null);
        setLoading(false);
        return;
      }

      const data = await response.json();
      setUser(data.user);
      setLoading(false);
    } catch {
      // Network error or endpoint doesn't respond
      setLoading(false);
    }
  }, [API_BASE]);

  useEffect(() => {
    const savedUser = localStorage.getItem("adminUser");
    if (savedUser) {
      try {
        JSON.parse(savedUser);
        // Verify token with backend before setting user
        verifyAdminToken();
        // Don't return - let verification complete
      } catch {
        localStorage.removeItem("adminUser");
        setLoading(false);
      }
    } else {
      const regularUser = localStorage.getItem("user");
      if (regularUser) {
        try {
          const parsedUser = JSON.parse(regularUser);
          if (parsedUser.is_admin) {
            // Verify token with backend
            verifyAdminToken();
            // Don't return - let verification complete
          } else {
            navigate("/account", { replace: true });
            setLoading(false);
          }
        } catch {
          localStorage.removeItem("user");
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    }
  }, [navigate, verifyAdminToken]);

  useEffect(() => {
    if (user) {
      loadNewsAndDiscounts();
      loadDbProducts();
      loadCollections();
      loadOrders();
      loadLeads();
      loadUsers();
    }
  }, [user, loadNewsAndDiscounts, loadDbProducts, loadCollections, loadOrders, loadLeads, loadUsers]);

  // Orders, requests and customers arrive while the panel is open: opening the tab brings new ones.
  const openTab = (tab: AdminTab) => {
    setActiveTab(tab);
    if (tab === "orders") loadOrders();
    if (tab === "leads") loadLeads();
    if (tab === "users") loadUsers();
  };

  // Listen for unauthorized errors from API
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      toast({ title: tRef.current("admin.sessionExpired"), variant: "destructive" });
    };

    window.addEventListener("unauthorized", handleUnauthorized);
    return () => window.removeEventListener("unauthorized", handleUnauthorized);
  }, [toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });
      if (response.status === 401) throw new Error(t("admin.invalidCredentials"));
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        // An HTML page instead of an answer: the site is not connected to its server.
        throw new Error(data?.message || t("errors.network"));
      }
      if (!data.user?.is_admin) throw new Error(t("admin.adminAccess"));
      const userData: User = {
        email: formData.email,
        id: data.user?.id || data.userId,
        is_admin: data.user?.is_admin || false,
      };
      localStorage.setItem("adminUser", JSON.stringify(userData));
      localStorage.setItem("authToken", data.token);
      setUser(userData);
      toast({ title: t("admin.loginSuccess"), duration: 4000 });
    } catch (error: unknown) {
      showError(t("admin.errorTitle"), error instanceof TypeError ? new Error(t("errors.network")) : error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setFormData({ email: "", password: "" });
    toast({ title: t("admin.loggedOut") });
    navigate("/");
  };

  // === Handlers ===

  const handleSaveDbItemStock = async (productId: string, sku: string, newStock: string) => {
    const parsed = Number.parseInt(newStock, 10);
    if (!Number.isFinite(parsed) || parsed < 0) {
      toast({ title: t("admin.stockMustBeNonNegative"), variant: "destructive" });
      return;
    }
    setSavingStockId(`${productId}-${sku}`);
    try {
      await updateVariantStock(productId, sku, parsed);
      await loadDbProducts();
      // From now on the field follows the database again (orders change the stock too).
      setStockInputs((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([key]) => key !== `${productId}-${sku}`))
      );
      toast({ title: t("admin.successUpdateDesc"), duration: 3000 });
    } catch (error) {
      showError(t("admin.failedUpdateStock"), error);
    } finally {
      setSavingStockId(null);
    }
  };

  const confirmDelete = (name: string) =>
    window.confirm(t("admin.confirmDelete", { name: name || t("admin.untitled") }));

  const handleDeleteProduct = async (product: ProductData) => {
    const id = product._id;
    if (!id || !confirmDelete(titleOf(product.name, product.slug))) return;
    setDeletingProductId(id);
    try {
      await deleteApiProduct(id);
      await loadDbProducts();
      toast({ title: t("admin.productDeleted") });
    } catch (error) {
      showError(t("admin.deleteFailed"), error);
    } finally {
      setDeletingProductId(null);
    }
  };

  // A form always opens clean. Otherwise "Add" after an unfinished edit would silently overwrite the
  // record that was being edited.
  const openNewsForm = (item: NewsType | null) => {
    setEditingNews(item);
    setNewsFormData(item ?? emptyNews());
    setShowNewsForm(true);
  };
  const closeNewsForm = () => {
    setShowNewsForm(false);
    setEditingNews(null);
    setNewsFormData(emptyNews());
  };

  const openCollectionForm = (item: Collection | null) => {
    setEditingCollection(item);
    setCollectionFormData(item ?? emptyCollection());
    setShowCollectionForm(true);
  };
  const closeCollectionForm = () => {
    setShowCollectionForm(false);
    setEditingCollection(null);
    setCollectionFormData(emptyCollection());
  };

  const closeDiscountForm = () => {
    setShowDiscountForm(false);
    setEditingDiscount(null);
    setSelectedProductsForDiscount([]);
    setDiscountFormData(emptyDiscount());
  };

  const closeProductForm = () => {
    setShowProductForm(false);
    setEditingProductId(null);
  };

  /** A click beside the form: nothing typed is lost without a question. */
  const closeOnBackdrop = (close: () => void) => (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && window.confirm(t("admin.confirmClose"))) close();
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newsFormData.title?.en || !newsFormData.title?.ru || !newsFormData.title?.uz ||
      !newsFormData.description?.en || !newsFormData.description?.ru || !newsFormData.description?.uz
    ) {
      toast({ title: t("admin.titleAndDescRequired"), variant: "destructive" });
      return;
    }
    setNewsLoading(true);
    try {
      if (editingNews?._id) {
        await updateNews(editingNews._id, newsFormData as NewsType);
        toast({ title: t("admin.newsUpdated"), duration: 3000 });
      } else {
        await createNews(newsFormData as NewsType);
        toast({ title: t("admin.newCreated"), duration: 3000 });
      }
      closeNewsForm();
      await loadNewsAndDiscounts();
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleDeleteNews = async (item: NewsType) => {
    if (!item._id || !confirmDelete(titleOf(item.title))) return;
    try {
      await deleteNews(item._id);
      await loadNewsAndDiscounts();
      toast({ title: t("admin.newsDeleted"), duration: 3000 });
    } catch (error) {
      showError(t("admin.deleteFailed"), error);
    }
  };

  const handleDeleteCollection = async (item: Collection) => {
    if (!item._id || !confirmDelete(item.displayName || item.name)) return;
    try {
      await deleteCollection(item._id);
      await loadCollections();
      toast({ title: t("admin.collectionDeleted"), duration: 3000 });
    } catch (error) {
      showError(t("admin.deleteFailed"), error);
    }
  };

  const handleSaveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((discountFormData.percentage || 0) <= 0 || (discountFormData.percentage || 0) > 100) {
      toast({ title: t("admin.percentInvalid"), variant: "destructive" });
      return;
    }
    const cleanCode = (discountFormData.code || "").trim().toUpperCase();
    if (!cleanCode && selectedProductsForDiscount.length === 0) {
      toast({ title: t("admin.discountTargetRequired"), variant: "destructive" });
      return;
    }
    setNewsLoading(true);
    try {
      const discountData = {
        title: discountFormData.title || emptyLocalized(),
        description: discountFormData.description || emptyLocalized(),
        // null, not undefined: an erased code or date must be erased on the server too.
        code: cleanCode || null,
        percentage: discountFormData.percentage || 0,
        productIds: selectedProductsForDiscount,
        startDate: discountFormData.startDate || null,
        endDate: discountFormData.endDate || null,
        isActive: discountFormData.isActive ?? true,
        image: discountFormData.image,
      };
      if (editingDiscount?._id) {
        await updateDiscount(editingDiscount._id, discountData as DiscountType);
        toast({ title: t("admin.discountUpdated"), duration: 3000 });
      } else {
        await createDiscount(discountData as DiscountType);
        toast({ title: t("admin.discountCreated"), duration: 3000 });
      }
      closeDiscountForm();
      await loadNewsAndDiscounts();
    } catch (error) {
      showError(t("admin.saveFailed"), error);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleEditDiscount = (discount: DiscountType) => {
    setEditingDiscount(discount);
    setDiscountFormData({
      title: discount.title || emptyLocalized(),
      description: discount.description || emptyLocalized(),
      code: discount.code || "",
      percentage: discount.percentage,
      startDate: shopDate(discount.startDate),
      endDate: shopDate(discount.endDate),
      isActive: discount.isActive,
      image: discount.image,
      productIds: discount.productIds,
    });
    setSelectedProductsForDiscount(discount.productIds || []);
    setShowDiscountForm(true);
  };

  const handleDeleteDiscount = async (discount: DiscountType) => {
    const name = titleOf(discount.title) || discount.code || `−${discount.percentage}%`;
    if (!discount._id || !confirmDelete(name)) return;
    try {
      await deleteDiscount(discount._id);
      await loadNewsAndDiscounts();
      toast({ title: t("admin.discountDeleted"), duration: 3000 });
    } catch (error) {
      showError(t("admin.deleteFailed"), error);
    }
  };

  // === Loading ===

  if (loading) {
    return (
      <div className="admin-auth-page">
        <Loader2 size={32} className="animate-spin" style={{ color: "#13789a" }} />
      </div>
    );
  }

  // === Authenticated admin ===

  if (user) {
    return (
      <AdminLayout
        activeTab={activeTab}
        onTabChange={openTab}
        userEmail={user.email}
        onLogout={handleLogout}
        counters={{ leads: leads.filter((l) => l.status === "new").length }}
      >
        {activeTab === "dashboard" && (
          <AdminDashboard
            dbProducts={dbProducts}
            catalogCount={dbProducts.filter((p) => p.isActive !== false).length}
            newsList={newsList}
            discounts={discounts}
            orders={orders}
          />
        )}

        {activeTab === "products" && (
          <AdminProducts
            products={dbProducts}
            loading={dbProductsLoading}
            deletingId={deletingProductId}
            onAdd={() => {
              setEditingProductId(null);
              setShowProductForm(true);
            }}
            onEdit={(id) => {
              setEditingProductId(id);
              setShowProductForm(true);
            }}
            onDelete={handleDeleteProduct}
          />
        )}

        {activeTab === "inventory" && (
          <AdminInventory
            products={dbProducts}
            search={inventorySearch}
            onSearchChange={setInventorySearch}
            category={inventoryCategory}
            onCategoryChange={setInventoryCategory}
            categories={inventoryCategories}
            stockInputs={stockInputs}
            onStockInputChange={(key, val) =>
              setStockInputs((prev) => ({ ...prev, [key]: val }))
            }
            savingStockId={savingStockId}
            onSaveStock={handleSaveDbItemStock}
          />
        )}

        {activeTab === "news" && (
          <AdminNews
            newsList={newsList}
            onAdd={() => openNewsForm(null)}
            onEdit={openNewsForm}
            onDelete={handleDeleteNews}
          />
        )}

        {activeTab === "discounts" && (
          <AdminDiscounts
            discounts={discounts}
            onAdd={() => {
              closeDiscountForm();
              setShowDiscountForm(true);
            }}
            onEdit={handleEditDiscount}
            onDelete={handleDeleteDiscount}
          />
        )}

        {activeTab === "collections" && (
          <AdminCollections
            collections={collections}
            loading={collectionsLoading}
            onAdd={() => openCollectionForm(null)}
            onEdit={openCollectionForm}
            onDelete={handleDeleteCollection}
          />
        )}

        {activeTab === "orders" && (
          <AdminOrders
            orders={orders}
            loading={ordersLoading && orders.length === 0}
            selectedOrder={selectedOrder}
            updatingOrderId={updatingOrderId}
            onSelectOrder={(order) => setSelectedOrder(order)}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === "leads" && (
          <AdminLeads
            leads={leads}
            loading={leadsLoading && leads.length === 0}
            updatingId={updatingLeadId}
            onStatusChange={handleLeadStatus}
          />
        )}

        {activeTab === "users" && (
          <AdminUsers
            users={users}
            loading={usersLoading && users.length === 0}
            currentUserId={user.id}
            updatingUserId={updatingUserId}
            onToggleAdmin={handleToggleAdmin}
            onResetPassword={handleResetPassword}
          />
        )}

        {activeTab === "telegram" && <AdminTelegram />}

        {/* Product Form Modal */}
        {showProductForm && (
          <div className="modal-overlay" onClick={closeOnBackdrop(closeProductForm)}>
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingProductId
                    ? t("admin.editProduct")
                    : t("admin.addProduct")}
                </h2>
                <button
                  onClick={closeProductForm}
                  className="modal-close"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <ProductForm
                  productId={editingProductId || undefined}
                  onSaved={() => { closeProductForm(); loadDbProducts(); }}
                  onClose={closeProductForm}
                />
              </div>
            </div>
          </div>
        )}

        {/* Collection Form Modal */}
        {showCollectionForm && (
          <div className="modal-overlay" onClick={closeOnBackdrop(closeCollectionForm)}>
            <div className="modal-content modal-medium">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingCollection
                    ? `${t("admin.edit")}: ${editingCollection.displayName || editingCollection.name}`
                    : t("admin.newCollection")}
                </h2>
                <button
                  onClick={closeCollectionForm}
                  className="modal-close"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!collectionFormData.name || !collectionFormData.displayName) {
                      toast({ title: t("admin.collectionFieldsRequired"), variant: "destructive" });
                      return;
                    }
                    try {
                      if (editingCollection?._id) {
                        await updateCollection(editingCollection._id, collectionFormData as Partial<Collection>);
                      } else {
                        await createCollection(collectionFormData as Omit<Collection, "_id" | "createdAt" | "updatedAt">);
                      }
                      toast({ title: t("admin.collectionSaved"), duration: 3000 });
                      closeCollectionForm();
                      await loadCollections();
                    } catch (error) {
                      showError(t("admin.saveFailed"), error);
                    }
                  }}
                >
                  <div>
                    <label className="admin-label">{t("admin.collectionKey")}</label>
                    <input
                      type="text"
                      value={collectionFormData.name || ""}
                      onChange={(e) => setCollectionFormData({ ...collectionFormData, name: e.target.value })}
                      className="admin-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="admin-label">{t("admin.displayName")}</label>
                    <input
                      type="text"
                      value={collectionFormData.displayName || ""}
                      onChange={(e) => setCollectionFormData({ ...collectionFormData, displayName: e.target.value })}
                      className="admin-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="admin-label">{t("admin.descriptions")}</label>
                    <textarea
                      value={collectionFormData.description || ""}
                      onChange={(e) => setCollectionFormData({ ...collectionFormData, description: e.target.value })}
                      className="admin-input"
                      rows={4}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 160 }}>
                      <label className="admin-label">{t("admin.order")}</label>
                      <input
                        type="number"
                        value={collectionFormData.order ?? 0}
                        onChange={(e) => setCollectionFormData({ ...collectionFormData, order: Number(e.target.value) })}
                        className="admin-input"
                      />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 24 }}>
                      <input
                        type="checkbox"
                        checked={collectionFormData.isActive ?? true}
                        id="collectionActive"
                        onChange={(e) => setCollectionFormData({ ...collectionFormData, isActive: e.target.checked })}
                      />
                      <label htmlFor="collectionActive">{t("admin.visible")}</label>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                    <button type="submit" className="admin-btn admin-btn-primary">
                      {t("admin.save")}
                    </button>
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={closeCollectionForm}
                    >
                      {t("admin.cancel")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* News Form Modal */}
        {showNewsForm && (
          <div className="modal-overlay" onClick={closeOnBackdrop(closeNewsForm)}>
            <div className="modal-content modal-medium">
              <div className="modal-header">
                <h2 className="modal-title">
                  {t(editingNews ? "admin.editNews" : "admin.addNews")}
                </h2>
                <button
                  onClick={closeNewsForm}
                  className="modal-close"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSaveNews}>
                  <MultiLangInput
                    label={t("admin.newsTitle")}
                    value={newsFormData.title || emptyLocalized()}
                    onChange={(value) => setNewsFormData({ ...newsFormData, title: value })}
                    required
                  />
                  <MultiLangInput
                    label={t("admin.shortDescription")}
                    value={newsFormData.description || emptyLocalized()}
                    onChange={(value) => setNewsFormData({ ...newsFormData, description: value })}
                    required
                    multiline
                    rows={3}
                  />
                  <MultiLangInput
                    label={t("admin.content")}
                    value={newsFormData.content || emptyLocalized()}
                    onChange={(value) => setNewsFormData({ ...newsFormData, content: value })}
                    multiline
                    rows={5}
                  />
                  <ImageUploader
                    images={newsFormData.image ? [newsFormData.image as ProductImage] : []}
                    onChange={(images) => setNewsFormData({ ...newsFormData, image: images[0] || { url: "", public_id: "", alt: "" } })}
                    multiple={false}
                    label={t("admin.uploadImage")}
                  />
                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={newsFormData.isActive ?? true}
                        onChange={(e) => setNewsFormData({ ...newsFormData, isActive: e.target.checked })}
                        style={{ width: 16, height: 16, accentColor: "#13789a" }}
                      />
                      <span style={{ fontSize: 14 }}>{t("admin.active")}</span>
                    </label>
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <button type="submit" disabled={newsLoading} className="admin-btn admin-btn-primary">
                      {newsLoading ? t("admin.loading") : t("admin.save")}
                    </button>
                    <button
                      type="button"
                      onClick={closeNewsForm}
                      className="admin-btn"
                    >
                      {t("admin.cancel")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Discount Form Modal */}
        {showDiscountForm && (
          <div className="modal-overlay" onClick={closeOnBackdrop(closeDiscountForm)}>
            <div className="modal-content modal-medium">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingDiscount
                    ? `${t("admin.edit")}: −${editingDiscount.percentage}%`
                    : t("admin.addDiscount")}
                </h2>
                <button
                  onClick={closeDiscountForm}
                  className="modal-close"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSaveDiscount}>
                  <MultiLangInput
                    label={t("admin.name")}
                    value={discountFormData.title || emptyLocalized()}
                    onChange={(title) => setDiscountFormData({ ...discountFormData, title })}
                  />
                  <MultiLangInput
                    label={t("admin.shortDescription")}
                    value={discountFormData.description || emptyLocalized()}
                    onChange={(description) => setDiscountFormData({ ...discountFormData, description })}
                    multiline
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5a6a7a", marginBottom: 8 }}>
                        {t("admin.discountPercentage")}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={discountFormData.percentage ?? 0}
                        onChange={(e) => setDiscountFormData({ ...discountFormData, percentage: Number(e.target.value) })}
                        className="admin-input"
                        placeholder="15"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5a6a7a", marginBottom: 8 }}>
                        {t("admin.promoCodeOptional")}
                      </label>
                      <input
                        type="text"
                        value={discountFormData.code || ""}
                        onChange={(e) => setDiscountFormData({ ...discountFormData, code: e.target.value.toUpperCase() })}
                        className="admin-input"
                        placeholder="OFFICE15"
                      />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5a6a7a", marginBottom: 8 }}>
                        {t("admin.startDate")}
                      </label>
                      <input
                        type="date"
                        value={discountFormData.startDate ? discountFormData.startDate.slice(0, 10) : ""}
                        onChange={(e) => setDiscountFormData({ ...discountFormData, startDate: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5a6a7a", marginBottom: 8 }}>
                        {t("admin.endDate")}
                      </label>
                      <input
                        type="date"
                        value={discountFormData.endDate ? discountFormData.endDate.slice(0, 10) : ""}
                        onChange={(e) => setDiscountFormData({ ...discountFormData, endDate: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5a6a7a", marginBottom: 8 }}>
                      {t("admin.discountProducts")}
                    </label>
                    <div style={{ 
                      border: "1px solid #ddd", 
                      borderRadius: 4, 
                      maxHeight: "250px", 
                      overflowY: "auto",
                      padding: "8px"
                    }}>
                      {dbProducts.length === 0 ? (
                        <p style={{ fontSize: 13, color: "#999", margin: 0 }}>{t("admin.noProducts")}</p>
                      ) : (
                        dbProducts.map((product) => (
                          <label
                            key={product._id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "6px 4px",
                              cursor: "pointer",
                              fontSize: 13,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={selectedProductsForDiscount.includes(product._id || "")}
                              onChange={(e) => {
                                const id = product._id || "";
                                if (e.target.checked) {
                                  setSelectedProductsForDiscount([...selectedProductsForDiscount, id]);
                                } else {
                                  setSelectedProductsForDiscount(selectedProductsForDiscount.filter(pid => pid !== id));
                                }
                              }}
                              style={{ width: 14, height: 14, accentColor: "#13789a" }}
                            />
                            <span>
                              {(typeof product.name === "string" ? product.name : product.name?.[language]) ||
                                product.slug}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                    {selectedProductsForDiscount.length > 0 && (
                      <p style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
                        {t("admin.selectedCount", { count: selectedProductsForDiscount.length })}
                      </p>
                    )}
                  </div>
                  <div>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={discountFormData.isActive ?? true}
                        onChange={(e) => setDiscountFormData({ ...discountFormData, isActive: e.target.checked })}
                        style={{ width: 16, height: 16, accentColor: "#13789a" }}
                      />
                      <span style={{ fontSize: 14 }}>{t("admin.active")}</span>
                    </label>
                  </div>
                  <ImageUploader
                    images={discountFormData.image ? [discountFormData.image as ProductImage] : []}
                    onChange={(images) => setDiscountFormData({ ...discountFormData, image: images[0] || { url: "", public_id: "", alt: "" } })}
                    multiple={false}
                    label={t("admin.uploadImage")}
                  />
                  <div style={{ display: "flex", gap: 12 }}>
                    <button type="submit" disabled={newsLoading} className="admin-btn admin-btn-primary">
                      {newsLoading ? t("admin.loading") : t("admin.save")}
                    </button>
                    <button
                      type="button"
                      onClick={closeDiscountForm}
                      className="admin-btn"
                    >
                      {t("admin.cancel")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    );
  }

  // === Login form (admin accounts are created via backend CLI only) ===

  return (
    <div className="admin-auth-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="admin-auth-wrapper"
      >
        <div className="admin-auth-logo">
          <h1>Manaku</h1>
          <p>{t("admin.loginForm")}</p>
        </div>

        <div className="admin-auth-card">
          <h2 className="admin-auth-title">{t("admin.login")}</h2>

          <form onSubmit={handleSubmit}>
            <div className="admin-auth-field">
              <label htmlFor="email">{t("admin.email")}</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="admin-auth-field">
              <label htmlFor="password">{t("admin.password")}</label>
              <div className="admin-auth-password">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="admin-auth-eye"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="admin-auth-submit">
              {isSubmitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <LogIn size={16} />
                  {t("admin.login")}
                </>
              )}
            </button>
          </form>
        </div>

        <div className="admin-auth-back">
          <a href="/">← {t("auth.backToSite")}</a>
        </div>
      </motion.div>
    </div>
  );
};

export default Admin;
