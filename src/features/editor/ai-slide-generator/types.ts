export interface SlideContent {
  id: string;
  title: string;
  content: string;
  subtitle?: string;
}

export interface GenerateSlidesRequest {
  category: string;
  prompt: string;
  numberOfSlides: number;
}

export interface GenerateSlidesResponse {
  slides: SlideContent[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  imageCount: number;
  createdAt: string;
}

export interface AISlideGeneratorState {
  selectedCategory: Category | null;
  prompt: string;
  numberOfSlides: number;
  isGenerating: boolean;
  error: string | null;
} 