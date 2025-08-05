// Tạm thời đơn giản hóa để chỉ hiển thị ảnh từ data
// Không cần refresh URLs vì đã có sẵn trong data

interface ImageData {
	id: string;
	key: string;
	url: string;
	category?: string;
	[key: string]: any;
}

class ImageUrlManager {
	async getValidUrl(image: ImageData): Promise<string> {
		// Sử dụng URL có sẵn trong data
		return image.url || '';
	}

	async refreshImageUrls(images: ImageData[]): Promise<ImageData[]> {
		// Không cần refresh, trả về nguyên data
		return images;
	}
}

export const imageUrlManager = new ImageUrlManager(); 