import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles, Image, Type, Hash, Search, Plus, Edit3, Check, Play, Layers } from "lucide-react";
import { useAIContentGeneration } from "../hooks/use-ai-content-generation";
import { usePexelsImages } from "@/hooks/use-pexels-images";
import { cn } from "@/lib/utils";

interface AIContentForm {
  topic: string;
  style: string;
}

interface GeneratedContent {
  caption: string;
  hashtags: string[];
  images: any[];
  selectedImages: any[];
}

interface StoryArc {
  scenes: Array<{
    id: string;
    caption: string;
    image: any;
    startTime: number;
    duration: number;
  }>;
  hashtags: string[];
}

export const AIContent = () => {
  const [form, setForm] = useState<AIContentForm>({
    topic: "",
    style: "trending"
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [storyArc, setStoryArc] = useState<StoryArc | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedCaption, setEditedCaption] = useState("");
  const [editedHashtags, setEditedHashtags] = useState<string[]>([]);

  const { generateContent, generateStoryArc, addStoryArcToTimeline, addImageToScene, addTextToScene } = useAIContentGeneration();
  const { images: pexelsImages, loading: imagesLoading, searchImages } = usePexelsImages();

  const handleFormChange = (field: keyof AIContentForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerateContent = async () => {
    if (!form.topic.trim()) return;

    setIsGenerating(true);
    try {
      // Generate single content
      const content = await generateContent(form.topic, form.style);

      setGeneratedContent(content);
      setStoryArc(null);
      setEditedCaption(content.caption);
      setEditedHashtags(content.hashtags);
      setEditMode(true);
    } catch (error) {
      console.error("Failed to generate content:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateStoryArc = async () => {
    if (!form.topic.trim()) return;

    setIsGenerating(true);
    try {
      // Generate 5-scene story arc
      const arc = await generateStoryArc(form.topic, form.style);

      setStoryArc(arc);
      setGeneratedContent(null);
      setEditMode(true);
    } catch (error) {
      console.error("Failed to generate story arc:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddToScene = async () => {
    if (!generatedContent) return;

    try {
      // Add selected images
      for (const image of generatedContent.selectedImages) {
        await addImageToScene(image);
      }

      // Add edited caption
      if (editedCaption.trim()) {
        await addTextToScene(editedCaption);
      }

      // Add edited hashtags
      if (editedHashtags.length > 0) {
        await addTextToScene(editedHashtags.join(' '));
      }
    } catch (error) {
      console.error("Failed to add to scene:", error);
    }
  };

  const handleAddStoryArcToTimeline = async () => {
    if (!storyArc) return;

    try {
      await addStoryArcToTimeline(storyArc);
    } catch (error) {
      console.error("Failed to add story arc to timeline:", error);
    }
  };

  const toggleImageSelection = (image: any) => {
    if (!generatedContent) return;

    setGeneratedContent(prev => {
      if (!prev) return prev;
      
      const isSelected = prev.selectedImages.some(img => img.id === image.id);
      const newSelectedImages = isSelected 
        ? prev.selectedImages.filter(img => img.id !== image.id)
        : [...prev.selectedImages, image];

      return {
        ...prev,
        selectedImages: newSelectedImages
      };
    });
  };

  const handleHashtagToggle = (hashtag: string) => {
    const isSelected = editedHashtags.includes(hashtag);
    if (isSelected) {
      setEditedHashtags(prev => prev.filter(tag => tag !== hashtag));
    } else {
      setEditedHashtags(prev => [...prev, hashtag]);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="text-text-primary flex h-12 flex-none items-center px-4 text-sm font-medium">
        <Sparkles className="mr-2 h-4 w-4" />
        AI Content Generator
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-4 pb-4">
          {/* Simple Prompt Form */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Generate Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Topic Input */}
              <div>
                <label className="text-xs font-medium mb-2 block">What's your content about?</label>
                <Textarea
                  placeholder="Describe your content (e.g., 'How to make perfect coffee', 'Morning routine tips')"
                  value={form.topic}
                  onChange={(e) => handleFormChange("topic", e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              {/* Style Selection */}
              <div>
                <label className="text-xs font-medium mb-2 block">Content Style</label>
                <Select value={form.style} onValueChange={(value) => handleFormChange("style", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trending">🔥 Trending & Viral</SelectItem>
                    <SelectItem value="educational">📚 Educational</SelectItem>
                    <SelectItem value="entertainment">🎭 Entertainment</SelectItem>
                    <SelectItem value="lifestyle">💫 Lifestyle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Generate Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={handleGenerateContent}
                  disabled={!form.topic.trim() || isGenerating}
                  variant="outline"
                  size="lg"
                >
                  {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Image className="mr-2 h-4 w-4" />
                  )}
                  Single Content
                </Button>

                <Button
                  onClick={handleGenerateStoryArc}
                  disabled={!form.topic.trim() || isGenerating}
                  size="lg"
                >
                  {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Layers className="mr-2 h-4 w-4" />
                  )}
                  5-Scene Story
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Generated Content Tabs */}
          {(generatedContent || storyArc) && (
            <Tabs value={editMode ? "edit" : "preview"} onValueChange={(value) => setEditMode(value === "edit")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="edit">Edit & Add</TabsTrigger>
              </TabsList>

              <TabsContent value="preview" className="space-y-4">
                {generatedContent && (
                  <>
                    {/* Single Content Preview */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center justify-between">
                          <span>Generated Caption</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditMode(true)}
                          >
                            <Edit3 className="mr-1 h-3 w-3" />
                            Edit
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="p-3 bg-muted rounded-md text-sm">
                          {generatedContent.caption}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Generated Hashtags</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1">
                          {generatedContent.hashtags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Suggested Images ({generatedContent.selectedImages.length} selected)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-2">
                          {generatedContent.images.map((image) => {
                            const isSelected = generatedContent.selectedImages.some(img => img.id === image.id);
                            return (
                              <div
                                key={image.id}
                                className={cn(
                                  "relative aspect-video rounded-md overflow-hidden cursor-pointer border-2",
                                  isSelected ? "border-primary ring-2 ring-primary/20" : "border-transparent"
                                )}
                              >
                                <img
                                  src={image.preview}
                                  alt={image.details?.alt || "Generated image"}
                                  className="w-full h-full object-cover"
                                />
                                {isSelected && (
                                  <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}

                {storyArc && (
                  <>
                    {/* Story Arc Preview */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">5-Scene Story Arc</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {storyArc.scenes.map((scene, index) => (
                            <div key={scene.id} className="flex items-start gap-3 p-3 bg-muted rounded-md">
                              <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="text-sm font-medium mb-1">
                                  {index === 0 && "Hook/Intro"}
                                  {index === 1 && "Problem/Setup"}
                                  {index === 2 && "Solution/Process"}
                                  {index === 3 && "Result/Benefit"}
                                  {index === 4 && "Call-to-Action"}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {scene.caption}
                                </div>
                                {scene.image && (
                                  <img
                                    src={scene.image.preview}
                                    alt="Scene image"
                                    className="w-16 h-16 object-cover rounded mt-2"
                                  />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Generated Hashtags</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1">
                          {storyArc.hashtags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>

              <TabsContent value="edit" className="space-y-4">
                {generatedContent && (
                  <>
                    {/* Edit Single Content */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Edit Caption</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Textarea
                          value={editedCaption}
                          onChange={(e) => setEditedCaption(e.target.value)}
                          className="min-h-[100px]"
                          placeholder="Edit your caption..."
                        />
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Select Hashtags</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2">
                          {generatedContent.hashtags.map((tag, index) => {
                            const isSelected = editedHashtags.includes(tag);
                            return (
                              <Badge
                                key={index}
                                variant={isSelected ? "default" : "outline"}
                                className={cn(
                                  "cursor-pointer text-xs",
                                  isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                                )}
                                onClick={() => handleHashtagToggle(tag)}
                              >
                                {tag}
                              </Badge>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Select Images</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-2">
                          {generatedContent.images.map((image) => {
                            const isSelected = generatedContent.selectedImages.some(img => img.id === image.id);
                            return (
                              <div
                                key={image.id}
                                className={cn(
                                  "relative aspect-video rounded-md overflow-hidden cursor-pointer border-2 transition-all",
                                  isSelected ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-muted-foreground/20"
                                )}
                                onClick={() => toggleImageSelection(image)}
                              >
                                <img
                                  src={image.preview}
                                  alt={image.details?.alt || "Generated image"}
                                  className="w-full h-full object-cover"
                                />
                                {isSelected && (
                                  <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    <Button
                      onClick={handleAddToScene}
                      className="w-full"
                      size="lg"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add {generatedContent.selectedImages.length} Images + Text to Scene
                    </Button>
                  </>
                )}

                {storyArc && (
                  <>
                    {/* Story Arc Actions */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Story Arc Ready</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="text-sm text-muted-foreground">
                            Your 5-scene story arc is ready! Each scene includes:
                          </div>
                          <ul className="text-sm space-y-1">
                            <li>• Hook/Intro scene (0-3s)</li>
                            <li>• Problem/Setup scene (3-6s)</li>
                            <li>• Solution/Process scene (6-9s)</li>
                            <li>• Result/Benefit scene (9-12s)</li>
                            <li>• Call-to-Action scene (12-15s)</li>
                          </ul>
                        </div>
                      </CardContent>
                    </Card>

                    <Button
                      onClick={handleAddStoryArcToTimeline}
                      className="w-full"
                      size="lg"
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Add Complete 5-Scene Story to Timeline
                    </Button>
                  </>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}; 