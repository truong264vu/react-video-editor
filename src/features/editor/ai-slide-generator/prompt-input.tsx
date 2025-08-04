"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Lightbulb } from "lucide-react";

interface PromptInputProps {
  prompt: string;
  numberOfSlides: number;
  onPromptChange: (prompt: string) => void;
  onSlidesChange: (number: number) => void;
}

const promptExamples = [
  "10 tips for healthy lifestyle",
  "Best practices for business growth", 
  "Creative cooking ideas for beginners",
  "Fitness motivation and workout routines",
  "Travel destinations for adventure seekers",
  "Fashion trends for this season",
  "Beauty secrets and makeup tips",
  "Home decor inspiration ideas",
  "Gym workout motivation tips"
];

export function PromptInput({
  prompt,
  numberOfSlides,
  onPromptChange,
  onSlidesChange
}: PromptInputProps) {
  const [showExamples, setShowExamples] = useState(false);

  const handleExampleClick = (example: string) => {
    onPromptChange(example);
    setShowExamples(false);
  };

  return (
    <div className="space-y-4">
      {/* Prompt Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="prompt" className="text-sm font-medium text-gray-800">
            What would you like to create?
          </Label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowExamples(!showExamples)}
            className="text-xs"
          >
            <Lightbulb className="h-3 w-3 mr-1" />
            Examples
          </Button>
        </div>
        
        <Textarea
          id="prompt"
          placeholder="Describe your video content... (e.g., '10 tips for healthy lifestyle')"
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          className="min-h-[80px] resize-none"
        />

        {showExamples && (
          <Card className="mt-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Example Prompts</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {promptExamples.map((example, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-left h-auto p-2"
                    onClick={() => handleExampleClick(example)}
                  >
                    <Sparkles className="h-3 w-3 mr-2 text-blue-500" />
                    {example}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Number of Slides */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-gray-800">
          Number of Slides: {numberOfSlides}
        </Label>
        <Slider
          value={[numberOfSlides]}
          onValueChange={(value) => onSlidesChange(value[0])}
          max={10}
          min={3}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-600">
          <span>3</span>
          <span>5</span>
          <span>7</span>
          <span>10</span>
        </div>
      </div>
    </div>
  );
} 