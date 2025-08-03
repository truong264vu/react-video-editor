"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Upload, X, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface UploadedImage {
  id: string;
  fileName: string;
  url: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  fileSize: number;
  contentType: string;
  uploadedAt: string;
}

export function ImageUpload() {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [categories, setCategories] = useState([
    { id: "1", name: "Lifestyle" },
    { id: "2", name: "Fashion" },
    { id: "3", name: "Food" },
    { id: "4", name: "Travel" },
    { id: "5", name: "Beauty" },
  ]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      const progress = ((i + 1) / acceptedFiles.length) * 100;
      setUploadProgress(progress);

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "lifestyle"); // Default category
        formData.append("title", file.name);
        formData.append("description", "");
        formData.append("tags", "");

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const result = await response.json();
        
        if (result.success) {
          setUploadedImages(prev => [...prev, result.data]);
          toast.success(`Uploaded ${file.name} successfully`);
        } else {
          throw new Error(result.error || "Upload failed");
        }
      } catch (error) {
        console.error("Upload error:", error);
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    setUploadProgress(0);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: true
  });

  const removeImage = (id: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive
            ? "Drop the files here..."
            : "Drag & drop images here, or click to select files"}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Supports: JPG, PNG, GIF, WebP (max 10MB each)
        </p>
      </div>

      {/* Upload Progress */}
      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading...</span>
            <span>{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full" />
        </div>
      )}

      {/* Uploaded Images */}
      {uploadedImages.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Uploaded Images</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {uploadedImages.map((image) => (
              <div
                key={image.id}
                className="border rounded-lg p-4 space-y-3"
              >
                <div className="relative">
                  <img
                    src={image.url}
                    alt={image.title}
                    className="w-full h-32 object-cover rounded"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute top-2 right-2"
                    onClick={() => removeImage(image.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <div>
                    <Label className="text-xs font-medium text-gray-500">Title</Label>
                    <Input
                      value={image.title}
                      onChange={(e) => {
                        setUploadedImages(prev =>
                          prev.map(img =>
                            img.id === image.id
                              ? { ...img, title: e.target.value }
                              : img
                          )
                        );
                      }}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-gray-500">Category</Label>
                    <Select
                      value={image.category}
                      onValueChange={(value) => {
                        setUploadedImages(prev =>
                          prev.map(img =>
                            img.id === image.id
                              ? { ...img, category: value }
                              : img
                          )
                        );
                      }}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.name.toLowerCase()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-gray-500">Description</Label>
                    <Textarea
                      value={image.description}
                      onChange={(e) => {
                        setUploadedImages(prev =>
                          prev.map(img =>
                            img.id === image.id
                              ? { ...img, description: e.target.value }
                              : img
                          )
                        );
                      }}
                      className="text-sm"
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-gray-500">Tags</Label>
                    <Input
                      value={image.tags.join(", ")}
                      onChange={(e) => {
                        const tags = e.target.value.split(",").map(tag => tag.trim());
                        setUploadedImages(prev =>
                          prev.map(img =>
                            img.id === image.id
                              ? { ...img, tags }
                              : img
                          )
                        );
                      }}
                      placeholder="tag1, tag2, tag3"
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 