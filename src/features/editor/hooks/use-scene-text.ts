import { useCallback } from "react";
import { dispatch } from "@designcombo/events";
import { ADD_TEXT } from "@designcombo/state";
import { nanoid } from "nanoid";
import useStore from "../store/use-store";
import { TEXT_ADD_PAYLOAD } from "../constants/payload";

export const useSceneText = (sceneId: string) => {
  const { saveCurrentSceneState } = useStore();
  
  // Add text to current scene
  const addTextToScene = useCallback((text: string, options?: {
    fontSize?: number;
    color?: string;
    position?: 'center' | 'top' | 'bottom';
  }) => {
    try {
      const { fontSize = 60, color = "#ffffff", position = 'center' } = options || {};
      
      // Calculate position based on option
      let top = 800; // Default center
      if (position === 'top') top = 100;
      if (position === 'bottom') top = 1600;
      
      const textItem = {
        ...TEXT_ADD_PAYLOAD,
        id: nanoid(),
        details: {
          ...TEXT_ADD_PAYLOAD.details,
          text,
          fontSize,
          color,
          top,
          left: 100, // Simple left position
        },
      };
      
      // Dispatch ADD_TEXT event
      dispatch(ADD_TEXT, {
        payload: textItem,
        options: {},
      });
      
      // Save scene state after adding text
      setTimeout(() => {
        saveCurrentSceneState();
      }, 100);
      
      console.log(`✅ Text added to scene ${sceneId}:`, textItem.id);
      return textItem.id;
    } catch (error) {
      console.error(`❌ Failed to add text to scene ${sceneId}:`, error);
      throw error;
    }
  }, [sceneId, saveCurrentSceneState]);
  
  return {
    addTextToScene,
  };
}; 