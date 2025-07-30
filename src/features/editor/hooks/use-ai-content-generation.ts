import { useState, useCallback } from "react";
import { dispatch } from "@designcombo/events";
import { ADD_ITEMS, ADD_TEXT } from "@designcombo/state";
import { generateId } from "@designcombo/timeline";
import { TEXT_ADD_PAYLOAD } from "../constants/payload";
import { nanoid } from "nanoid";
import useStore from "../store/use-store";

interface GeneratedText {
  text: string;
}

interface GeneratedHashtags {
  hashtags: string[];
}

interface GeneratedContent {
  caption: string;
  hashtags: string[];
  images: any[];
  selectedImages: any[];
}

interface Scene {
  id: string;
  caption: string;
  image: any;
  startTime: number;
  duration: number;
}

interface StoryArc {
  scenes: Scene[];
  hashtags: string[];
  backgroundImage?: any;
  relatedImages?: any[];
}

// Helper function to calculate responsive font size
const calculateFontSize = (text: string, type: 'headline' | 'body' | 'hashtag' = 'body'): number => {
  const length = text.length;
  
  if (type === 'headline') {
    if (length <= 30) return 80;      // Short headline - large
    if (length <= 60) return 60;      // Medium headline - medium
    return 50;                        // Long headline - small
  }
  
  if (type === 'body') {
    if (length <= 50) return 50;      // Short text - medium
    if (length <= 100) return 40;     // Medium text - smaller
    if (length <= 150) return 35;     // Long text - small
    return 30;                        // Very long text - tiny
  }
  
  if (type === 'hashtag') {
    return Math.min(30, Math.max(25, 150 / length)); // Responsive hashtag size
  }
  
  return 40; // Default
};

// Helper function to calculate responsive width
const calculateWidth = (text: string): number => {
  const length = text.length;
  
  if (length <= 50) return 800;      // Short text - wide
  if (length <= 100) return 900;     // Medium text - wider
  if (length <= 150) return 950;     // Long text - very wide
  return 1000;                       // Very long text - full width
};

// Helper function to calculate text height
const calculateTextHeight = (text: string, fontSize: number): number => {
  const lines = Math.ceil(text.length / 30); // Approximate lines
  return lines * fontSize * 1.2; // 1.2 line height
};

// Helper function to get optimal text position
const getOptimalTextPosition = (text: string, fontSize: number, sceneIndex: number): number => {
  const textHeight = calculateTextHeight(text, fontSize);
  const availableSpace = 1920 - textHeight;
  
  // Base position based on scene type
  let basePosition = 800; // Default middle
  if (sceneIndex === 0) basePosition = 600; // Hook - higher
  if (sceneIndex === 4) basePosition = 1000; // CTA - lower
  
  // Ensure text doesn't go off screen
  const maxTop = 1920 - textHeight - 100; // 100px margin from bottom
  const minTop = 100; // 100px margin from top
  
  return Math.max(minTop, Math.min(maxTop, basePosition));
};

export const useAIContentGeneration = () => {
  const [loading, setLoading] = useState(false);
  const { currentSceneId, addScene, switchScene, saveCurrentSceneState, getCurrentSceneState } = useStore();

  // Generate text using AI
  const generateText = useCallback(async (topic: string, style: string): Promise<GeneratedText> => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Create a viral TikTok caption for: ${topic} in ${style} style. Make it engaging and trendy.`,
          type: 'text'
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate text");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Text generation error:", error);
      // Fallback text
      return {
        text: `🔥 ${topic} - This will blow your mind! 💯 #viral #trending #fyp`
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate hashtags using AI
  const generateHashtags = useCallback(async (topic: string, style: string): Promise<GeneratedHashtags> => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Generate TikTok hashtags for: ${topic} in ${style} style. Include trending and niche hashtags.`,
          type: 'text'
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate hashtags");
      }

      const data = await response.json();
      return {
        hashtags: data.hashtags || ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"]
      };
    } catch (error) {
      console.error("Hashtag generation error:", error);
      // Fallback hashtags
      return {
        hashtags: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"]
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate story arc with intelligent content generation
  const generateStoryArc = useCallback(async (topic: string): Promise<StoryArc> => {
    setLoading(true);
    try {
      console.log("🎬 Generating intelligent content for:", topic);
      
      // Use the new smart content generation API
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: topic
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate content");
      }

      const data = await response.json();
      console.log("✅ Generated", data.totalScenes, "scenes for", data.industry, "industry");
      console.log("🖼️ Selected background:", data.backgroundImage ? "Found" : "Not found");
      console.log("📸 Related images:", data.relatedImages?.length || 0);
      
      // Transform the response to match our StoryArc interface
      const scenes: Scene[] = data.scenes.map((scene: any, index: number) => ({
        id: scene.id,
        caption: scene.text,
        image: scene.image, // Same background for all scenes
        startTime: index * 3000,
        duration: 3000
      }));
      
      return {
        scenes,
        hashtags: data.hashtags || ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"],
        backgroundImage: data.backgroundImage,
        relatedImages: data.relatedImages || []
      };
    } catch (error) {
      console.error("Story arc generation error:", error);
      // Fallback story arc
      const fallbackScenes: Scene[] = Array.from({ length: 3 }, (_, index) => ({
        id: nanoid(),
        caption: `Scene ${index + 1}: ${topic} - This is amazing! 💯`,
        image: null,
        startTime: index * 3000,
        duration: 3000
      }));

      return {
        scenes: fallbackScenes,
        hashtags: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"],
        backgroundImage: null,
        relatedImages: []
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate complete content (text + hashtags + images)
  const generateContent = useCallback(async (topic: string, style: string): Promise<GeneratedContent> => {
    setLoading(true);
    try {
      // Generate text and hashtags in parallel
      const [caption, hashtags] = await Promise.all([
        generateText(topic, style),
        generateHashtags(topic, style)
      ]);

      // Search for images based on topic
      const imageResponse = await fetch(`/api/pexels?query=${encodeURIComponent(topic)}&per_page=6`);
      const imageData = await imageResponse.json();
      const images = imageData.photos || [];

      return {
        caption: caption.text,
        hashtags: hashtags.hashtags,
        images: images,
        selectedImages: images.slice(0, 3) // Auto-select first 3 images
      };
    } catch (error) {
      console.error("Content generation error:", error);
      // Fallback content
      return {
        caption: `🔥 ${topic} - This will blow your mind! 💯`,
        hashtags: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"],
        images: [],
        selectedImages: []
      };
    } finally {
      setLoading(false);
    }
  }, [generateText, generateHashtags]);

  // Add image to scene
  const addImageToScene = useCallback(async (image: any) => {
    try {
      const imagePayload = {
        id: generateId(),
        type: "image" as const,
        display: {
          from: 0,
          to: 5000,
        },
        details: {
          src: image.details?.src || image.preview,
          width: 1080, // Full scene width
          height: 1920, // Full scene height
          left: 0, // Start from left edge
          top: 0, // Start from top edge
          objectFit: "cover", // Ensure image covers entire area
          objectPosition: "center", // Center the image content
          scaleX: 1, // No horizontal scaling
          scaleY: 1, // No vertical scaling
          rotation: 0, // No rotation
          borderRadius: 0, // No border radius for full coverage
          zIndex: 10, // Higher z-index to be above background overlay
          // Additional CSS properties for full coverage
          transform: "none",
          transformOrigin: "center center",
          opacity: 100, // Full opacity
          brightness: 100, // Normal brightness
          blur: 0, // No blur
          // Crop to ensure full coverage
          crop: {
            x: 0,
            y: 0,
            width: 1080,
            height: 1920,
          },
        },
        metadata: {
          ...image.metadata,
          alt: image.details?.alt || "Generated image"
        }
      };

      dispatch(ADD_ITEMS, {
        payload: {
          trackItems: [imagePayload]
        }
      });
    } catch (error) {
      console.error("Failed to add image to scene:", error);
    }
  }, []);

  // Add text to scene with responsive sizing and overlay positioning
  const addTextToScene = useCallback(async (text: string) => {
    try {
      const fontSize = calculateFontSize(text);
      const width = calculateWidth(text);
      
      dispatch(ADD_TEXT, {
        payload: { 
          ...TEXT_ADD_PAYLOAD, 
          id: nanoid(), 
          details: { 
            ...TEXT_ADD_PAYLOAD.details, 
            text,
            fontSize,
            width,
            left: (1080 - width) / 2, // Center horizontally
            top: 800, // Position in lower area for better overlay
            color: "#ffffff", // White text for better contrast
            textShadow: {
              color: "#000000",
              x: 2,
              y: 2,
              blur: 4,
            },
          } 
        },
        options: {},
      });
    } catch (error) {
      console.error("Failed to add text to scene:", error);
    }
  }, []);

  // Add complete story arc to timeline - CREATE 5 SEPARATE SCENES
  const addStoryArcToTimeline = useCallback(async (storyArc: StoryArc) => {
    try {
      console.log("🎬 Starting 5-scene story arc creation:", storyArc);
      
      // Clear current scene content first
      const currentSceneState = getCurrentSceneState();
      if (currentSceneState?.trackItemsMap) {
        const itemIds = Object.keys(currentSceneState.trackItemsMap);
        if (itemIds.length > 0) {
          console.log("🗑️ Clearing", itemIds.length, "items from current scene");
          // Clear by setting empty state
          dispatch(ADD_ITEMS, {
            payload: {
              trackItems: []
            }
          });
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // Save current scene state after clearing
      saveCurrentSceneState();
      
      // Get initial scene ID
      let currentSceneIdForLoop = currentSceneId;
      
      // Create 5 scenes and add content to each
      for (let i = 0; i < storyArc.scenes.length; i++) {
        const scene = storyArc.scenes[i];
        
        console.log(`📝 Processing scene ${i + 1}/5:`, scene.caption);
        
        // Add new scene (except for first one, we're already on it)
        if (i > 0) {
          console.log(`➕ Creating new scene ${i + 1}`);
          addScene();
          
          // Wait for scene creation to complete and get new scene ID
          await new Promise(resolve => setTimeout(resolve, 200));
          
          // Get the updated scene states to find the new scene ID
          const { sceneStates } = useStore.getState();
          const sceneIds = Object.keys(sceneStates);
          currentSceneIdForLoop = sceneIds[sceneIds.length - 1]; // Get the latest scene
          
          console.log(`✅ New scene created with ID: ${currentSceneIdForLoop}`);
          
          // Switch to the new scene
          switchScene(currentSceneIdForLoop);
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Add image to current scene
        if (scene.image) {
          console.log(`🖼️ Adding image to scene ${i + 1}`);
          console.log(`📐 Image details:`, {
            src: scene.image.details?.src || scene.image.preview,
            width: 1080,
            height: 1920,
            left: 0,
            top: 0,
            objectFit: "cover",
            objectPosition: "center"
          });
          
          const imagePayload = {
            id: generateId(),
            type: "image" as const,
            display: {
              from: 0,
              to: 3000, // 3 seconds per scene
            },
            details: {
              src: scene.image.details?.src || scene.image.preview,
              // Remove all complex positioning - let the system handle it like upload/images
            },
            metadata: {
              ...scene.image.metadata,
              alt: scene.image.details?.alt || "Story image"
            }
          };

          dispatch(ADD_ITEMS, {
            payload: {
              trackItems: [imagePayload]
            }
          });
          
          console.log(`✅ Image added to scene ${i + 1}`);
          
          // Wait for image to be added
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Add caption to current scene with responsive sizing and overlay positioning
        console.log(`📝 Adding caption to scene ${i + 1}:`, scene.caption);
        const fontSize = calculateFontSize(scene.caption, 'body');
        const width = calculateWidth(scene.caption);
        const textTop = getOptimalTextPosition(scene.caption, fontSize, i);
        
        const textPayload = {
          ...TEXT_ADD_PAYLOAD,
          id: nanoid(),
          display: {
            from: 0,
            to: 3000, // 3 seconds per scene
          },
          details: {
            ...TEXT_ADD_PAYLOAD.details,
            text: scene.caption,
            // Let the system handle positioning like standard text addition
          }
        };

        dispatch(ADD_TEXT, {
          payload: textPayload,
          options: {},
        });
        
        // Wait for text to be added
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Save scene state after adding content
        saveCurrentSceneState();
        
        console.log(`✅ Completed scene ${i + 1}/5`);
      }

      // Add hashtags to the last scene
      if (storyArc.hashtags.length > 0) {
        console.log(`🏷️ Adding hashtags to final scene:`, storyArc.hashtags);
        const hashtagText = storyArc.hashtags.join(' ');
        const hashtagFontSize = calculateFontSize(hashtagText, 'hashtag');
        const hashtagWidth = calculateWidth(hashtagText);
        const hashtagTop = 1600; // Fixed position at bottom
        
        const hashtagPayload = {
          ...TEXT_ADD_PAYLOAD,
          id: nanoid(),
          display: {
            from: 2000, // Last 1 second of last scene
            to: 3000,
          },
          details: {
            ...TEXT_ADD_PAYLOAD.details,
            text: hashtagText,
            fontSize: hashtagFontSize,
            width: hashtagWidth,
            left: (1080 - hashtagWidth) / 2, // Center horizontally
            top: hashtagTop,
            color: "#ffffff", // White text
            textShadow: {
              color: "#000000",
              x: 1,
              y: 1,
              blur: 2,
            },
            textAlign: "center",
            fontWeight: "500", // Medium weight for hashtags
            opacity: 0.9, // Slightly transparent
          }
        };

        dispatch(ADD_TEXT, {
          payload: hashtagPayload,
          options: {},
        });
        
        saveCurrentSceneState();
      }
      
      console.log("🎉 Successfully created 5-scene story arc!");
      
      // Switch back to first scene for user
      const { sceneStates } = useStore.getState();
      const sceneIds = Object.keys(sceneStates);
      if (sceneIds.length > 0) {
        switchScene(sceneIds[0]);
      }
      
    } catch (error) {
      console.error("❌ Failed to add story arc to timeline:", error);
    }
  }, [addScene, saveCurrentSceneState, switchScene, currentSceneId]);

  // Replace image in specific scene
  const replaceImageInScene = useCallback(async (sceneIndex: number, newImage: any) => {
    try {
      // Get current scene ID
      const { sceneStates } = useStore.getState();
      const sceneIds = Object.keys(sceneStates);
      
      if (sceneIndex >= sceneIds.length) {
        console.error(`Scene ${sceneIndex} does not exist`);
        return;
      }
      
      const targetSceneId = sceneIds[sceneIndex];
      
      // Switch to target scene
      switchScene(targetSceneId);
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Find image item in current scene
      const currentSceneState = getCurrentSceneState();
      const imageItems = Object.values(currentSceneState?.trackItemsMap || {})
        .filter((item: any) => item.type === "image");
      
      if (imageItems.length > 0) {
        // Update the first image with new source
        const imageToUpdate = imageItems[0];
        
        // Update image source using dispatch
        dispatch(ADD_ITEMS, {
          payload: {
            trackItems: [{
              ...imageToUpdate,
              details: {
                ...imageToUpdate.details,
                src: newImage.details?.src || newImage.preview,
              }
            }]
          }
        });
        
        // Save scene state
        saveCurrentSceneState();
        
        console.log(`✅ Replaced image in scene ${sceneIndex + 1}`);
      }
      
    } catch (error) {
      console.error("Failed to replace image in scene:", error);
    }
  }, [switchScene, getCurrentSceneState, saveCurrentSceneState]);

  // Helper function to determine scene count based on topic
  const determineSceneCount = (topic: string): number => {
    const lowerTopic = topic.toLowerCase();
    
    // Educational content - more detailed, needs more scenes
    if (lowerTopic.includes('study') || lowerTopic.includes('learn') || lowerTopic.includes('education') || 
        lowerTopic.includes('tutorial') || lowerTopic.includes('guide') || lowerTopic.includes('how to')) {
      return 5;
    }
    
    // Story/narrative content - needs beginning, middle, end
    if (lowerTopic.includes('story') || lowerTopic.includes('narrative') || lowerTopic.includes('journey') ||
        lowerTopic.includes('experience') || lowerTopic.includes('adventure')) {
      return 4;
    }
    
    // Tips/advice content - multiple actionable points
    if (lowerTopic.includes('tips') || lowerTopic.includes('advice') || lowerTopic.includes('hacks') ||
        lowerTopic.includes('secrets') || lowerTopic.includes('tricks')) {
      return 4;
    }
    
    // Motivational/inspirational content
    if (lowerTopic.includes('motivation') || lowerTopic.includes('inspiration') || lowerTopic.includes('success') ||
        lowerTopic.includes('mindset') || lowerTopic.includes('goals')) {
      return 3;
    }
    
    // Product/service promotion
    if (lowerTopic.includes('product') || lowerTopic.includes('service') || lowerTopic.includes('review') ||
        lowerTopic.includes('recommend') || lowerTopic.includes('best')) {
      return 3;
    }
    
    // Default for general content
    return 3;
  };

  // Helper function to generate captions based on scene count
  const generateCaptionsForScenes = async (topic: string, sceneCount: number): Promise<string[]> => {
    const lowerTopic = topic.toLowerCase();
    
    // Define scene types based on count
    let sceneTypes: string[] = [];
    
    if (sceneCount === 3) {
      sceneTypes = ['hook', 'content', 'cta'];
    } else if (sceneCount === 4) {
      sceneTypes = ['hook', 'problem', 'solution', 'cta'];
    } else if (sceneCount === 5) {
      sceneTypes = ['hook', 'problem', 'solution', 'result', 'cta'];
    }
    
    // Generate captions for each scene type
    const captions: string[] = [];
    
    for (let i = 0; i < sceneCount; i++) {
      const sceneType = sceneTypes[i];
      let prompt = '';
      
      switch (sceneType) {
        case 'hook':
          prompt = `Create a compelling hook for a TikTok video about "${topic}". Make it attention-grabbing and viral-worthy. Keep it under 100 characters.`;
          break;
        case 'problem':
          prompt = `Describe the main problem or challenge related to "${topic}" in a way that resonates with viewers. Keep it under 120 characters.`;
          break;
        case 'content':
          prompt = `Share the main value or insight about "${topic}" in an engaging way. Keep it under 120 characters.`;
          break;
        case 'solution':
          prompt = `Present the solution or answer related to "${topic}" in a clear and actionable way. Keep it under 120 characters.`;
          break;
        case 'result':
          prompt = `Show the positive outcome or benefit of "${topic}" in an inspiring way. Keep it under 120 characters.`;
          break;
        case 'cta':
          prompt = `Create a call-to-action for "${topic}" that encourages engagement (like, follow, comment, save). Keep it under 100 characters.`;
          break;
      }
      
      try {
        const response = await fetch('/api/ai/generate-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, style: 'tiktok' })
        });
        
        if (response.ok) {
          const data = await response.json();
          captions.push(data.text);
        } else {
          // Fallback captions
          captions.push(`Scene ${i + 1}: ${topic} - Amazing content! 💯`);
        }
      } catch (error) {
        console.error(`Failed to generate caption for scene ${i + 1}:`, error);
        // Fallback captions
        captions.push(`Scene ${i + 1}: ${topic} - Amazing content! 💯`);
      }
    }
    
    return captions;
  };

  return {
    loading,
    generateText,
    generateHashtags,
    generateContent,
    generateStoryArc,
    addStoryArcToTimeline,
    addImageToScene,
    addTextToScene,
    replaceImageInScene,
  };
}; 