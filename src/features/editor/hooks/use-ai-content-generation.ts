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
    if (length <= 30) return 80;
    if (length <= 60) return 60;
    return 50;
  }
  
  if (type === 'body') {
    if (length <= 50) return 50;
    if (length <= 100) return 40;
    if (length <= 150) return 35;
    return 30;
  }
  
  if (type === 'hashtag') {
    return Math.min(30, Math.max(25, 150 / length));
  }
  
  return 40;
};

// Helper function to calculate responsive width
const calculateWidth = (text: string): number => {
  const length = text.length;
  
  if (length <= 50) return 800;
  if (length <= 100) return 900;
  if (length <= 150) return 950;
  return 1000;
};

// Helper function to calculate text height
const calculateTextHeight = (text: string, fontSize: number): number => {
  const lines = Math.ceil(text.length / 30);
  return lines * fontSize * 1.2;
};

// Helper function to get optimal text position
const getOptimalTextPosition = (text: string, fontSize: number, sceneIndex: number): number => {
  const textHeight = calculateTextHeight(text, fontSize);
  const availableSpace = 1920 - textHeight;
  
  let basePosition = 800;
  if (sceneIndex === 0) basePosition = 600;
  if (sceneIndex === 4) basePosition = 1000;
  
  const maxTop = 1920 - textHeight - 100;
  const minTop = 100;
  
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
      
      const scenes: Scene[] = data.scenes.map((scene: any, index: number) => ({
        id: scene.id,
        caption: scene.text,
        image: scene.image,
        startTime: index * 3000,
        duration: 3000
      }));
      
      return {
        scenes,
        hashtags: data.hashtags || ["#viral", "#trending", "#fyp"],
        backgroundImage: data.backgroundImage,
        relatedImages: data.relatedImages || []
      };
    } catch (error) {
      console.error("Story arc generation error:", error);
      // Fallback story arc
      return {
        scenes: [
          {
            id: "scene-1",
            caption: `🔥 ${topic} - This will blow your mind! 💯`,
            image: null,
            startTime: 0,
            duration: 3000
          }
        ],
        hashtags: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"],
        backgroundImage: null,
        relatedImages: []
      };
    } finally {
      setLoading(false);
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
            left: (1080 - width) / 2,
            top: 800,
            color: "#ffffff",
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
      
      // Save current scene state after adding text
      setTimeout(() => {
        saveCurrentSceneState();
      }, 100);
    } catch (error) {
      console.error("Failed to add text to scene:", error);
    }
  }, [saveCurrentSceneState]);

  // Add story content to current scene
  const addStoryArcToTimeline = useCallback(async (storyArc: StoryArc) => {
    try {
      console.log("🎬 Adding story content to current scene:", storyArc);
      
      // Add background image if available
      if (storyArc.backgroundImage) {
        console.log("🖼️ Adding background image to current scene");
        
        const imagePayload = {
          id: generateId(),
          type: "image" as const,
          display: {
            from: 0,
            to: 5000,
          },
          details: {
            src: storyArc.backgroundImage.details?.src || storyArc.backgroundImage.preview,
          },
          metadata: {
            ...storyArc.backgroundImage.metadata,
            alt: "Story background"
          }
        };

        dispatch(ADD_ITEMS, {
          payload: {
            trackItems: [imagePayload]
          }
        });
        
        console.log("✅ Background image added to current scene");
      }

      // Add main caption from first scene
      if (storyArc.scenes.length > 0) {
        const mainScene = storyArc.scenes[0];
        console.log("📝 Adding main caption to current scene:", mainScene.caption);
        
        const fontSize = calculateFontSize(mainScene.caption, 'body');
        const width = calculateWidth(mainScene.caption);
        
        const textPayload = {
          ...TEXT_ADD_PAYLOAD,
          id: nanoid(),
          display: {
            from: 0,
            to: 5000,
          },
          details: {
            ...TEXT_ADD_PAYLOAD.details,
            text: mainScene.caption,
            fontSize,
            width,
            left: (1080 - width) / 2,
            top: 800,
            color: "#ffffff",
            textShadow: {
              color: "#000000",
              x: 2,
              y: 2,
              blur: 4,
            },
          }
        };

        dispatch(ADD_TEXT, {
          payload: textPayload,
          options: {},
        });
        
        console.log("✅ Main caption added to current scene");
      }

      // Add hashtags to current scene
      if (storyArc.hashtags.length > 0) {
        console.log("🏷️ Adding hashtags to current scene:", storyArc.hashtags);
        const hashtagText = storyArc.hashtags.join(' ');
        const hashtagFontSize = calculateFontSize(hashtagText, 'hashtag');
        const hashtagWidth = calculateWidth(hashtagText);
        
        const hashtagPayload = {
          ...TEXT_ADD_PAYLOAD,
          id: nanoid(),
          display: {
            from: 0,
            to: 5000,
          },
          details: {
            ...TEXT_ADD_PAYLOAD.details,
            text: hashtagText,
            fontSize: hashtagFontSize,
            width: hashtagWidth,
            left: (1080 - hashtagWidth) / 2,
            top: 1600,
            color: "#ffffff",
            textShadow: {
              color: "#000000",
              x: 1,
              y: 1,
              blur: 2,
            },
            textAlign: "center",
            fontWeight: "500",
            opacity: 0.9,
          }
        };

        dispatch(ADD_TEXT, {
          payload: hashtagPayload,
          options: {},
        });
        
        console.log("✅ Hashtags added to current scene");
      }
      
      // Save current scene state
      saveCurrentSceneState();
      
      console.log("🎉 Successfully added story content to current scene!");
      
    } catch (error) {
      console.error("❌ Failed to add story content to current scene:", error);
    }
  }, [saveCurrentSceneState, currentSceneId]);

  // Replace image in specific scene
  const replaceImageInScene = useCallback(async (sceneIndex: number, newImage: any) => {
    try {
      const { sceneStates } = useStore.getState();
      const sceneIds = Object.keys(sceneStates);
      
      if (sceneIndex >= sceneIds.length) {
        console.error(`Scene ${sceneIndex} does not exist`);
        return;
      }
      
      const targetSceneId = sceneIds[sceneIndex];
      console.log(`🔄 Replacing image in scene ${sceneIndex} (${targetSceneId})`);
      
      // Switch to target scene
      switchScene(targetSceneId);
      
      // Wait for scene switch
      setTimeout(() => {
        // Add new image
        const imagePayload = {
          id: generateId(),
          type: "image" as const,
          display: {
            from: 0,
            to: 5000,
          },
          details: {
            src: newImage.details?.src || newImage.preview,
          },
          metadata: {
            ...newImage.metadata,
            alt: "Replaced image"
          }
        };

        dispatch(ADD_ITEMS, {
          payload: {
            trackItems: [imagePayload]
          }
        });
        
        // Save scene state
        saveCurrentSceneState();
        
        console.log(`✅ Image replaced in scene ${sceneIndex}`);
      }, 100);
      
    } catch (error) {
      console.error(`❌ Failed to replace image in scene ${sceneIndex}:`, error);
    }
  }, [switchScene, saveCurrentSceneState]);

  // Determine scene count based on topic complexity
  const determineSceneCount = (topic: string): number => {
    const lowerTopic = topic.toLowerCase();
    
    // Simple topics: 1-2 scenes
    if (lowerTopic.includes('quote') || lowerTopic.includes('tip') || lowerTopic.includes('fact')) {
      return 1;
    }
    
    // Medium topics: 2-3 scenes
    if (lowerTopic.includes('tutorial') || lowerTopic.includes('guide') || lowerTopic.includes('how to')) {
      return 2;
    }
    
    // Complex topics: 3-5 scenes
    if (lowerTopic.includes('story') || lowerTopic.includes('journey') || lowerTopic.includes('experience')) {
      return 3;
    }
    
    // Default: 2 scenes
    return 2;
  };

  // Generate captions for multiple scenes
  const generateCaptionsForScenes = async (topic: string, sceneCount: number): Promise<string[]> => {
    try {
      const captions: string[] = [];
      
      for (let i = 0; i < sceneCount; i++) {
        const scenePrompt = i === 0 
          ? `Create a hook for: ${topic}`
          : i === sceneCount - 1
          ? `Create a call-to-action for: ${topic}`
          : `Create content for scene ${i + 1} about: ${topic}`;
        
        const response = await fetch("/api/ai/generate-content", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: scenePrompt,
            type: 'text'
          }),
        });

        if (response.ok) {
          const data = await response.json();
          captions.push(data.text || `Scene ${i + 1}: ${topic}`);
        } else {
          captions.push(`Scene ${i + 1}: ${topic}`);
        }
      }
      
      return captions;
    } catch (error) {
      console.error("Failed to generate captions for scenes:", error);
      return Array(sceneCount).fill(0).map((_, i) => `Scene ${i + 1}: ${topic}`);
    }
  };

  return {
    loading,
    generateText,
    generateHashtags,
    generateStoryArc,
    addTextToScene,
    addStoryArcToTimeline,
    replaceImageInScene,
    determineSceneCount,
    generateCaptionsForScenes,
  };
}; 