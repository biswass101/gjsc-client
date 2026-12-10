"use client";

import React, { useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { useAdmin, AdminCategory } from "@/context/admin-context";
import { countProductsForCategory } from "@/lib/catalog/entityCounts";
import {
  useCategoriesFilter,
  useCategoryModalForm,
  CategoriesHeader,
  CategoriesKpiCards,
  CategoriesFiltersBar,
  CategoriesGrid,
  CategoryFormModal,
  CategoryDeleteDialog,
} from "@/features/admin-categories";

export default function AdminCategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useAdmin();

  const countedCategories = useMemo(
    () =>
      categories.map((cat) => ({
        ...cat,
        itemCount: countProductsForCategory(cat, products),
      })),
    [categories, products],
  );

  const filterState = useCategoriesFilter(countedCategories);
  const modalForm = useCategoryModalForm({ addCategory, updateCategory });

  const [categoryToDelete, setCategoryToDelete] = useState<AdminCategory | null>(null);

  const handleConfirmDelete = useCallback(() => {
    if (!categoryToDelete) return;
    deleteCategory(categoryToDelete.id);
    toast.success(`Category "${categoryToDelete.title}" removed.`);
    setCategoryToDelete(null);
  }, [categoryToDelete, deleteCategory]);

  const handleToggleFeatured = useCallback(
    (cat: AdminCategory) => {
      updateCategory(cat.id, { featured: !cat.featured });
      toast.success(
        `Category "${cat.title}" ${!cat.featured ? "marked as Featured" : "removed from Featured"}.`,
      );
    },
    [updateCategory],
  );

  return (
    <div className="space-y-6 p-4 md:p-8 max-w-7xl mx-auto">
      <CategoriesHeader onOpenCreate={modalForm.openCreateModal} />

      <CategoriesKpiCards
        totalCategories={categories.length}
        totalSubcategories={filterState.totalSubcats}
        featuredCount={filterState.featuredCount}
        avgProductsPerCat={filterState.avgProductsPerCat}
      />

      <CategoriesFiltersBar
        searchQuery={filterState.searchQuery}
        onSearchChange={filterState.setSearchQuery}
        selectedParent={filterState.selectedParent}
        onSelectParent={filterState.setSelectedParent}
        allCategories={categories}
      />

      <CategoriesGrid
        categories={filterState.filteredCategories}
        onEdit={modalForm.openEditModal}
        onDeleteRequest={setCategoryToDelete}
        onToggleFeatured={handleToggleFeatured}
        onOpenCreate={modalForm.openCreateModal}
      />

      <CategoryFormModal
        isOpen={modalForm.isModalOpen}
        onOpenChange={modalForm.setIsModalOpen}
        editingCategory={modalForm.editingCategory}
        onSubmit={modalForm.handleSave}
        title={modalForm.title}
        onTitleChange={modalForm.handleTitleChange}
        slug={modalForm.slug}
        setSlug={modalForm.setSlug}
        japaneseTitle={modalForm.japaneseTitle}
        setJapaneseTitle={modalForm.setJapaneseTitle}
        parentCategory={modalForm.parentCategory}
        setParentCategory={modalForm.setParentCategory}
        icon={modalForm.icon}
        setIcon={modalForm.setIcon}
        ritualStepNumber={modalForm.ritualStepNumber}
        setRitualStepNumber={modalForm.setRitualStepNumber}
        ritualStepLabel={modalForm.ritualStepLabel}
        setRitualStepLabel={modalForm.setRitualStepLabel}
        tagline={modalForm.tagline}
        setTagline={modalForm.setTagline}
        description={modalForm.description}
        setDescription={modalForm.setDescription}
        metaDescription={modalForm.metaDescription}
        setMetaDescription={modalForm.setMetaDescription}
        image={modalForm.image}
        setImage={modalForm.setImage}
        bannerImage={modalForm.bannerImage}
        setBannerImage={modalForm.setBannerImage}
        handleFileUpload={modalForm.handleFileUpload}
        isUploadingImage={modalForm.isUploadingImage}
        isUploadingBanner={modalForm.isUploadingBanner}
        featured={modalForm.featured}
        setFeatured={modalForm.setFeatured}
        itemCount={modalForm.itemCount}
        setItemCount={modalForm.setItemCount}
        subcategories={modalForm.subcategories}
        newSubcatInput={modalForm.newSubcatInput}
        setNewSubcatInput={modalForm.setNewSubcatInput}
        onAddSubcat={modalForm.handleAddSubcat}
        onRemoveSubcat={modalForm.handleRemoveSubcat}
        popularTags={modalForm.popularTags}
        newTagInput={modalForm.newTagInput}
        setNewTagInput={modalForm.setNewTagInput}
        onAddTag={modalForm.handleAddTag}
        onRemoveTag={modalForm.handleRemoveTag}
      />

      <CategoryDeleteDialog
        categoryToDelete={categoryToDelete}
        onOpenChange={(open) => !open && setCategoryToDelete(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
