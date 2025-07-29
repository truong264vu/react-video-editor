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
}

export const useAIContentGeneration = () => {
  const [loading, setLoading] = useState(false);
  const { currentSceneId, addScene, switchScene, saveCurrentSceneState } = useStore();

  // Generate text using AI
  const generateText = useCallback(async (topic: string, style: string): Promise<GeneratedText> => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Create a viral TikTok caption for: ${topic} in ${style} style. Make it engaging and trendy.`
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
      const response = await fetch("/api/ai/generate-hashtags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Generate TikTok hashtags for: ${topic} in ${style} style. Include trending and niche hashtags.`
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate hashtags");
      }

      const data = await response.json();
      return data;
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

  // Generate 5 scenes with story arc
  const generateStoryArc = useCallback(async (topic: string, style: string): Promise<StoryArc> => {
    setLoading(true);
    try {
      // Generate 5 captions for story arc
      const storyPrompts = [
        `Create a hook/intro caption for: ${topic} in ${style} style. Make it attention-grabbing.`,
        `Create a problem/setup caption for: ${topic} in ${style} style. Show the challenge.`,
        `Create a solution/process caption for: ${topic} in ${style} style. Show the method.`,
        `Create a result/benefit caption for: ${topic} in ${style} style. Show the outcome.`,
        `Create a call-to-action caption for: ${topic} in ${style} style. Encourage engagement.`
      ];

      const captionPromises = storyPrompts.map(prompt => 
        fetch("/api/ai/generate-text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt })
        }).then(r => r.json())
      );

      const [captions, hashtags] = await Promise.all([
        Promise.all(captionPromises),
        generateHashtags(topic, style)
      ]);

      // Search for images based on topic
      const imageResponse = await fetch(`/api/pexels?query=${encodeURIComponent(topic)}&per_page=10`);
      const imageData = await imageResponse.json();
      const images = imageData.photos || [];

      // Create 5 scenes with timing
      const scenes: Scene[] = captions.map((caption, index) => ({
        id: nanoid(),
        caption: caption.text,
        image: images[index] || images[0], // Fallback to first image
        startTime: index * 3000, // 3 seconds per scene
        duration: 3000
      }));

      return {
        scenes,
        hashtags: hashtags.hashtags
      };
    } catch (error) {
      console.error("Story arc generation error:", error);
      // Fallback story arc
      const fallbackScenes: Scene[] = Array.from({ length: 5 }, (_, index) => ({
        id: nanoid(),
        caption: `Scene ${index + 1}: ${topic} - This is amazing! 💯`,
        image: null,
        startTime: index * 3000,
        duration: 3000
      }));

      return {
        scenes: fallbackScenes,
        hashtags: ["#viral", "#trending", "#fyp", "#foryou", "#tiktok"]
      };
    } finally {
      setLoading(false);
    }
  }, [generateHashtags]);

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
          width: image.details?.width || 400,
          height: image.details?.height || 600,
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

  // Add text to scene
  const addTextToScene = useCallback(async (text: string) => {
    try {
      dispatch(ADD_TEXT, {
        payload: { ...TEXT_ADD_PAYLOAD, id: nanoid(), details: { ...TEXT_ADD_PAYLOAD.details, text } },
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
      
      // Save current scene state first
      saveCurrentSceneState();
      
      // Create 5 scenes and add content to each
      for (let i = 0; i < storyArc.scenes.length; i++) {
        const scene = storyArc.scenes[i];
        
        console.log(`📝 Processing scene ${i + 1}/5:`, scene.caption);
        
        // Add new scene (except for first one, we're already on it)
        if (i > 0) {
          console.log(`➕ Creating new scene ${i + 1}`);
          addScene();
          
          // Wait for scene creation to complete
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        // Add image to current scene
        if (scene.image) {
          console.log(`🖼️ Adding image to scene ${i + 1}`);
          const imagePayload = {
            id: generateId(),
            type: "image" as const,
            display: {
              from: 0,
              to: 3000, // 3 seconds per scene
            },
            details: {
              src: scene.image.details?.src || scene.image.preview,
              width: scene.image.details?.width || 400,
              height: scene.image.details?.height || 600,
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
          
          // Wait for image to be added
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Add caption to current scene
        console.log(`📝 Adding caption to scene ${i + 1}:`, scene.caption);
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
            fontSize: 60, // Smaller for hashtags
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
  }, [addScene, saveCurrentSceneState, switchScene]);

  return {
    loading,
    generateText,
    generateHashtags,
    generateContent,
    generateStoryArc,
    addImageToScene,
    addTextToScene,
    addStoryArcToTimeline,
  };
}; 