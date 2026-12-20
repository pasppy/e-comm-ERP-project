import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, ImagePlus, Plus, Sparkles, Trash2, X } from "lucide-react";
import { ALL_PRODUCT_CATEGORIES } from "../../data/categories";
import { formatINR, getDiscountPercent } from "../../utils/formatters";

const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const WAIST_SIZES = ["28", "30", "32", "34", "36", "Free Size"];

const ATELIER_COLOR_PRESETS = [
  { name: "Chalk White", hex: "#F4F2ED" },
  { name: "Obsidian", hex: "#181816" },
  { name: "Warm Stone", hex: "#C7BFB3" },
  { name: "Terracotta", hex: "#8C4A27" },
  { name: "Deep Navy", hex: "#1F2937" },
  { name: "Muted Olive", hex: "#5D6351" },
  { name: "Espresso", hex: "#3B2B23" },
];

const STUDIO_IMAGE_PRESETS = [
  {
    label: "Cotton Tee",
    url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&h=1125&q=85",
  },
  {
    label: "Linen Shirt",
    url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&h=1125&q=85",
  },
  {
    label: "Hoodie / Knit",
    url: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&h=1125&q=85",
  },
  {
    label: "Trousers",
    url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&h=1125&q=85",
  },
  {
    label: "Outerwear",
    url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&h=1125&q=85",
  },
  {
    label: "Womenswear",
    url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&h=1125&q=85",
  },
];

function slugifyPreview(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildInitialForm(product) {
  if (!product) {
    return {
      name: "",
      slug: "",
      slugEdited: false,
      category: "Shirts",
      gender: "Men",
      price: "2499",
      originalPrice: "2999",
      stock: "20",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Chalk White", hex: "#F4F2ED" },
        { name: "Obsidian", hex: "#181816" },
      ],
      images: [STUDIO_IMAGE_PRESETS[1].url],
      shortDescription: "",
      fullDescription: "",
      fabric: "100% Organic Cotton, 240 GSM",
      care: "Machine wash cold gentle cycle. Dry flat in shade.",
      fit: "Tailored Relaxed Fit",
      weight: "240 GSM",
      origin: "Crafted in Kolkata, India",
      keywordsText: "",
      featured: false,
      newArrival: true,
      bestSeller: false,
    };
  }

  return {
    name: product.name || "",
    slug: product.slug || "",
    slugEdited: true,
    category: product.category || "Shirts",
    gender: product.gender || "Unisex",
    price: String(product.price ?? ""),
    originalPrice: String(product.originalPrice ?? product.price ?? ""),
    stock: String(product.stock ?? 0),
    sizes: Array.isArray(product.sizes) ? [...product.sizes] : [],
    colors: Array.isArray(product.colors)
      ? product.colors.map((c) => ({ ...c }))
      : [],
    images: Array.isArray(product.images) ? [...product.images] : [],
    shortDescription: product.shortDescription || "",
    fullDescription: product.fullDescription || "",
    fabric: product.fabric || "",
    care: product.care || "",
    fit: product.specs?.fit || "",
    weight: product.specs?.weight || "",
    origin: product.specs?.origin || "",
    keywordsText: Array.isArray(product.keywords)
      ? product.keywords.join(", ")
      : "",
    featured: Boolean(product.featured),
    newArrival: Boolean(product.newArrival),
    bestSeller: Boolean(product.bestSeller),
  };
}

export default function AdminProductModal({
  open,
  product = null,
  onSave,
  onClose,
}) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(() => buildInitialForm(product));
  const [errors, setErrors] = useState({});
  const [customSize, setCustomSize] = useState("");
  const [colorNameInput, setColorNameInput] = useState("");
  const [colorHexInput, setColorHexInput] = useState("#8C4A27");
  const [imageUrlInput, setImageUrlInput] = useState("");

  const isEditing = Boolean(product);

  useEffect(() => {
    if (open) {
      setForm(buildInitialForm(product));
      setErrors({});
      setCustomSize("");
      setColorNameInput("");
      setColorHexInput("#8C4A27");
      setImageUrlInput("");
    }
  }, [open, product]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const numericPrice = Number(form.price) || 0;
  const numericOriginal = Number(form.originalPrice) || numericPrice;
  const previewDiscount = getDiscountPercent(numericPrice, numericOriginal);

  const categoryOptions = useMemo(() => {
    if (form.category && !ALL_PRODUCT_CATEGORIES.includes(form.category)) {
      return [...ALL_PRODUCT_CATEGORIES, form.category];
    }
    return ALL_PRODUCT_CATEGORIES;
  }, [form.category]);

  const handleNameChange = (val) => {
    setForm((prev) => ({
      ...prev,
      name: val,
      slug: prev.slugEdited ? prev.slug : slugifyPreview(val),
    }));
    if (errors.name) setErrors((e) => ({ ...e, name: "" }));
  };

  const toggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const next = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: next };
    });
    if (errors.sizes) setErrors((e) => ({ ...e, sizes: "" }));
  };

  const handleAddCustomSize = () => {
    const cleaned = customSize.trim().toUpperCase();
    if (!cleaned) return;
    if (!form.sizes.includes(cleaned)) {
      setForm((prev) => ({ ...prev, sizes: [...prev.sizes, cleaned] }));
    }
    setCustomSize("");
    if (errors.sizes) setErrors((e) => ({ ...e, sizes: "" }));
  };

  const handleAddColor = (nameVal, hexVal) => {
    const name = (nameVal ?? colorNameInput).trim();
    const hex = (hexVal ?? colorHexInput).trim() || "#181816";
    if (!name) return;
    setForm((prev) => {
      if (
        prev.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())
      ) {
        return prev;
      }
      return { ...prev, colors: [...prev.colors, { name, hex }] };
    });
    if (nameVal === undefined) {
      setColorNameInput("");
    }
    if (errors.colors) setErrors((e) => ({ ...e, colors: "" }));
  };

  const handleRemoveColor = (name) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c.name !== name),
    }));
  };

  const handleAddImage = (urlOverride) => {
    const url = (urlOverride ?? imageUrlInput).trim();
    if (!url) return;
    setForm((prev) => {
      if (prev.images.includes(url)) return prev;
      return { ...prev, images: [...prev.images, url] };
    });
    if (urlOverride === undefined) {
      setImageUrlInput("");
    }
    if (errors.images) setErrors((e) => ({ ...e, images: "" }));
  };

  const handleRemoveImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleMakePrimaryImage = (idx) => {
    if (idx === 0) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return { ...prev, images: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Garment name is required.";
    if (!form.price || Number(form.price) <= 0) {
      nextErrors.price = "Enter a selling price greater than ₹0.";
    }
    if (
      form.originalPrice !== "" &&
      Number(form.originalPrice) < Number(form.price)
    ) {
      nextErrors.originalPrice = "MRP cannot be lower than selling price.";
    }
    if (form.stock === "" || Number(form.stock) < 0) {
      nextErrors.stock = "Stock cannot be negative.";
    }
    if (form.sizes.length === 0) {
      nextErrors.sizes = "Select at least one garment size.";
    }
    if (form.colors.length === 0) {
      nextErrors.colors = "Add at least one color swatch.";
    }
    if (form.images.length === 0) {
      nextErrors.images = "Add at least one garment image URL.";
    }
    if (!form.shortDescription.trim()) {
      nextErrors.shortDescription = "Short editorial description is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const keywords = form.keywordsText
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugifyPreview(form.name),
      category: form.category,
      gender: form.gender,
      price: Math.round(Number(form.price)),
      originalPrice: Math.round(
        Number(form.originalPrice) || Number(form.price),
      ),
      stock: Math.floor(Number(form.stock)),
      sizes: form.sizes,
      colors: form.colors,
      images: form.images,
      shortDescription: form.shortDescription.trim(),
      fullDescription:
        form.fullDescription.trim() || form.shortDescription.trim(),
      fabric: form.fabric.trim() || "100% Organic Cotton",
      care: form.care.trim() || "Machine wash cold gentle cycle.",
      specs: {
        fit: form.fit.trim() || "Tailored Fit",
        weight: form.weight.trim() || "220 GSM",
        origin: form.origin.trim() || "Crafted in Kolkata, India",
      },
      keywords,
      featured: form.featured,
      newArrival: form.newArrival,
      bestSeller: form.bestSeller,
    };

    onSave(payload);
    onClose();
  };

  if (!open) {
    return (
      <dialog
        ref={dialogRef}
        className="kora-modal"
        aria-labelledby="admin-product-modal-title"
      />
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-product-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="kora-modal"
    >
      <div className="w-[min(68rem,calc(100vw-2rem))] max-h-[90svh] bg-canvas border border-line-strong shadow-[0_28px_72px_rgba(18,18,16,0.24)] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-surface border-b border-line flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
              Catalog Studio
            </p>
            <h1
              id="admin-product-modal-title"
              className="font-display text-2xl text-ink"
            >
              {isEditing ? `Edit: ${product.name}` : "Add New Garment"}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close garment editor"
            className="p-2 -mr-2 text-ink-muted hover:text-ink hover:bg-subtle transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          id="admin-product-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Form Column */}
            <div className="lg:col-span-8 space-y-7">
              {/* Section 1: Basic Details */}
              <section className="bg-surface border border-line p-5 space-y-4">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  1. Garment Identity
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prod-name"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Garment Name <span className="text-status-error">*</span>
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      autoFocus
                      value={form.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g., Brushed Twill Atelier Overshirt"
                      className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-status-error">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="prod-slug"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      URL Slug
                    </label>
                    <div className="flex items-center border border-line bg-canvas focus-within:border-ink-strong">
                      <span className="pl-3.5 pr-1 text-xs text-ink-muted select-none">
                        /product/
                      </span>
                      <input
                        id="prod-slug"
                        type="text"
                        value={form.slug}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            slug: slugifyPreview(e.target.value),
                            slugEdited: true,
                          }))
                        }
                        placeholder="brushed-twill-atelier-overshirt"
                        className="w-full h-11 pr-3.5 bg-transparent text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-category"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Category
                    </label>
                    <select
                      id="prod-category"
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className="w-full h-11 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-gender"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Department / Fit Gender
                    </label>
                    <select
                      id="prod-gender"
                      value={form.gender}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, gender: e.target.value }))
                      }
                      className="w-full h-11 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Unisex">Unisex</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Section 2: Pricing & Inventory */}
              <section className="bg-surface border border-line p-5 space-y-4">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  2. Pricing &amp; Stock
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Selling Price (₹){" "}
                      <span className="text-status-error">*</span>
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min="1"
                      step="1"
                      value={form.price}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, price: e.target.value }));
                        if (errors.price)
                          setErrors((er) => ({ ...er, price: "" }));
                      }}
                      className="w-full h-11 px-3.5 border border-line bg-canvas text-sm tabular-nums focus:border-ink-strong focus:outline-none"
                    />
                    {errors.price && (
                      <p className="mt-1 text-xs text-status-error">
                        {errors.price}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="prod-mrp"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Original MRP (₹)
                    </label>
                    <input
                      id="prod-mrp"
                      type="number"
                      min="1"
                      step="1"
                      value={form.originalPrice}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          originalPrice: e.target.value,
                        }));
                        if (errors.originalPrice)
                          setErrors((er) => ({ ...er, originalPrice: "" }));
                      }}
                      className="w-full h-11 px-3.5 border border-line bg-canvas text-sm tabular-nums focus:border-ink-strong focus:outline-none"
                    />
                    {errors.originalPrice && (
                      <p className="mt-1 text-xs text-status-error">
                        {errors.originalPrice}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="prod-stock"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Stock Units <span className="text-status-error">*</span>
                    </label>
                    <input
                      id="prod-stock"
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, stock: e.target.value }));
                        if (errors.stock)
                          setErrors((er) => ({ ...er, stock: "" }));
                      }}
                      className="w-full h-11 px-3.5 border border-line bg-canvas text-sm tabular-nums focus:border-ink-strong focus:outline-none"
                    />
                    {errors.stock && (
                      <p className="mt-1 text-xs text-status-error">
                        {errors.stock}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Section 3: Sizes & Colors */}
              <section className="bg-surface border border-line p-5 space-y-5">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  3. Sizes &amp; Color Variants
                </h2>

                {/* Sizes */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-medium text-ink">
                    Available Sizes <span className="text-status-error">*</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[...STANDARD_SIZES, ...WAIST_SIZES].map((sz) => {
                      const selected = form.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          aria-pressed={selected}
                          className={`min-w-[44px] h-9 px-2.5 text-xs font-medium border transition-colors tabular-nums ${
                            selected
                              ? "bg-ink text-canvas border-ink"
                              : "bg-canvas text-ink-secondary border-line hover:border-ink-strong hover:text-ink"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                    {form.sizes
                      .filter(
                        (s) =>
                          !STANDARD_SIZES.includes(s) &&
                          !WAIST_SIZES.includes(s),
                      )
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleSize(custom)}
                          aria-pressed="true"
                          className="min-w-[44px] h-9 px-2.5 text-xs font-medium border bg-ink text-canvas border-ink inline-flex items-center gap-1"
                        >
                          {custom}
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      ))}
                  </div>

                  <div className="flex gap-2 max-w-xs pt-1">
                    <input
                      type="text"
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomSize();
                        }
                      }}
                      placeholder="Custom size (e.g. 38, PETITE)"
                      aria-label="Custom garment size"
                      className="flex-1 h-9 px-3 border border-line bg-canvas text-xs focus:border-ink-strong focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomSize}
                      className="px-3 h-9 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-subtle transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  {errors.sizes && (
                    <p className="text-xs text-status-error">{errors.sizes}</p>
                  )}
                </div>

                {/* Colors */}
                <div className="space-y-3 pt-2 border-t border-line">
                  <span className="block text-xs font-medium text-ink">
                    Color Swatches <span className="text-status-error">*</span>
                  </span>

                  {/* Active colors */}
                  {form.colors.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.colors.map((c) => (
                        <span
                          key={c.name}
                          className="inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 bg-canvas border border-line text-xs text-ink"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: c.hex }}
                            aria-hidden="true"
                          />
                          <span>{c.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveColor(c.name)}
                            aria-label={`Remove color ${c.name}`}
                            className="p-0.5 text-ink-muted hover:text-status-error"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Quick presets */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] uppercase tracking-editorial text-ink-muted">
                      Quick Atelier Swatches
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ATELIER_COLOR_PRESETS.map((preset) => {
                        const already = form.colors.some(
                          (c) =>
                            c.name.toLowerCase() === preset.name.toLowerCase(),
                        );
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            disabled={already}
                            onClick={() =>
                              handleAddColor(preset.name, preset.hex)
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-line bg-canvas text-xs text-ink-secondary hover:border-ink-strong hover:text-ink disabled:opacity-40 transition-colors"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/20"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            {preset.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom color input */}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={colorHexInput}
                      onChange={(e) => setColorHexInput(e.target.value)}
                      aria-label="Pick color hex"
                      className="w-10 h-9 p-0.5 border border-line bg-canvas cursor-pointer"
                    />
                    <input
                      type="text"
                      value={colorNameInput}
                      onChange={(e) => setColorNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddColor();
                        }
                      }}
                      placeholder="Color name (e.g. Sage Clay)"
                      aria-label="Custom color name"
                      className="flex-1 min-w-[160px] h-9 px-3 border border-line bg-canvas text-xs focus:border-ink-strong focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddColor()}
                      className="px-3.5 h-9 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-subtle transition-colors inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add Color
                    </button>
                  </div>
                  {errors.colors && (
                    <p className="text-xs text-status-error">{errors.colors}</p>
                  )}
                </div>
              </section>

              {/* Section 4: Images */}
              <section className="bg-surface border border-line p-5 space-y-4">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  4. Lookbook Images{" "}
                  <span className="text-status-error">*</span>
                </h2>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {form.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="border border-line bg-subtle p-1.5 space-y-1.5"
                      >
                        <div className="relative aspect-[4/5] bg-canvas overflow-hidden">
                          <img
                            src={url}
                            alt={`Garment preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 bg-ink text-canvas text-[10px] uppercase tracking-editorial px-1.5 py-0.5">
                              Primary
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMakePrimaryImage(idx)}
                            className="text-[11px] text-ink-secondary hover:text-ink disabled:opacity-35 inline-flex items-center gap-0.5"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            Primary
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            aria-label={`Remove image ${idx + 1}`}
                            className="p-1 text-ink-muted hover:text-status-error"
                          >
                            <Trash2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddImage();
                      }
                    }}
                    placeholder="Paste image URL (https://...)"
                    aria-label="Garment image URL"
                    className="flex-1 h-10 px-3 border border-line bg-canvas text-xs focus:border-ink-strong focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddImage()}
                    className="px-4 h-10 border border-line-strong text-xs uppercase tracking-editorial font-medium hover:bg-subtle transition-colors inline-flex items-center gap-1.5"
                  >
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add URL
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[11px] uppercase tracking-editorial text-ink-muted">
                    Studio Photo Presets (Click to add)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleAddImage(preset.url)}
                        className="px-2.5 py-1 border border-line bg-canvas text-xs text-ink-secondary hover:border-ink-strong hover:text-ink transition-colors"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                {errors.images && (
                  <p className="text-xs text-status-error">{errors.images}</p>
                )}
              </section>

              {/* Section 5: Editorial Copy & Textile Specs */}
              <section className="bg-surface border border-line p-5 space-y-4">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  5. Editorial Details &amp; Specifications
                </h2>

                <div>
                  <label
                    htmlFor="prod-short-desc"
                    className="block text-xs font-medium text-ink mb-1"
                  >
                    Short Description{" "}
                    <span className="text-status-error">*</span>
                  </label>
                  <input
                    id="prod-short-desc"
                    type="text"
                    value={form.shortDescription}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        shortDescription: e.target.value,
                      }));
                      if (errors.shortDescription) {
                        setErrors((er) => ({ ...er, shortDescription: "" }));
                      }
                    }}
                    placeholder="Breathable long-staple flax linen with mother-of-pearl buttons."
                    className="w-full h-11 px-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                  />
                  {errors.shortDescription && (
                    <p className="mt-1 text-xs text-status-error">
                      {errors.shortDescription}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prod-full-desc"
                    className="block text-xs font-medium text-ink mb-1"
                  >
                    Full Editorial Description
                  </label>
                  <textarea
                    id="prod-full-desc"
                    rows={3}
                    value={form.fullDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        fullDescription: e.target.value,
                      }))
                    }
                    placeholder="Detailed cut, drape, construction, and styling notes..."
                    className="w-full p-3.5 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prod-fabric"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Fabric Composition
                    </label>
                    <input
                      id="prod-fabric"
                      type="text"
                      value={form.fabric}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, fabric: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-care"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Care Instructions
                    </label>
                    <input
                      id="prod-care"
                      type="text"
                      value={form.care}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, care: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="prod-fit"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Fit Profile
                    </label>
                    <input
                      id="prod-fit"
                      type="text"
                      value={form.fit}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, fit: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-weight"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Fabric Weight
                    </label>
                    <input
                      id="prod-weight"
                      type="text"
                      value={form.weight}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, weight: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-origin"
                      className="block text-xs font-medium text-ink mb-1"
                    >
                      Origin / Mill
                    </label>
                    <input
                      id="prod-origin"
                      type="text"
                      value={form.origin}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, origin: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-keywords"
                    className="block text-xs font-medium text-ink mb-1"
                  >
                    Search Keywords (comma-separated)
                  </label>
                  <input
                    id="prod-keywords"
                    type="text"
                    value={form.keywordsText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        keywordsText: e.target.value,
                      }))
                    }
                    placeholder="linen, overshirt, tailored, summer, breathable"
                    className="w-full h-10 px-3 border border-line bg-canvas text-sm focus:border-ink-strong focus:outline-none"
                  />
                </div>
              </section>

              {/* Section 6: Merchandising Flags */}
              <section className="bg-surface border border-line p-5 space-y-3">
                <h2 className="text-xs uppercase tracking-editorial font-semibold text-ink border-b border-line pb-2.5">
                  6. Storefront Merchandising Flags
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2.5 p-3 border border-line bg-canvas cursor-pointer hover:border-ink-strong">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          featured: e.target.checked,
                        }))
                      }
                      className="accent-ink w-4 h-4"
                    />
                    <span className="text-xs font-medium text-ink">
                      Featured Piece
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 border border-line bg-canvas cursor-pointer hover:border-ink-strong">
                    <input
                      type="checkbox"
                      checked={form.newArrival}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          newArrival: e.target.checked,
                        }))
                      }
                      className="accent-ink w-4 h-4"
                    />
                    <span className="text-xs font-medium text-ink">
                      New Arrival
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 border border-line bg-canvas cursor-pointer hover:border-ink-strong">
                    <input
                      type="checkbox"
                      checked={form.bestSeller}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bestSeller: e.target.checked,
                        }))
                      }
                      className="accent-ink w-4 h-4"
                    />
                    <span className="text-xs font-medium text-ink">
                      Best Seller
                    </span>
                  </label>
                </div>
              </section>
            </div>

            {/* Right Column: Live Storefront Card Preview */}
            <aside className="lg:col-span-4 lg:sticky lg:top-0 space-y-4">
              <div className="bg-surface border border-line p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-editorial text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles
                      className="w-3.5 h-3.5 text-accent"
                      aria-hidden="true"
                    />
                    Storefront Preview
                  </span>
                  <span className="tabular-nums">
                    {Number(form.stock) <= 0
                      ? "Sold Out"
                      : `${form.stock} in stock`}
                  </span>
                </div>

                {/* Mock ProductCard */}
                <div className="border border-line bg-surface">
                  <div className="relative aspect-[4/5] bg-subtle overflow-hidden">
                    {form.images[0] ? (
                      <img
                        src={form.images[0]}
                        alt={form.name || "Preview"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-ink-muted">
                        No Image Added
                      </div>
                    )}

                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                      {Number(form.stock) <= 0 ? (
                        <span className="bg-ink text-canvas text-[10px] uppercase tracking-editorial px-2 py-1 font-medium">
                          Out of Stock
                        </span>
                      ) : (
                        <>
                          {previewDiscount > 0 && (
                            <span className="bg-accent text-canvas text-[10px] uppercase tracking-editorial px-2 py-1 font-medium tabular-nums">
                              -{previewDiscount}%
                            </span>
                          )}
                          {form.newArrival && (
                            <span className="bg-surface/95 text-ink border border-line text-[10px] uppercase tracking-editorial px-2 py-1 font-medium">
                              New
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-editorial text-ink-muted">
                      <span>{form.category}</span>
                      <span>{form.gender}</span>
                    </div>
                    <p className="text-sm font-medium text-ink leading-snug">
                      {form.name.trim() || "Untitled Garment"}
                    </p>
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-semibold text-ink">
                        {formatINR(numericPrice)}
                      </span>
                      {numericOriginal > numericPrice && (
                        <>
                          <span className="text-xs text-ink-muted line-through">
                            {formatINR(numericOriginal)}
                          </span>
                          <span className="text-[11px] font-medium text-accent">
                            ({previewDiscount}% off)
                          </span>
                        </>
                      )}
                    </div>

                    <div className="pt-2 border-t border-line/70 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {form.colors.slice(0, 5).map((c) => (
                          <span
                            key={c.name}
                            title={c.name}
                            className="w-3.5 h-3.5 rounded-full border border-ink/25"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        {form.sizes.length} size
                        {form.sizes.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-ink-secondary space-y-1 pt-1">
                  <p className="truncate">
                    <span className="text-ink-muted">Fabric:</span>{" "}
                    {form.fabric || "—"}
                  </p>
                  <p className="truncate">
                    <span className="text-ink-muted">Fit:</span>{" "}
                    {form.fit || "—"}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-surface border-t border-line flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-ink-muted">
            Changes sync immediately to the live storefront &amp; LocalStorage.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-product-form"
              className="px-6 py-2.5 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
            >
              {isEditing ? "Save Changes" : "Publish Garment"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
