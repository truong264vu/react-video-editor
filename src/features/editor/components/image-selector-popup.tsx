"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Upload, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageSelectorPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSelect: (imageUrl: string) => void;
}

interface ImageItem {
	id: string;
	url: string;
	title?: string;
	description?: string;
	category?: string;
	fileName?: string;
	originalUrl?: string;
	key?: string;
	tags?: string[];
	fileSize?: number;
	contentType?: string;
	uploadedAt?: string;
}

export function ImageSelectorPopup({ isOpen, onClose, onImageSelect }: ImageSelectorPopupProps) {
	const [selectedImages, setSelectedImages] = useState<string[]>([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [activeTab, setActiveTab] = useState("gallery");
	const [systemImages, setSystemImages] = useState<ImageItem[]>([]);
	const [userImages, setUserImages] = useState<ImageItem[]>([]);
	const [selectedCategory, setSelectedCategory] = useState("all");

	// Load system images from JSON
	useEffect(() => {
		const loadSystemImages = async () => {
			try {
				const response = await fetch('/api/images');
				const data = await response.json();
				setSystemImages(data);
			} catch (error) {
				console.error('Failed to load system images:', error);
			}
		};

		const loadUserImages = async () => {
			try {
				const response = await fetch('/api/admin/upload');
				const result = await response.json();
				if (result.success) {
					setUserImages(result.data.images || []);
				}
			} catch (error) {
				console.error('Failed to load user images:', error);
			}
		};

		if (isOpen) {
			loadSystemImages();
			loadUserImages();
		}
	}, [isOpen]);

  const handleImageClick = (imageUrl: string) => {
    if (selectedImages.includes(imageUrl)) {
      setSelectedImages(selectedImages.filter(url => url !== imageUrl));
    } else {
      setSelectedImages([...selectedImages, imageUrl]);
    }
  };

  const handleDone = () => {
    if (selectedImages.length > 0) {
      onImageSelect(selectedImages[0]); // Use first selected image
    }
    onClose();
    setSelectedImages([]);
  };

  	// Get available categories from system images
	const categories = ["all", ...new Set(systemImages.map(img => img.category).filter(Boolean))];

	// Filter images based on active tab and search
	const getFilteredImages = () => {
		let images: ImageItem[] = [];
		
		if (activeTab === "uploads") {
			images = userImages;
		} else if (activeTab === "gallery") {
			images = systemImages;
		}

		// Filter by category
		if (selectedCategory !== "all") {
			images = images.filter(img => img.category === selectedCategory);
		}

		// Filter by search query
		if (searchQuery) {
			images = images.filter(image =>
				image.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
				image.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
				image.category?.toLowerCase().includes(searchQuery.toLowerCase())
			);
		}

		return images;
	};

	const filteredImages = getFilteredImages();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Select Images</DialogTitle>
        </DialogHeader>
        
        <div className="mt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="uploads" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                My Uploads
              </TabsTrigger>
              <TabsTrigger value="gallery" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Gallery
              </TabsTrigger>
              <TabsTrigger value="ai-generated" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Generated
              </TabsTrigger>
            </TabsList>

            <TabsContent value="uploads" className="mt-4">
              {userImages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <Upload className="h-12 w-12 mb-4 opacity-50" />
                  <p>No uploaded images yet</p>
                  <p className="text-sm">Upload your own images to use them in your scenes</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search your images..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <ScrollArea className="h-[500px] xl:h-[600px] w-full rounded-md border">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-3">
                      {filteredImages.map((image) => (
                        <div
                          key={image.id}
                          className={cn(
                            "relative aspect-[9/16] cursor-pointer rounded-lg overflow-hidden group hover:ring-2 hover:ring-primary/50",
                            selectedImages.includes(image.url) 
                              ? "ring-2 ring-primary" 
                              : "ring-1 ring-border"
                          )}
                          onClick={() => handleImageClick(image.url)}
                        >
                          <img
                            src={image.url}
                            alt={image.title || "User image"}
                            className="object-cover w-full h-full"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="absolute bottom-0 left-0 right-0 p-2 text-white">
                              <p className="text-sm font-medium truncate">{image.title || image.fileName}</p>
                              <p className="text-xs text-gray-300 truncate">{image.category}</p>
                            </div>
                          </div>
                          {selectedImages.includes(image.url) && (
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center">
                                {selectedImages.indexOf(image.url) + 1}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </TabsContent>

            <TabsContent value="gallery" className="mt-4">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search images..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="flex h-9 items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 w-[180px]"
                  >
                                         {categories.map((category) => (
                       <option key={category} value={category}>
                         {category === "all" ? "All categories" : category.charAt(0).toUpperCase() + category.slice(1)}
                       </option>
                     ))}
                  </select>
                </div>

                <ScrollArea className="h-[500px] xl:h-[600px] w-full rounded-md border">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-3">
                    {filteredImages.map((image) => (
                      <div
                        key={image.id}
                        className={cn(
                          "relative aspect-[9/16] cursor-pointer rounded-lg overflow-hidden group hover:ring-2 hover:ring-primary/50",
                          selectedImages.includes(image.url) 
                            ? "ring-2 ring-primary" 
                            : "ring-1 ring-border"
                        )}
                        onClick={() => handleImageClick(image.url)}
                      >
                        <img
                          src={image.url}
                          alt={image.title || "Gallery image"}
                          className="object-cover w-full h-full"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute bottom-0 left-0 right-0 p-2 text-white">
                            <p className="text-sm font-medium truncate">{image.title || image.fileName}</p>
                            <p className="text-xs text-gray-300 truncate">{image.category}</p>
                          </div>
                        </div>
                        {selectedImages.includes(image.url) && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center">
                              {selectedImages.indexOf(image.url) + 1}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="ai-generated" className="mt-4">
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <Sparkles className="h-12 w-12 mb-4 opacity-50" />
                <p>AI Generated images coming soon</p>
                <p className="text-sm">Generate custom images using AI</p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center mt-6">
            <p className="text-sm text-muted-foreground">
              {selectedImages.length} image{selectedImages.length !== 1 ? 's' : ''} selected
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleDone}
                disabled={selectedImages.length === 0}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 