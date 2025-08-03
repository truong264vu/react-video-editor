import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface ImageData {
  id: string;
  fileName: string;
  originalUrl: string;
  key: string;
  url: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  fileSize: number;
  contentType: string;
  uploadedAt: string;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  imageCount: number;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const IMAGES_FILE = path.join(DATA_DIR, 'images.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Read JSON file
async function readJsonFile<T>(filePath: string): Promise<T[]> {
  try {
    await ensureDataDir();
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Write JSON file
async function writeJsonFile<T>(filePath: string, data: T[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Image operations
export async function saveImage(imageData: ImageData): Promise<void> {
  const images = await readJsonFile<ImageData>(IMAGES_FILE);
  images.push(imageData);
  await writeJsonFile(IMAGES_FILE, images);
}

export async function getImages(category?: string): Promise<ImageData[]> {
  const images = await readJsonFile<ImageData>(IMAGES_FILE);
  if (category) {
    return images.filter(img => img.category === category);
  }
  return images;
}

export async function deleteImage(imageId: string): Promise<void> {
  const images = await readJsonFile<ImageData>(IMAGES_FILE);
  const filteredImages = images.filter(img => img.id !== imageId);
  await writeJsonFile(IMAGES_FILE, filteredImages);
}

// Category operations
export async function saveCategory(categoryData: CategoryData): Promise<void> {
  const categories = await readJsonFile<CategoryData>(CATEGORIES_FILE);
  categories.push(categoryData);
  await writeJsonFile(CATEGORIES_FILE, categories);
}

export async function getCategories(): Promise<CategoryData[]> {
  return await readJsonFile<CategoryData>(CATEGORIES_FILE);
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const categories = await readJsonFile<CategoryData>(CATEGORIES_FILE);
  const filteredCategories = categories.filter(cat => cat.id !== categoryId);
  await writeJsonFile(CATEGORIES_FILE, filteredCategories);
}

// Initialize default categories if none exist
export async function initializeDefaultCategories(): Promise<void> {
  const categories = await getCategories();
  if (categories.length === 0) {
    const defaultCategories: CategoryData[] = [
      {
        id: "1",
        name: "Lifestyle",
        slug: "lifestyle",
        description: "Lifestyle and daily life images",
        color: "#FF6B6B",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "2", 
        name: "Fashion",
        slug: "fashion",
        description: "Fashion and style images",
        color: "#4ECDC4",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "3",
        name: "Food",
        slug: "food", 
        description: "Food and cooking images",
        color: "#45B7D1",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "4",
        name: "Travel",
        slug: "travel",
        description: "Travel and adventure images", 
        color: "#96CEB4",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "5",
        name: "Beauty",
        slug: "beauty",
        description: "Beauty and makeup images",
        color: "#FFEAA7",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "6",
        name: "Fitness",
        slug: "fitness",
        description: "Fitness and workout images",
        color: "#DDA0DD",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "7",
        name: "Home",
        slug: "home",
        description: "Home decor and interior images",
        color: "#98D8C8",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "8",
        name: "Business",
        slug: "business",
        description: "Business and professional images",
        color: "#F7DC6F",
        imageCount: 0,
        createdAt: new Date().toISOString(),
      },
    ];

    for (const category of defaultCategories) {
      await saveCategory(category);
    }
  }
} 