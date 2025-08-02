import { useState, useCallback } from "react";

interface GeneratedText {
  text: string;
  industry?: string;
  tone?: string;
  hashtags?: string[];
  emojis?: string[];
}

interface AITextGenerationState {
  loading: boolean;
  error: string | null;
  generatedTexts: GeneratedText[];
  lastPrompt: string;
}

export const useAITextGeneration = () => {
  const [state, setState] = useState<AITextGenerationState>({
    loading: false,
    error: null,
    generatedTexts: [],
    lastPrompt: "",
  });

  const generateTexts = useCallback(async (prompt: string) => {
    if (!prompt.trim()) {
      setState(prev => ({
        ...prev,
        error: "Please enter a description for your content"
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
      lastPrompt: prompt
    }));

    try {
      const response = await fetch('/api/ai/generate-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate text');
      }

      const data = await response.json();

      if (data.success && data.texts) {
        const generatedTexts: GeneratedText[] = data.texts.map((text: string) => ({
          text,
          industry: data.industry,
          tone: data.tone,
          hashtags: data.hashtags,
          emojis: data.emojis
        }));

        setState(prev => ({
          ...prev,
          loading: false,
          generatedTexts,
          error: null
        }));
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('AI text generation error:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to generate text'
      }));
    }
  }, []);

  const clearGeneratedTexts = useCallback(() => {
    setState(prev => ({
      ...prev,
      generatedTexts: [],
      error: null
    }));
  }, []);

  const regenerateTexts = useCallback(() => {
    if (state.lastPrompt) {
      generateTexts(state.lastPrompt);
    }
  }, [state.lastPrompt, generateTexts]);

  return {
    ...state,
    generateTexts,
    clearGeneratedTexts,
    regenerateTexts
  };
}; 