"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/lib/api/admin";
import { cleanupRemovedCloudinaryImages } from "@/lib/cloudinary-images";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookOpen, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface JournalFormState {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTime: string;
  published: boolean;
}

const EMPTY_FORM: JournalFormState = {
  title: "",
  slug: "",
  category: "Ritual Guide",
  excerpt: "",
  content: "",
  coverImage: "",
  authorName: "Tokyo Beauty Editorial",
  readTime: "4 min read",
  published: true,
};

export default function AdminJournalPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState<JournalFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingCloudinaryUploads, setPendingCloudinaryUploads] = useState<string[]>([]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getJournalArticles({ limit: 50 });
      const list = Array.isArray(res) ? res : res?.articles || [];
      setArticles(list);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load journal articles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadArticles();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsOpen(true);
  };

  const openEdit = (art: any) => {
    setEditingId(art.id);
    setForm({
      title: art.title || "",
      slug: art.slug || "",
      category: art.category || "Ritual Guide",
      excerpt: art.excerpt || "",
      content: art.content || "",
      coverImage: art.coverImage || "",
      authorName: art.authorName || art.author || "Tokyo Beauty Editorial",
      readTime: art.readTime || "4 min read",
      published: art.published !== false,
    });
    setIsOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const res = await adminApi.uploadImage(file);
      if (res?.url) {
        setPendingCloudinaryUploads((prev) => [...prev, res.url]);
        setForm((prev) => ({ ...prev, coverImage: res.url }));
        toast.success("Cover image uploaded to Cloudinary!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const previousCover = editingId
        ? articles.find((article) => String(article.id) === String(editingId))?.coverImage
        : undefined;
      if (editingId) {
        await adminApi.updateJournalArticle(editingId, form);
        toast.success("Journal article updated!");
      } else {
        await adminApi.createJournalArticle({
          ...form,
          ...(form.slug.trim() ? {} : { slug: undefined }),
        });
        toast.success("Journal article created!");
      }
      const failedCleanup = await cleanupRemovedCloudinaryImages(
        [previousCover, ...pendingCloudinaryUploads],
        [form.coverImage],
      );
      setPendingCloudinaryUploads(failedCleanup);
      setIsOpen(false);
      await loadArticles();
    } catch (err: any) {
      toast.error(err?.message || "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    try {
      await adminApi.deleteJournalArticle(id);
      setArticles((prev) => prev.filter((a) => a.id !== id));
      toast.success("Journal article deleted.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete article");
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> Beauty Journal CMS
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Beauty Journal & Editorial Guides
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Publish skincare guides featured on the homepage and The Journal blog.
          </p>
        </div>
        <Button onClick={openCreate} className="rounded-full px-5 text-xs">
          <Plus className="mr-1.5 h-4 w-4" /> New Article
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-xl border border-border/70">
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-8 w-28 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <div
              key={art.id}
              className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                {art.coverImage && (
                  <img
                    src={art.coverImage}
                    alt={art.title}
                    className="h-40 w-full object-cover border-b border-border/50"
                  />
                )}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-semibold text-primary uppercase">{art.category}</span>
                    <span>{art.published ? "Published" : "Draft"}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-snug">{art.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{art.excerpt}</p>
                </div>
              </div>
              <div className="p-4 pt-0 flex items-center justify-between border-t border-border/40 mt-2 pt-3">
                <span className="text-[11px] text-muted-foreground">{art.readTime}</span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(art)}
                    className="h-7 px-2.5 text-xs"
                  >
                    <Pencil className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(art.id)}
                    className="h-7 px-2.5 text-xs text-rose-600 border-rose-500/30 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingId ? "Edit Journal Article" : "Publish New Journal Article"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Category</Label>
                <Input
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Author</Label>
                <Input
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Read Time</Label>
                <Input
                  value={form.readTime}
                  onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Cover Image URL (Cloudinary)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  required
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://res.cloudinary.com/..."
                />
                <label className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 cursor-pointer hover:bg-muted shrink-0">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
            </div>

            <div>
              <Label>Excerpt</Label>
              <Textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Full Article Content</Label>
              <Textarea
                required
                rows={6}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="mt-1"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Publish immediately on storefront & Journal page</span>
            </label>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Article"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
