import { NextRequest, NextResponse } from 'next/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export async function GET(request: NextRequest) {
  try {
    // Đọc file images.json từ thư mục data
    const dataPath = join(process.cwd(), 'data', 'images.json');
    const imagesData = readFileSync(dataPath, 'utf-8');
    const images = JSON.parse(imagesData);

    // Trả về nguyên data, không cần refresh URLs
    return NextResponse.json(images);
  } catch (error) {
    console.error('Error reading images.json:', error);
    return NextResponse.json(
      { error: 'Failed to load images' },
      { status: 500 }
    );
  }
} 