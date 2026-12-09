"use client";

import { useState, useMemo, useEffect } from "react";
import type { Product } from "@/types";

export function useProductGallery(product: Product) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const galleryImages = useMemo(() => {
    return [...new Set([product.image, ...(product.images ?? [])].filter(Boolean))];
  }, [product.image, product.images]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [product.slug]);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  return {
    galleryImages,
    activeImageIndex,
    setActiveImageIndex,
    isLightboxOpen,
    setIsLightboxOpen,
    handlePrevImage,
    handleNextImage,
  };
}
