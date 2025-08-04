"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Wand2, Loader2, AlertCircle, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { CategoryModal } from "./category-modal";
import { PromptInput } from "./prompt-input";
import { 
  SlideContent, 
  Category, 
  AISlideGeneratorState,
  GenerateSlidesRequest 
} from "./types";
import { ADD_TEXT, ADD_ITEMS } from "@designcombo/state";
import { dispatch } from "@designcombo/events";
import { TEXT_ADD_PAYLOAD } from "../constants/payload";
import { nanoid } from "nanoid";
import useStore from "../store/use-store";

// Import images data directly from data folder
const imagesData = [
  // Unsplash images to avoid CORS issues - High quality fitness images
  {
    "id": "gym-1",
    "url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "gym",
    "title": "Gym workout",
    "description": "Fitness motivation"
  },
  {
    "id": "gym-2",
    "url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "gym",
    "title": "Fitness training",
    "description": "Strength training"
  },
  {
    "id": "gym-3",
    "url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "gym",
    "title": "Workout motivation",
    "description": "Healthy lifestyle"
  },
  {
    "id": "gym-4",
    "url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "gym",
    "title": "Fitness goals",
    "description": "Personal training"
  },
  {
    "id": "gym-5",
    "url": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "gym",
    "title": "Gym motivation",
    "description": "Fitness inspiration"
  },
  // Fashion images
  {
    "id": "fashion-1",
    "url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "fashion",
    "title": "Fashion style",
    "description": "Trendy outfit"
  },
  {
    "id": "fashion-2",
    "url": "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "fashion",
    "title": "Street style",
    "description": "Urban fashion"
  },
  // Lifestyle images
  {
    "id": "lifestyle-1",
    "url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "lifestyle",
    "title": "Lifestyle",
    "description": "Daily life"
  },
  {
    "id": "lifestyle-2",
    "url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1080&h=1920&fit=crop&crop=center&q=80",
    "category": "lifestyle",
    "title": "Wellness",
    "description": "Healthy living"
  }
];

export function AISlideGenerator() {
  const { currentSceneId, addScene, saveCurrentSceneState } = useStore();
  
  const [state, setState] = useState<AISlideGeneratorState>({
    selectedCategory: null,
    prompt: "",
    numberOfSlides: 5,
    isGenerating: false,
    error: null
  });

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const handleCategorySelect = (category: Category) => {
    setState(prev => ({ ...prev, selectedCategory: category }));
  };

  const handlePromptChange = (prompt: string) => {
    setState(prev => ({ ...prev, prompt }));
  };

  const handleSlidesChange = (number: number) => {
    setState(prev => ({ ...prev, numberOfSlides: number }));
  };

  const handleOpenCategoryModal = () => {
    setIsCategoryModalOpen(true);
  };

  const handleCloseCategoryModal = () => {
    setIsCategoryModalOpen(false);
  };

  // Simplified: Direct scene creation without preview
  const generateAndCreateScenes = async () => {
    if (!state.selectedCategory || !state.prompt.trim()) {
      toast.error("Please select a category and enter a prompt");
      return;
    }

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      // 1. Generate slides with AI
      const request: GenerateSlidesRequest = {
        category: state.selectedCategory.slug,
        prompt: state.prompt,
        numberOfSlides: state.numberOfSlides
      };

      const response = await fetch("/api/ai/generate-slides", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate slides");
      }

      const result = await response.json();
      const slides = result.slides;

      // 2. Get images from local data for the selected category
      const categoryImages = imagesData.filter(img => img.category === state.selectedCategory?.slug);
      
      // 3. Create scenes directly
      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        
        // Add new scene if not the first slide
        if (i > 0) {
          addScene();
          // Wait longer for scene to be created and switch
          await new Promise(resolve => setTimeout(resolve, 800));
        }

        // Get random image for this slide
        const randomImage = categoryImages.length > 0 
          ? categoryImages[Math.floor(Math.random() * categoryImages.length)]
          : imagesData[Math.floor(Math.random() * imagesData.length)];

        // Clear any existing background images first
        try {
          // Wait a bit for scene to be ready
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.warn('Scene preparation error:', error);
        }

        // Add background image using same logic as manual upload
        const imagePayload = {
          id: nanoid(),
          type: "image" as const,
          display: {
            from: 0,
            to: 5000,
          },
          details: {
            src: randomImage.url,
          },
          metadata: {
            isBackground: true,
            category: state.selectedCategory?.slug,
          },
        };

        try {
          dispatch(ADD_ITEMS, {
            payload: {
              trackItems: [imagePayload],
            },
          });

          // Wait for image to be added
          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (imageError) {
          console.warn('Failed to add image, continuing with text only:', imageError);
          // Continue without image if there's an error
        }

        // Add title text using same logic as manual text
        try {
          const titlePayload = {
            ...TEXT_ADD_PAYLOAD,
            id: nanoid(),
            details: {
              ...TEXT_ADD_PAYLOAD.details,
              text: slide.title,
              fontSize: 72,
              color: "#ffffff",
              textAlign: "center" as const,
            }
          };

          dispatch(ADD_TEXT, {
            payload: titlePayload,
            options: {},
          });

          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (titleError) {
          console.warn('Failed to add title text:', titleError);
        }

        // Add subtitle if exists using same logic as manual text
        if (slide.subtitle) {
          try {
            const subtitlePayload = {
              ...TEXT_ADD_PAYLOAD,
              id: nanoid(),
              details: {
                ...TEXT_ADD_PAYLOAD.details,
                text: slide.subtitle,
                fontSize: 36,
                color: "#e5e5e5",
                textAlign: "center" as const,
              }
            };

            dispatch(ADD_TEXT, {
              payload: subtitlePayload,
              options: {},
            });

            await new Promise(resolve => setTimeout(resolve, 200));
          } catch (subtitleError) {
            console.warn('Failed to add subtitle text:', subtitleError);
          }
        }

                // Add content text using same logic as manual text
        try {
          const contentPayload = {
            ...TEXT_ADD_PAYLOAD,
            id: nanoid(),
            details: {
              ...TEXT_ADD_PAYLOAD.details,
              text: slide.content,
              fontSize: 48,
              color: "#ffffff",
              textAlign: "center" as const,
              wordWrap: "break-word" as const,
            }
          };

          dispatch(ADD_TEXT, {
            payload: contentPayload,
            options: {},
          });

          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (contentError) {
          console.warn('Failed to add content text:', contentError);
        }

        // Save scene state
        try {
          saveCurrentSceneState();
        } catch (saveError) {
          console.warn('Failed to save scene state:', saveError);
        }
        
        // Wait before moving to next scene
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // Final success message with details
      const imageCount = categoryImages.length > 0 ? categoryImages.length : imagesData.length;
      toast.success(
        `✅ Created ${slides.length} scenes! 
        📸 Using ${imageCount} images from ${state.selectedCategory?.name}`
      );
      setState(prev => ({ ...prev, isGenerating: false }));

    } catch (error) {
      console.error("Generate and create scenes error:", error);
      setState(prev => ({ 
        ...prev, 
        isGenerating: false,
        error: error instanceof Error ? error.message : "Failed to create scenes"
      }));
      toast.error("Failed to create scenes. Please try again.");
    }
  };



  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 flex-none items-center px-4 text-sm font-medium border-b">
        <Sparkles className="h-4 w-4 mr-2 text-blue-500" />
        AI Slide Generator
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {/* Category Selection */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-800">Category</div>
            <Button
              variant="outline"
              className="w-full justify-between"
              onClick={handleOpenCategoryModal}
            >
              {state.selectedCategory ? (
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: state.selectedCategory.color }}
                  />
                  <span>{state.selectedCategory.name}</span>
                </div>
              ) : (
                <span className="text-gray-600">Select a category</span>
              )}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          <Separator />

          {/* Prompt Input */}
          <PromptInput
            prompt={state.prompt}
            numberOfSlides={state.numberOfSlides}
            onPromptChange={handlePromptChange}
            onSlidesChange={handleSlidesChange}
          />

          <Separator />

          {/* Generate & Create Button */}
          <div className="space-y-2">
            <Button
              onClick={generateAndCreateScenes}
              disabled={!state.selectedCategory || !state.prompt.trim() || state.isGenerating}
              className="w-full"
              size="lg"
            >
              {state.isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Scenes...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate & Create Scenes
                </>
              )}
            </Button>

            {state.error && (
              <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-700">{state.error}</span>
              </div>
            )}

            {/* Info */}
            <div className="text-xs text-gray-600 text-center space-y-1">
              <div>
                📸 Images from {state.selectedCategory?.name || 'selected category'} • 
                🎬 {state.numberOfSlides} scenes
              </div>
              <div className="text-[10px] opacity-75">
                ✨ AI-powered content • 🎨 Consistent with manual uploads • 📱 Social media optimized • 🔧 CORS-free images • 🖼️ High-quality backgrounds
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Category Modal */}
      <CategoryModal
        selectedCategory={state.selectedCategory}
        onCategorySelect={handleCategorySelect}
        isOpen={isCategoryModalOpen}
        onClose={handleCloseCategoryModal}
      />
    </div>
  );
} 