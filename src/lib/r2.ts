// Tạm thời disable R2 để hiển thị ảnh từ data
// Chỉ sử dụng URLs có sẵn trong data/images.json

export function getR2PublicUrl(key: string): string {
  // Sử dụng URL có sẵn trong data thay vì generate
  return `https://reelslide.4ec404293537c1a99c91ea1fcfb815f6.r2.cloudflarestorage.com/${key}`;
} 