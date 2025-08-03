import { NextRequest, NextResponse } from "next/server";

// Mock data for categories - TODO: Replace with database
const mockCategories = [
  {
    id: "1",
    name: "Lifestyle",
    slug: "lifestyle",
    description: "Lifestyle and daily life images",
    color: "#FF6B6B",
    imageCount: 25,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2", 
    name: "Fashion",
    slug: "fashion",
    description: "Fashion and style images",
    color: "#4ECDC4",
    imageCount: 18,
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Food",
    slug: "food", 
    description: "Food and cooking images",
    color: "#45B7D1",
    imageCount: 32,
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Travel",
    slug: "travel",
    description: "Travel and adventure images", 
    color: "#96CEB4",
    imageCount: 15,
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Beauty",
    slug: "beauty",
    description: "Beauty and makeup images",
    color: "#FFEAA7",
    imageCount: 22,
    createdAt: new Date().toISOString(),
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeCounts = searchParams.get("includeCounts") === "true";

    let categories = mockCategories;

    if (!includeCounts) {
      categories = categories.map(({ imageCount, ...category }) => ({
        ...category,
        imageCount: 0, // Keep the property but set to 0 when not including counts
      }));
    }

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return NextResponse.json(
      {
        error: "Failed to get categories",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, color } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    // Check if category already exists
    const existingCategory = mockCategories.find(
      (cat) => cat.name.toLowerCase() === name.toLowerCase()
    );

    if (existingCategory) {
      return NextResponse.json(
        { error: "Category already exists" },
        { status: 409 }
      );
    }

    // Create new category
    const newCategory = {
      id: (mockCategories.length + 1).toString(),
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      description: description || "",
      color: color || "#6B7280",
      imageCount: 0,
      createdAt: new Date().toISOString(),
    };

    // TODO: Save to database
    mockCategories.push(newCategory);

    return NextResponse.json({
      success: true,
      data: newCategory,
    });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json(
      {
        error: "Failed to create category",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
} 