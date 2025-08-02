import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSceneText } from "../hooks/use-scene-text";

interface SceneTextTestProps {
  sceneId: string;
}

export const SceneTextTest: React.FC<SceneTextTestProps> = ({ sceneId }) => {
  const [text, setText] = useState("");
  const { addTextToScene } = useSceneText(sceneId);
  
  const handleAddText = () => {
    if (!text.trim()) return;
    
    try {
      addTextToScene(text, {
        fontSize: 60,
        color: "#ffffff",
        position: 'center'
      });
      setText("");
      console.log("✅ Text added successfully");
    } catch (error) {
      console.error("❌ Failed to add text:", error);
    }
  };
  
  return (
    <div className="fixed top-20 right-4 z-50 p-4 bg-background border rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold mb-2">Scene Text Test</h3>
      <p className="text-sm text-muted-foreground mb-3">Scene: {sceneId}</p>
      
      <div className="space-y-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text..."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleAddText();
            }
          }}
        />
        <Button onClick={handleAddText} className="w-full">
          Add Text to Scene
        </Button>
      </div>
    </div>
  );
}; 