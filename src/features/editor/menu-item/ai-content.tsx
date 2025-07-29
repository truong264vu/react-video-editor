import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAIContentGeneration } from "../hooks/use-ai-content-generation";
import { Loader2, Image, Zap, RefreshCw, Check } from "lucide-react";

export const AIContent = () => {
  const [prompt, setPrompt] = useState("");
  const [generatedImages, setGeneratedImages] = useState<any[]>([]);
  const [selectedImageIndexes, setSelectedImageIndexes] = useState<number[]>([]);
  const [progress, setProgress] = useState(0);
  const { loading, generateStoryArc, addStoryArcToTimeline, replaceImageInScene } = useAIContentGeneration();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setProgress(0);
    setGeneratedImages([]);
    setSelectedImageIndexes([]);
    
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 15;
      });
    }, 200);

    try {
      const arc = await generateStoryArc(prompt);
      const images = arc.scenes
        .map((scene: any) => scene.image)
        .filter(Boolean);
      
      setGeneratedImages(images);
      setSelectedImageIndexes(Array.from({ length: arc.scenes.length }, (_, i) => i));
      await addStoryArcToTimeline(arc);
      setProgress(100);
    } catch (error) {
      console.error("Failed to generate content:", error);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleImageChange = async (sceneIndex: number, newImageIndex: number) => {
    if (newImageIndex >= generatedImages.length) return;
    
    const newSelectedIndexes = [...selectedImageIndexes];
    newSelectedIndexes[sceneIndex] = newImageIndex;
    setSelectedImageIndexes(newSelectedIndexes);
    
    const newImage = generatedImages[newImageIndex];
    await replaceImageInScene(sceneIndex, newImage);
  };

  const handleRegenerateImages = async () => {
    if (!prompt.trim()) return;
    
    setProgress(0);
    setGeneratedImages([]);
    setSelectedImageIndexes([]);
    
    try {
      const response = await fetch(`/api/pexels?query=${encodeURIComponent(prompt)}&per_page=15`);
      const data = await response.json();
      const images = data.photos || [];
      
      setGeneratedImages(images);
      setSelectedImageIndexes(Array.from({ length: Math.min(5, images.length) }, (_, i) => i));
    } catch (error) {
      console.error("Failed to regenerate images:", error);
    }
  };

  return (
    <div className="flex flex-1 flex-col p-4 space-y-4">
      {/* Prompt Input */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <Textarea
              placeholder="Describe what you want to create..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              className="resize-none"
            />

            <Button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate
                </>
              )}
            </Button>

            {loading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Creating slides...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Image Customization */}
      {generatedImages.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Images
              </CardTitle>
              <Button
                onClick={handleRegenerateImages}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                New
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {generatedImages.slice(0, 15).map((image, index) => {
                const isSelected = selectedImageIndexes.includes(index);
                const sceneIndex = selectedImageIndexes.indexOf(index);
                
                return (
                  <div
                    key={index}
                    className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:scale-105 ${
                      isSelected 
                        ? 'border-purple-500 ring-2 ring-purple-200' 
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                    onClick={() => {
                      if (sceneIndex !== -1) {
                        handleImageChange(sceneIndex, index);
                      }
                    }}
                  >
                    <img 
                      src={image.src?.medium || image.src?.small} 
                      alt={`Option ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                    {sceneIndex !== -1 && (
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {sceneIndex + 1}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}; 