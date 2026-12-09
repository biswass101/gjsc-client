"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cleanupRemovedCloudinaryImages } from "@/lib/cloudinary-images";
import { BRANDS, CATEGORIES } from "@/lib/catalog";
import type { AdminProduct } from "@/context/admin-context";
import { useProductFormState } from "./useProductFormState";

export function useProductModalForm(
  addProduct: (
    product: Omit<AdminProduct, "id" | "slug" | "createdAt" | "salesCount">,
  ) => Promise<AdminProduct> | AdminProduct | void,
  updateProduct: (id: string, updates: Partial<AdminProduct>) => Promise<void> | void,
) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formState = useProductFormState();

  const handleOpenAdd = () => {
    setEditingProduct(null);
    formState.setFormTab("identity");
    formState.setFormName("");
    formState.setFormJapaneseName("");
    formState.setFormBrand(BRANDS[0] || "Shiseido");
    formState.setFormCategory(CATEGORIES[0] || "Serum");
    formState.setFormProductType("in-stock");
    formState.setFormPrice("");
    formState.setFormCompareAt("");
    formState.setFormCostPrice("");
    formState.setFormStock("0");
    formState.setFormLowStockThreshold("5");
    formState.setFormSku(`JP-${Math.floor(1000 + Math.random() * 9000)}`);
    formState.setFormBarcode("");
    formState.setFormBadge("");
    formState.setFormStatus("active");
    formState.setFormSizes("");
    formState.setFormOrigin("");
    formState.setFormTexture("");
    formState.setFormSpf("");
    formState.setFormPao("");
    formState.setFormImage("");
    formState.setFormGallery([]);
    formState.setNewGalleryInput("");
    formState.setFormShort("");
    formState.setFormDesc("");
    formState.setFormHowTo("");
    formState.setFormSkinTypes([]);
    formState.setFormConcerns([]);
    formState.setFormIngredients([]);
    formState.setNewIngredientInput("");
    formState.setFormBenefits([]);
    formState.setNewBenefitInput("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: AdminProduct) => {
    setEditingProduct(p);
    formState.setFormTab("identity");
    formState.setFormName(p.name);
    formState.setFormJapaneseName(p.japaneseName || "");
    formState.setFormBrand(p.brand);
    formState.setFormCategory(p.category);
    formState.setFormProductType(p.productType || "in-stock");
    formState.setFormPrice(p.price.toString());
    formState.setFormCompareAt(p.compareAt ? p.compareAt.toString() : "");
    formState.setFormCostPrice(p.costPrice.toString());
    formState.setFormStock(p.stock.toString());
    formState.setFormLowStockThreshold((p.lowStockThreshold || 5).toString());
    formState.setFormSku(p.sku);
    formState.setFormBarcode(p.barcode || "");
    formState.setFormBadge(p.badge || "");
    formState.setFormStatus(p.status);
    formState.setFormSizes(p.sizes ? p.sizes.join(", ") : "");
    formState.setFormOrigin(p.origin || "");
    formState.setFormTexture(p.texture || "");
    formState.setFormSpf(p.spf || "");
    formState.setFormPao(p.pao || "");
    const existingCover = (p.image || "").trim();
    const existingGallery = Array.isArray(p.images)
      ? p.images.filter((img): img is string => typeof img === "string" && img.trim().length > 0)
      : [];
    const normalizedGallery = existingCover
      ? [existingCover, ...existingGallery.filter((img) => img !== existingCover)]
      : existingGallery;
    formState.setFormImage(existingCover || normalizedGallery[0] || "");
    formState.setFormGallery(normalizedGallery);
    formState.setNewGalleryInput("");
    formState.setFormShort(p.short || "");
    formState.setFormDesc(p.description || "");
    formState.setFormHowTo(p.howTo || "");
    formState.setFormSkinTypes(p.skinTypes || []);
    formState.setFormConcerns(p.concerns || []);
    formState.setFormIngredients(p.ingredients || []);
    formState.setNewIngredientInput("");
    formState.setFormBenefits(p.benefits || []);
    formState.setNewBenefitInput("");
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.formName.trim()) {
      toast.error("Please enter a formulation title.");
      return;
    }

    setIsSubmitting(true);
    try {
      const priceNum = parseFloat(formState.formPrice) || 0;
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        formState.setFormTab("pricing");
        toast.error("Product price must be greater than zero.");
        setIsSubmitting(false);
        return;
      }
      const compareAtNum = formState.formCompareAt
        ? parseFloat(formState.formCompareAt)
        : undefined;
      const costNum = parseFloat(formState.formCostPrice) || 0;
      const stockNum = parseInt(formState.formStock, 10) || 0;
      const lowStockNum = parseInt(formState.formLowStockThreshold, 10) || 5;

      const sizesArray = formState.formSizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const validGallery = formState.formGallery.filter(
        (img): img is string => typeof img === "string" && img.trim().length > 0,
      );
      const cleanCover = formState.formImage.trim() || validGallery[0] || "";
      if (!cleanCover) {
        formState.setFormTab("media");
        toast.error("Product cover image is required", {
          description:
            "Please upload a primary product photo to Cloudinary in the Media & Gallery tab.",
        });
        setIsSubmitting(false);
        return;
      }
      const allImages: string[] = [cleanCover, ...validGallery.filter((img) => img !== cleanCover)];

      const cleanIngredients = formState.formIngredients;
      const cleanBenefits = formState.formBenefits;

      const payload = {
        name: formState.formName.trim(),
        brand: formState.formBrand,
        category: formState.formCategory,
        productType: formState.formProductType,
        price: priceNum,
        compareAt: compareAtNum ?? null,
        costPrice: costNum,
        stock: stockNum,
        lowStockThreshold: lowStockNum,
        badge: (formState.formBadge as AdminProduct["badge"]) || null,
        status: formState.formStatus,
        image: cleanCover,
        images: allImages,
        short: formState.formShort.trim(),
        description: formState.formDesc.trim(),
        howTo: formState.formHowTo.trim(),
        skinTypes: formState.formSkinTypes,
        concerns: formState.formConcerns,
        ingredients: cleanIngredients,
        benefits: cleanBenefits,
        sizes: sizesArray,
        origin: formState.formOrigin.trim(),
        texture: formState.formTexture.trim() || null,
        spf: formState.formSpf.trim() && formState.formSpf !== "None" ? formState.formSpf : null,
        pao: formState.formPao.trim() || null,
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          ...payload,
          japaneseName: formState.formJapaneseName.trim() || null,
          sku: formState.formSku.trim() || editingProduct.sku,
          barcode: formState.formBarcode.trim() || null,
        });
        const failedCleanup = await cleanupRemovedCloudinaryImages(
          [
            editingProduct.image,
            ...(editingProduct.images || []),
            ...formState.uploadedCloudinaryImages,
          ],
          allImages,
        );
        formState.setUploadedCloudinaryImages(failedCleanup);
        toast.success(`Updated "${formState.formName}" successfully! ✨`);
      } else {
        await addProduct({
          ...payload,
          japaneseName: formState.formJapaneseName.trim() || null,
          sku:
            formState.formSku.trim() ||
            `${formState.formBrand.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
          barcode: formState.formBarcode.trim() || null,
          rating: 0,
          reviewsCount: 0,
        });
        const failedCleanup = await cleanupRemovedCloudinaryImages(
          formState.uploadedCloudinaryImages,
          allImages,
        );
        formState.setUploadedCloudinaryImages(failedCleanup);
        toast.success(`Product "${formState.formName}" added to catalog! 🌸`);
      }

      setIsModalOpen(false);
    } catch (err: any) {
      const msg = err?.message || "Failed to save product to database.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isModalOpen,
    setIsModalOpen,
    editingProduct,
    isSubmitting,
    ...formState,
    handleOpenAdd,
    handleOpenEdit,
    handleSaveProduct,
  };
}
