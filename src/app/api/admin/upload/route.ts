import { NextRequest, NextResponse } from "next/server";
import { uploadToR2, getR2PresignedUrl } from "@/lib/r2";
import { saveImage, getImages, deleteImage as deleteImageFromStorage } from "@/lib/image-storage";
import { nanoid } from "nanoid";
import axios from "axios";
import { r2Client } from "@/lib/r2";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageUrl = formData.get("imageUrl") as string;
    const category = formData.get("category") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tags = formData.get("tags") as string;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Image URL is required" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(imageUrl);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    // Download image from URL
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const contentType = response.headers['content-type'];
    if (!contentType || !contentType.startsWith('image/')) {
      return NextResponse.json(
        { error: "URL does not point to a valid image" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const fileExtension = contentType.split('/')[1] || 'jpg';
    const fileName = `${nanoid()}.${fileExtension}`;
    const key = `pinterest-images/${category}/${fileName}`;

    // Upload to R2
    await uploadToR2({
      key,
      body: Buffer.from(response.data),
      contentType,
    });

    // Get presigned URL for preview
    const presignedUrl = await getR2PresignedUrl(key);

    // Create image data
    const imageData = {
      id: nanoid(),
      fileName: fileName,
      originalUrl: imageUrl,
      key,
      url: presignedUrl,
      category,
      title: title || `Image from ${new URL(imageUrl).hostname}`,
      description: description || "",
      tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
      fileSize: response.data.length,
      contentType,
      uploadedAt: new Date().toISOString(),
    };

    // Save to JSON file
    await saveImage(imageData);

    // Return success response
    return NextResponse.json({
      success: true,
      data: imageData,
    });
  } catch (error) {
    console.error("Crawl error:", error);
    return NextResponse.json(
      {
        error: "Failed to crawl image",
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
    const page = Number.parseInt(searchParams.get("page") || "1", 10);
    const limit = Number.parseInt(searchParams.get("limit") || "20", 10);

    // Initialize default categories if needed
    // await initializeDefaultCategories(); // This line was removed from imports, so it's removed here.

    // Get images from JSON storage
    const images = await getImages(category || undefined);

    // Simple pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedImages = images.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: {
        images: paginatedImages,
        pagination: {
          page,
          limit,
          total: images.length,
          totalPages: Math.ceil(images.length / limit),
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

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get("id");
    
    if (!imageId) {
      return NextResponse.json({ success: false, error: "Image ID is required" }, { status: 400 });
    }

    // Get image data from storage
    const images = await getImages();
    const image = images.find(img => img.id === imageId);
    
    if (!image) {
      return NextResponse.json({ success: false, error: "Image not found" }, { status: 404 });
    }

    // Delete from R2
    try {
      const bucket = process.env.R2_BUCKET;
      if (!bucket) {
        throw new Error("R2_BUCKET environment variable is not set");
      }
      
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucket,
        Key: image.key,
      });
      await r2Client.send(deleteCommand);
    } catch (r2Error) {
      console.error("R2 delete error:", r2Error);
      // Continue with local deletion even if R2 fails
    }

    // Delete from local storage
    await deleteImageFromStorage(imageId);

    return NextResponse.json({ success: true, message: "Image deleted successfully" });
  } catch (error) {
    console.error("Delete image error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete image" }, { status: 500 });
  }
} 