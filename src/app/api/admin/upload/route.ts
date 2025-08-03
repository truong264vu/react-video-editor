import { NextRequest, NextResponse } from "next/server";
import { uploadToR2, getR2PresignedUrl } from "@/lib/r2";
import { nanoid } from "nanoid";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tags = formData.get("tags") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const fileExtension = file.name.split(".").pop();
    const fileName = `${nanoid()}.${fileExtension}`;
    const key = `pinterest-images/${category}/${fileName}`;

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to R2
    await uploadToR2({
      key,
      body: buffer,
      contentType: file.type,
    });

    // Get presigned URL for preview
    const presignedUrl = await getR2PresignedUrl(key);

    // Return success response
    return NextResponse.json({
      success: true,
      data: {
        id: nanoid(),
        fileName: file.name,
        key,
        url: presignedUrl,
        category,
        title: title || file.name,
        description: description || "",
        tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
        fileSize: file.size,
        contentType: file.type,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        error: "Upload failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    // TODO: Implement database query to get images
    // For now, return mock data
    const mockImages = [
      {
        id: "1",
        fileName: "sample-image-1.jpg",
        key: "pinterest-images/lifestyle/sample-1.jpg",
        url: "https://example.com/sample-1.jpg",
        category: "lifestyle",
        title: "Beautiful Lifestyle Image",
        description: "A beautiful lifestyle image for TikTok slides",
        tags: ["lifestyle", "beauty", "inspiration"],
        fileSize: 1024000,
        contentType: "image/jpeg",
        uploadedAt: new Date().toISOString(),
      },
    ];

    return NextResponse.json({
      success: true,
      data: {
        images: mockImages,
        pagination: {
          page,
          limit,
          total: mockImages.length,
          totalPages: 1,
        },
      },
    });
  } catch (error) {
    console.error("Get images error:", error);
    return NextResponse.json(
      {
        error: "Failed to get images",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
} 