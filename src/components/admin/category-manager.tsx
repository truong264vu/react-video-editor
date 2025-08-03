"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, FolderOpen, Link, X, Download, Eye } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  imageCount: number;
  createdAt: string;
}

interface Image {
  id: string;
  fileName: string;
  key: string;
  url: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  fileSize: number;
  contentType: string;
  uploadedAt: string;
}

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<Image[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#6B7280",
  });
  const [bulkUrls, setBulkUrls] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchImages();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/categories?includeCounts=true");
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data || []);
      } else {
        throw new Error(result.error || "Failed to fetch categories");
      }
    } catch (error) {
      console.error("Fetch categories error:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await fetch("/api/admin/upload");
      const result = await response.json();
      
      if (result.success) {
        setImages(result.data.images || []);
      }
    } catch (error) {
      console.error("Fetch images error:", error);
    }
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bulkUrls.trim() || !selectedCategory) {
      toast.error("Please enter URLs and select a category");
      return;
    }

    const urls = bulkUrls.split('\n').filter(url => url.trim());
    if (urls.length === 0) {
      toast.error("Please enter at least one valid URL");
      return;
    }

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const url of urls) {
      try {
        const formData = new FormData();
        formData.append("imageUrl", url.trim());
        formData.append("category", selectedCategory.name.toLowerCase());
        formData.append("title", "");
        formData.append("description", "");
        formData.append("tags", "");

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch (error) {
        errorCount++;
      }
    }

    setUploading(false);
    setBulkUrls("");
    setIsBulkUploadOpen(false);
    
    if (successCount > 0) {
      toast.success(`Successfully uploaded ${successCount} images${errorCount > 0 ? `, ${errorCount} failed` : ''}`);
      fetchImages();
      fetchCategories();
    } else {
      toast.error("Failed to upload any images");
    }
  };

  const openBulkUpload = (category: Category) => {
    setSelectedCategory(category);
    setBulkUrls("");
    setIsBulkUploadOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success("Category created successfully");
        setIsDialogOpen(false);
        setFormData({ name: "", description: "", color: "#6B7280" });
        fetchCategories();
      } else {
        throw new Error(result.error || "Failed to create category");
      }
    } catch (error) {
      console.error("Create category error:", error);
      toast.error("Failed to create category");
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      color: category.color,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    
    try {
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      toast.success("Category deleted successfully");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete category");
    }
  };

  const openCreateDialog = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "", color: "#6B7280" });
    setIsDialogOpen(true);
  };

  const deleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;
    
    try {
      const response = await fetch(`/api/admin/upload?id=${imageId}`, {
        method: "DELETE",
      });

      const result = await response.json();
      
      if (result.success) {
        setImages(prev => prev.filter(img => img.id !== imageId));
        toast.success("Image deleted successfully from R2 and local storage");
      } else {
        throw new Error(result.error || "Failed to delete image");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete image");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Number.parseFloat((bytes / (k ** i)).toFixed(2))} ${sizes[i]}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto" />
          <p className="mt-2 text-slate-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Categories</h3>
          <p className="text-sm text-slate-600">
            Click on a category to add multiple Pinterest URLs at once
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={openCreateDialog}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-slate-800">
                {editingCategory ? "Edit Category" : "Create New Category"}
              </DialogTitle>
              <DialogDescription className="text-slate-600">
                {editingCategory
                  ? "Update the category information below."
                  : "Add a new category to organize your Pinterest images."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-slate-700 font-medium">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter category name"
                  required
                  className="mt-2 border-slate-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-slate-700 font-medium">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter category description"
                  rows={3}
                  className="mt-2 border-slate-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
              <div>
                <Label htmlFor="color" className="text-slate-700 font-medium">Color</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <Input
                    id="color"
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                    className="w-16 h-10 rounded-lg border-slate-300"
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                    placeholder="#6B7280"
                    className="flex-1 border-slate-300 focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                  {editingCategory ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bulk Upload Dialog */}
      <Dialog open={isBulkUploadOpen} onOpenChange={setIsBulkUploadOpen}>
        <DialogContent className="bg-white rounded-2xl max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-slate-800 flex items-center space-x-2">
              <Link className="w-5 h-5 text-blue-500" />
              <span>Add Multiple URLs to {selectedCategory?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-slate-600">
              Paste multiple Pinterest URLs, one per line. They will be automatically categorized.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBulkUpload} className="space-y-4">
            <div>
              <Label htmlFor="urls" className="text-slate-700 font-medium">Pinterest URLs</Label>
              <Textarea
                id="urls"
                value={bulkUrls}
                onChange={(e) => setBulkUrls(e.target.value)}
                placeholder="https://i.pinimg.com/originals/...
https://i.pinimg.com/originals/...
https://i.pinimg.com/originals/..."
                rows={10}
                required
                className="mt-2 border-slate-300 focus:border-blue-500 focus:ring-blue-500 font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-1">
                One URL per line. Right-click on Pinterest images → Copy image address
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsBulkUploadOpen(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={uploading}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Link className="w-4 h-4 mr-2" />
                    Upload All URLs
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Categories Grid with Images */}
      <div className="space-y-8">
        {categories.map((category) => {
          const categoryImages = images.filter(img => img.category === category.name.toLowerCase());
          
          return (
            <div key={category.id} className="bg-white rounded-xl border border-slate-200 shadow-sm">
              {/* Category Header */}
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
                      style={{ backgroundColor: category.color }}
                    >
                      <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-lg">{category.name}</h4>
                      <p className="text-sm text-slate-500">{category.imageCount} images</p>
                      {category.description && (
                        <p className="text-sm text-slate-600 mt-1">{category.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => openBulkUpload(category)}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                    >
                      <Link className="w-4 h-4 mr-2" />
                      Add URLs
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(category)}
                      className="border-slate-300 hover:border-green-500 hover:text-green-600"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(category.id)}
                      className="border-slate-300 hover:border-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Images Grid */}
              {categoryImages.length > 0 ? (
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {categoryImages.map((image) => (
                      <div
                        key={image.id}
                        className="relative group bg-slate-50 rounded-lg overflow-hidden hover:shadow-md transition-all duration-200"
                      >
                        <img
                          src={image.url}
                          alt={image.title}
                          className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => window.open(image.url, "_blank")}
                            className="w-8 h-8 p-0 bg-white/90 hover:bg-white text-slate-700 shadow-md"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteImage(image.id)}
                            className="w-8 h-8 p-0 bg-red-500/90 hover:bg-red-500 text-white shadow-md"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="p-2">
                          <p className="text-xs text-slate-600 truncate">{image.title || "Untitled"}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(image.fileSize)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-slate-500">No images in this category yet</p>
                  <Button
                    size="sm"
                    onClick={() => openBulkUpload(category)}
                    className="mt-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                  >
                    <Link className="w-4 h-4 mr-2" />
                    Add URLs
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <FolderOpen className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-2 text-sm font-medium text-slate-900">No categories</h3>
          <p className="mt-1 text-sm text-slate-500">
            Get started by creating your first category.
          </p>
          <div className="mt-6">
            <Button 
              onClick={openCreateDialog}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </div>
        </div>
      )}
    </div>
  );
} 