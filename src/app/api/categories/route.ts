import { NextRequest, NextResponse } from 'next/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export async function GET(request: NextRequest) {
  try {
    // Đọc file categories.json từ thư mục data
    const dataPath = join(process.cwd(), 'data', 'categories.json');
    const categoriesData = readFileSync(dataPath, 'utf-8');
    const categories = JSON.parse(categoriesData);

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error reading categories.json:', error);
    return NextResponse.json(
      { error: 'Failed to load categories' },
      { status: 500 }
    );
  }
} 