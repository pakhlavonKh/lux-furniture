import { useState, useCallback, useEffect } from "react";
import { categories as catalogCategories, subcategories as catalogSubcategories } from "@/data/catalogStructure";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { ImageUploader } from "./ImageUploader";
import { VariantEditor, type VariantRow } from "./VariantEditor";
import { MultiLangInput } from "./MultiLangInput";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  type ProductData,
  type ProductImage,
  type LocalizedString,
  type Collection,
  createApiProduct,
  updateApiProduct,
  getApiProductById,
  getAllCollections,
  createCollection,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { randomId } from "@/lib/utils";

interface ProductFormProps {
  productId?: string | null;
  onClose: () => void;
  onSaved: () => void;
}

const AVAILABILITY = [
  ["made_to_order", "product.madeToOrder"],
  ["in_stock", "product.inStock"],
  ["preorder", "product.preorder"],
] as const;

// Same structure as the storefront filters (src/data/catalogStructure.ts).
const CATEGORIES = [...catalogCategories].sort((a, b) => a.displayOrder - b.displayOrder).map((c) => c.id);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface FormErrors {
  [key: string]: string;
}

const emptyLocalized = (): LocalizedString => ({ en: "", ru: "", uz: "" });

export function ProductForm({ productId, onClose, onSaved }: ProductFormProps) {
  const { toast } = useToast();
  const { t } = useLanguage();
  const isEditing = !!productId;

  // Form state
  const [name, setName] = useState<LocalizedString>(emptyLocalized());
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [description, setDescription] =
    useState<LocalizedString>(emptyLocalized());
  const [shortDescription, setShortDescription] =
    useState<LocalizedString>(emptyLocalized());
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subcategory, setSubcategory] = useState("");
  const [collections, setCollections] = useState<string[]>([]);
  const [ikpu, setIkpu] = useState("");
  const [packageNumber, setPackageNumber] = useState("");
  const [basePrice, setBasePrice] = useState(0);
  const [vatPercent, setVatPercent] = useState(12);
  // A furniture factory makes most items to order; pieces are counted only for "in stock".
  const [availability, setAvailability] =
    useState<NonNullable<ProductData["availability"]>>("made_to_order");
  const [images, setImages] = useState<ProductImage[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);

  // Physical
  const [materialFrame, setMaterialFrame] = useState("");
  const [materialUpholstery, setMaterialUpholstery] = useState("");
  const [materialLegs, setMaterialLegs] = useState("");
  const [dimWidth, setDimWidth] = useState<number | "">("");
  const [dimHeight, setDimHeight] = useState<number | "">("");
  const [dimDepth, setDimDepth] = useState<number | "">("");
  const [weight, setWeight] = useState<number | "">("");

  // Production
  const [productionTimeDays, setProductionTimeDays] = useState<number | "">("");
  const [warrantyMonths, setWarrantyMonths] = useState<number | "">("");
  const [assemblyAvailable, setAssemblyAvailable] = useState(false);
  const [assemblyPrice, setAssemblyPrice] = useState(0);

  // Flags
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Collections management
  const [collectionsData, setCollectionsData] = useState<Collection[]>([]);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [creatingCollection, setCreatingCollection] = useState(false);

  // UI state
  const [saving, setSaving] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  // Auto-slug from name
  useEffect(() => {
    if (!slugManual && !isEditing) {
      setSlug(slugify(name.en));
    }
  }, [name.en, slugManual, isEditing]);

  // Fetch collections on mount
  useEffect(() => {
    let cancelled = false;
    getAllCollections()
      .then((data) => {
        if (!cancelled) setCollectionsData(data);
      })
      .catch((error) => {
        if (!cancelled) console.error("Failed to fetch collections:", error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load product data when editing
  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    setLoadingProduct(true);

    getApiProductById(productId)
      .then((p) => {
        if (cancelled) return;
        setName(p.name || emptyLocalized());
        setSlug(p.slug);
        setSlugManual(true);
        setDescription(p.description || emptyLocalized());
        setShortDescription(p.shortDescription || emptyLocalized());
        setCategory(p.category);
        setSubcategory(p.subcategory || "");
        setCollections(p.collections || []);
        setIkpu(p.ikpu || "");
        setPackageNumber(p.packageNumber || "");
        setBasePrice(p.basePrice);
        setVatPercent(p.vatPercent ?? 12);
        setAvailability(p.availability || "in_stock");
        setImages(p.images || []);
        setVariants(
          (p.variants || []).map((v) => ({
            ...v,
            _tempId: randomId(),
          })),
        );
        setMaterialFrame(p.materials?.frame || "");
        setMaterialUpholstery(p.materials?.upholstery || "");
        setMaterialLegs(p.materials?.legs || "");
        setDimWidth(p.dimensions?.width ?? "");
        setDimHeight(p.dimensions?.height ?? "");
        setDimDepth(p.dimensions?.depth ?? "");
        setWeight(p.weight ?? "");
        setProductionTimeDays(p.productionTimeDays ?? "");
        setWarrantyMonths(p.warrantyMonths ?? "");
        setAssemblyAvailable(p.assemblyAvailable ?? false);
        setAssemblyPrice(p.assemblyPrice ?? 0);
        setIsFeatured(p.isFeatured ?? false);
        setIsActive(p.isActive ?? true);
      })
      .catch((err) => {
        if (!cancelled) {
          toast({
            title: t("admin.loadFailed"),
            description: err.message,
            variant: "destructive",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProduct(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new language must not reload the form
  }, [productId, toast]);

  const validate = useCallback((): FormErrors => {
    const errs: FormErrors = {};
    if (!name.en.trim() || !name.ru.trim() || !name.uz.trim()) errs.name = t("admin.nameRequired");
    if (!slug.trim()) errs.slug = t("admin.slugRequired");
    // It becomes a part of the address: /product/<slug>.
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(slug.trim())) errs.slug = t("admin.slugInvalid");
    if (!category) errs.category = t("admin.categoryRequired");
    // IKPU, package number, photos and price may be filled later: a product without a
    // price is shown as "price on request", and without IKPU it cannot be paid online.
    if (ikpu.trim() && !/^\d{15,17}$/.test(ikpu.trim())) errs.ikpu = t("admin.ikpuInvalid");
    if (basePrice < 0) errs.basePrice = t("admin.priceNegative");

    // Validate variants only if user added any
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v.sku.trim())
        errs[`variant_${i}_sku`] = `${t("admin.variantNumber", { number: i + 1 })}: ${t("admin.skuRequired")}`;
      if (v.price < 0)
        errs[`variant_${i}_price`] = `${t("admin.variantNumber", { number: i + 1 })}: ${t("admin.priceNegative")}`;
    }

    // Check duplicate SKUs
    const skus = variants.map((v) => v.sku.trim()).filter(Boolean);
    const dupes = skus.filter((s, i) => skus.indexOf(s) !== i);
    if (dupes.length > 0) errs.variants_dup = `${t("admin.duplicateSku")}: ${dupes[0]}`;

    return errs;
  }, [name, slug, category, ikpu, basePrice, variants, t]);

  // An empty field is sent as null, not left out: the server keeps what it is not told about, and
  // a description or a collection once saved could never be removed.
  const buildPayload = useCallback((): Omit<ProductData, "_id"> => {
    const trimLocalized = (v: LocalizedString): LocalizedString => ({
      en: v.en.trim(),
      ru: v.ru.trim(),
      uz: v.uz.trim(),
    });
    const hasLocalized = (v: LocalizedString) =>
      v.en.trim() || v.ru.trim() || v.uz.trim();
    return {
      name: trimLocalized(name),
      slug: slug.trim(),
      description: hasLocalized(description) ? trimLocalized(description) : null,
      shortDescription: hasLocalized(shortDescription) ? trimLocalized(shortDescription) : null,
      category,
      subcategory: subcategory.trim() || null,
      collections,
      ikpu: ikpu.trim(),
      packageNumber: packageNumber.trim(),
      basePrice,
      vatPercent,
      availability,
      images,
      variants: variants.length > 0
        ? variants.map((v) => ({
            sku: v.sku.trim(),
            color: v.color?.trim() || undefined,
            size: v.size?.trim() || undefined,
            material: v.material?.trim() || undefined,
            price: v.price,
            stock: v.stock,
            isActive: v.isActive !== false,
            image: v.image?.url ? v.image : undefined,
          }))
        : [{
            sku: slug.trim() || "default",
            price: basePrice,
            stock: 1,
            isActive: true,
          }],
      materials:
        materialFrame || materialUpholstery || materialLegs
          ? {
              frame: materialFrame || undefined,
              upholstery: materialUpholstery || undefined,
              legs: materialLegs || undefined,
            }
          : null,
      dimensions:
        dimWidth || dimHeight || dimDepth
          ? {
              width: dimWidth || undefined,
              height: dimHeight || undefined,
              depth: dimDepth || undefined,
            }
          : null,
      weight: weight || null,
      productionTimeDays: productionTimeDays || null,
      warrantyMonths: warrantyMonths || null,
      assemblyAvailable,
      assemblyPrice: assemblyAvailable ? assemblyPrice : 0,
      isFeatured,
      isActive,
    };
  }, [
    name,
    slug,
    description,
    shortDescription,
    category,
    subcategory,
    collections,
    ikpu,
    packageNumber,
    basePrice,
    vatPercent,
    availability,
    images,
    variants,
    materialFrame,
    materialUpholstery,
    materialLegs,
    dimWidth,
    dimHeight,
    dimDepth,
    weight,
    productionTimeDays,
    warrantyMonths,
    assemblyAvailable,
    assemblyPrice,
    isFeatured,
    isActive,
  ]);

  const handleCreateCollection = useCallback(async () => {
    if (!newCollectionName.trim()) {
      return; // Optional - just clear and don't create
    }

    setCreatingCollection(true);
    try {
      const newCollection = await createCollection({
        name: newCollectionName.toLowerCase().replace(/\s+/g, "-"),
        displayName: newCollectionName,
      });
      setCollectionsData([...collectionsData, newCollection]);
      setCollections([...collections, newCollection.name]);
      setNewCollectionName("");
      toast({
        title: t("admin.collectionCreated"),
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : undefined;
      toast({
        title: t("admin.saveFailed"),
        description: message,
        variant: "destructive",
      });
    } finally {
      setCreatingCollection(false);
    }
  }, [newCollectionName, collectionsData, collections, toast, t]);

  const handleSubmit = useCallback(async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const missing = Object.values(errs).join("; ");
      toast({
        title: t("admin.checkFields"),
        description: missing,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload();
      if (isEditing && productId) {
        await updateApiProduct(productId, payload);
        toast({ title: t("admin.productUpdated") });
      } else {
        await createApiProduct(payload);
        toast({ title: t("admin.productCreated") });
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      console.error("Save failed:", err);
      const message = err instanceof Error ? err.message : undefined;
      toast({ title: t("admin.saveFailed"), description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }, [validate, buildPayload, isEditing, productId, toast, onSaved, onClose, t]);

  if (loadingProduct) {
    return (
      <div className="py-20 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div className="product-form">
      {/* HEADER */}
      <div className="product-header">
        <div className="product-header-left">
          <button onClick={onClose} className="product-back">
            <ArrowLeft size={18} />
          </button>

          <div>
            <h3 className="product-title">
              {isEditing ? t("admin.editProduct") : t("admin.createProduct")}
            </h3>
            <p className="product-subtitle">
              {isEditing ? t("admin.updateProduct") : t("admin.createNewProduct")}
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="product-btn product-btn-primary"
        >
          {saving ? t("admin.saving") : t("admin.save")}
        </button>
      </div>

      {/* BASIC */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.basicInfo")}</h4>

        <div className="product-grid product-grid-2">
          <div>
            <MultiLangInput
              value={name}
              onChange={setName}
              label={t("admin.name")}
              required
            />
            {errors.name && <p className="product-error">{errors.name}</p>}
          </div>

          <div className="product-field">
            <label>{t("admin.slug")}</label>
            <input
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugManual(true);
              }}
              className="product-input"
            />
            {errors.slug && <p className="product-error">{errors.slug}</p>}
          </div>
        </div>

        <div className="product-grid product-grid-2">
          <div>
            <label className="block text-sm font-medium mb-2 color: hsl(200 20% 15%)">
              {t("admin.category")}
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setSubcategory("");
              }}
              className="product-input"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`categories.${cat}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="product-field">
            <label>{t("admin.subcategory")}</label>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="product-input"
            >
              <option value="">—</option>
              {catalogSubcategories
                .filter((sub) => sub.categoryId === category)
                .map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {t(sub.nameKey)}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="product-grid product-grid-2">
          <div className="product-field">
            <label>{t("admin.ikpu")}</label>
            <input
              value={ikpu}
              onChange={(e) => setIkpu(e.target.value)}
              placeholder={t("admin.ikpuPlaceholder")}
              inputMode="numeric"
              className="product-input"
            />
            {errors.ikpu && <p className="product-error">{errors.ikpu}</p>}
          </div>

          <div className="product-field">
            <label>{t("admin.packageNumber")}</label>
            <input
              value={packageNumber}
              onChange={(e) => setPackageNumber(e.target.value)}
              placeholder="PKG-001"
              className="product-input"
            />
            {errors.packageNumber && <p className="product-error">{errors.packageNumber}</p>}
          </div>
        </div>
      </section>

      {/* DESCRIPTIONS */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.descriptions")}</h4>

        <MultiLangInput
          value={shortDescription}
          onChange={setShortDescription}
          label={t("admin.shortDescription")}
          multiline
          rows={2}
        />

        <MultiLangInput
          value={description}
          onChange={setDescription}
          label={t("admin.description")}
          multiline
          rows={4}
        />
      </section>

      {/* PRICING */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.pricing")}</h4>

        <div className="product-grid product-grid-2">
          <div className="product-field">
            <label>{t("admin.basePrice")}</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value))}
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.vatPercent")}</label>
            <input
              type="number"
              min="0"
              max="100"
              value={vatPercent}
              onChange={(e) => setVatPercent(Number(e.target.value))}
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.availability")}</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as typeof availability)}
              className="product-input"
              title={t("admin.availabilityHint")}
            >
              {AVAILABILITY.map(([value, key]) => (
                <option key={value} value={value}>
                  {t(key)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* COLLECTIONS */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.collections")}</h4>

        <div className="product-collections">
          {collectionsData.map((col) => (
            <button
              key={col._id}
              type="button"
              className={`product-collection ${
                collections.includes(col.name) ? "active" : ""
              }`}
              onClick={() => {
                if (collections.includes(col.name)) {
                  setCollections(
                    collections.filter((name) => name !== col.name),
                  );
                } else {
                  setCollections([...collections, col.name]);
                }
              }}
            >
              {col.displayName || col.name}
            </button>
          ))}
        </div>

        <div className="product-grid" style={{ marginTop: "12px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder={t("admin.newCollectionName")}
              className="product-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCreateCollection();
                }
              }}
            />
            <button
              type="button"
              onClick={handleCreateCollection}
              disabled={creatingCollection || !newCollectionName.trim()}
              className="product-btn product-btn-primary"
              style={{ whiteSpace: "nowrap", minWidth: "100px" }}
            >
              {creatingCollection ? "..." : t("admin.addCollection")}
            </button>
          </div>
        </div>
      </section>

      {/* PHYSICAL PROPERTIES */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.physicalProperties")}</h4>

        <div className="product-grid product-grid-3">
          <div className="product-field">
            <label>{t("admin.materialFrame")}</label>
            <input
              value={materialFrame}
              onChange={(e) => setMaterialFrame(e.target.value)}
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.materialUpholstery")}</label>
            <input
              value={materialUpholstery}
              onChange={(e) => setMaterialUpholstery(e.target.value)}
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.materialLegs")}</label>
            <input
              value={materialLegs}
              onChange={(e) => setMaterialLegs(e.target.value)}
              className="product-input"
            />
          </div>
        </div>

        <div className="product-grid product-grid-4">
          <div className="product-field">
            <label>{t("admin.width")}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={dimWidth}
              onChange={(e) =>
                setDimWidth(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.height")}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={dimHeight}
              onChange={(e) =>
                setDimHeight(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.depth")}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={dimDepth}
              onChange={(e) =>
                setDimDepth(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.weight")}</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={weight}
              onChange={(e) =>
                setWeight(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>
        </div>
      </section>

      {/* PRODUCTION & WARRANTY */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.productionAndWarranty")}</h4>

        <div className="product-grid product-grid-3">
          <div className="product-field">
            <label>{t("admin.productionTime")}</label>
            <input
              type="number"
              min="0"
              value={productionTimeDays}
              onChange={(e) =>
                setProductionTimeDays(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.warranty")}</label>
            <input
              type="number"
              min="0"
              value={warrantyMonths}
              onChange={(e) =>
                setWarrantyMonths(e.target.value ? Number(e.target.value) : "")
              }
              className="product-input"
            />
          </div>

          <div className="product-field">
            <label>{t("admin.assemblyPrice")}</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={assemblyPrice}
              onChange={(e) => setAssemblyPrice(Number(e.target.value))}
              disabled={!assemblyAvailable}
              className="product-input"
            />
          </div>
        </div>

        <div>
          <label className="product-checkbox">
            <input
              type="checkbox"
              checked={assemblyAvailable}
              onChange={(e) => setAssemblyAvailable(e.target.checked)}
            />
            <span>{t("admin.assemblyAvailable")}</span>
          </label>
        </div>
      </section>

      {/* FLAGS */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.statusAndVisibility")}</h4>

        <div className="product-grid">
          <label className="product-checkbox">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>{t("admin.isActive")}</span>
          </label>

          <label className="product-checkbox">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>{t("admin.isFeatured")}</span>
          </label>
        </div>
      </section>

      {/* IMAGES */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.images")}</h4>
        <ImageUploader images={images} onChange={setImages} />
      </section>

      {/* VARIANTS */}
      <section className="product-section">
        <h4 className="product-section-title">{t("admin.variants")}</h4>
        <VariantEditor
          variants={variants}
          onChange={setVariants}
          basePrice={basePrice}
        />
      </section>

      {/* FOOTER */}
      <div className="product-footer">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="product-btn product-btn-primary"
        >
          {t("admin.save")}
        </button>

        <button onClick={onClose} className="product-btn product-btn-outline">
          {t("admin.cancel")}
        </button>
      </div>
    </motion.div>
  );
}
