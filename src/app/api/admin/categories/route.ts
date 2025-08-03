import { NextRequest, NextResponse } from "next/server";
import { getCategories, saveCategory, initializeDefaultCategories } from "@/lib/image-storage";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeCounts = searchParams.get("includeCounts") === "true";

    // Initialize default categories if needed
    await initializeDefaultCategories();

    // Get categories from JSON storage
    let categories = await getCategories();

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

    // Initialize default categories if needed
    await initializeDefaultCategories();

    // Get existing categories to check for duplicates
    const existingCategories = await getCategories();
    const existingCategory = existingCategories.find(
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
      id: (existingCategories.length + 1).toString(),
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      description: description || "",
      color: color || "#6B7280",
      imageCount: 0,
      createdAt: new Date().toISOString(),
    };

    // Save to JSON file
    await saveCategory(newCategory);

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