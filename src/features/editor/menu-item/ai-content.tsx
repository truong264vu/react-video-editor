import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAIContentGeneration } from "../hooks/use-ai-content-generation";
import { Loader2, Image, Zap, RefreshCw, Check } from "lucide-react";

export const AIContent = () => {
  const [prompt, setPrompt] = useState("");
  const [backgroundImage, setBackgroundImage] = useState<any>(null);
  const [relatedImages, setRelatedImages] = useState<any[]>([]);
  const [selectedBackgroundIndex, setSelectedBackgroundIndex] = useState<number>(0);
  const [progress, setProgress] = useState(0);
  const { loading, generateStoryArc, addStoryArcToTimeline, replaceImageInScene } = useAIContentGeneration();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setProgress(0);
    setBackgroundImage(null);
    setRelatedImages([]);
    setSelectedBackgroundIndex(0);
    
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
      
      // Set background image and related images
      setBackgroundImage(arc.backgroundImage);
      setRelatedImages(arc.relatedImages || []);
      setSelectedBackgroundIndex(0);
      
      await addStoryArcToTimeline(arc);
      setProgress(100);
    } catch (error) {
      console.error("Failed to generate content:", error);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleBackgroundChange = async (newImageIndex: number) => {
    if (newImageIndex >= relatedImages.length) return;
    
    setSelectedBackgroundIndex(newImageIndex);
    const newBackgroundImage = relatedImages[newImageIndex];
    setBackgroundImage(newBackgroundImage);
    
    // Update all scenes with new background
    try {
      const arc = await generateStoryArc(prompt);
      await addStoryArcToTimeline(arc);
    } catch (error) {
      console.error("Failed to update background:", error);
    }
  };

  const handleRegenerateImages = async () => {
    if (!prompt.trim()) return;
    
    setProgress(0);
    setBackgroundImage(null);
    setRelatedImages([]);
    setSelectedBackgroundIndex(0);
    
    try {
      const arc = await generateStoryArc(prompt);
      setBackgroundImage(arc.backgroundImage);
      setRelatedImages(arc.relatedImages || []);
      setSelectedBackgroundIndex(0);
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

      {/* Background Image Selection */}
      {backgroundImage && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Image className="h-5 w-5" />
                Background Image
              </CardTitle>
              <Button
                onClick={handleRegenerateImages}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                New Images
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Selected Background */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Selected Background:</h4>
              <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-purple-500">
                <img 
                  src={backgroundImage.details?.src || backgroundImage.preview} 
                  alt="Selected background"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded">
                  Active
                </div>
              </div>
            </div>

            {/* Related Images Grid */}
            {relatedImages.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Related Images (Click to select):</h4>
                <div className="grid grid-cols-3 gap-3">
                  {relatedImages.slice(0, 12).map((image: any, index: number) => (
                    <div
                      key={index}
                      className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:scale-105 ${
                        index === selectedBackgroundIndex 
                          ? 'border-purple-500 ring-2 ring-purple-200' 
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                      onClick={() => handleBackgroundChange(index)}
                    >
                      <img 
                        src={image.details?.src || image.preview} 
                        alt={`Option ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {index === selectedBackgroundIndex && (
                        <div className="absolute top-2 right-2 bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}; 