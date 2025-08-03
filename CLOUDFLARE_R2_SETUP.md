# Cloudflare R2 Setup Guide

## Environment Variables

Create a `.env.local` file in the project root and add the following:

```env
# Cloudflare R2 Configuration
R2_ACCESS_KEY_ID=your_r2_access_key_id_here
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key_here
R2_BUCKET=your_r2_bucket_name_here
R2_ENDPOINT=https://your_account_id.r2.cloudflarestorage.com

# Existing APIs
COMBO_SH_JWT=cb_bYQbTtE7Yb7R
UNSPLASH_API_KEY=your_unsplash_api_key_here
PEXELS_API_KEY=your_pexels_api_key_here
```

## Cloudflare R2 Setup

### 1. Create Cloudflare Account
1. Go to https://cloudflare.com/
2. Sign up for a free account
3. Verify your email

### 2. Enable R2 Object Storage
1. Go to Cloudflare Dashboard
2. Navigate to "R2 Object Storage"
3. Click "Get started with R2"
4. Accept the terms and conditions

### 3. Create R2 Bucket
1. Click "Create bucket"
2. Enter bucket name (e.g., `pinterest-images`)
3. Choose region (select closest to your users)
4. Click "Create bucket"

### 4. Create API Token
1. Go to "Manage R2 API tokens"
2. Click "Create API token"
3. Select "Custom token"
4. Configure permissions:
   - Object Read
   - Object Write
   - Object Delete
5. Set bucket to your created bucket
6. Click "Create API token"
7. Copy the Access Key ID and Secret Access Key

### 5. Get Endpoint URL
1. Go to your R2 bucket
2. Copy the endpoint URL (format: `https://your_account_id.r2.cloudflarestorage.com`)

## Features

### Admin Dashboard
- **Upload Images**: Drag & drop upload with progress tracking
- **Image Gallery**: Browse, search, and filter uploaded images
- **Category Management**: Create and manage image categories
- **Preview & Download**: View and download images
- **Metadata Management**: Edit titles, descriptions, and tags

### API Endpoints
- `POST /api/admin/upload` - Upload images to R2
- `GET /api/admin/upload` - Get uploaded images
- `GET /api/admin/categories` - Get categories
- `POST /api/admin/categories` - Create new category

### Image Organization
- **Categories**: Organize images by themes (Lifestyle, Fashion, Food, etc.)
- **Tags**: Add multiple tags for better searchability
- **Metadata**: Store title, description, and file information
- **R2 Storage**: Scalable cloud storage with CDN

## Usage

### 1. Access Admin Dashboard
Navigate to `/admin` in your application

### 2. Upload Images
1. Go to "Upload" tab
2. Drag & drop images or click to select
3. Add metadata (title, description, tags)
4. Select category
5. Images are automatically uploaded to R2

### 3. Manage Categories
1. Go to "Categories" tab
2. Click "Add Category" to create new themes
3. Set name, description, and color
4. Categories help organize Pinterest images

### 4. Browse Gallery
1. Go to "Gallery" tab
2. Search and filter images
3. Download or preview images
4. Edit metadata inline

## Technical Details

### File Structure
```
src/
├── app/
│   └── api/
│       └── admin/
│           ├── upload/
│           │   └── route.ts
│           └── categories/
│               └── route.ts
├── components/
│   └── admin/
│       ├── image-upload.tsx
│       ├── image-gallery.tsx
│       └── category-manager.tsx
└── lib/
    └── r2.ts
```

### Dependencies
- `@aws-sdk/client-s3` - R2 client
- `@aws-sdk/s3-request-presigner` - Presigned URLs
- `react-dropzone` - File upload UI
- `nanoid` - Unique ID generation

### Cost Analysis
- **Cloudflare R2**: 
  - Free tier: 10GB storage, 1M Class A operations/month
  - Paid: $0.015/GB/month, $4.50/million Class A operations
- **Estimated monthly cost**: $5-15 for 1000 users

## Security Considerations

1. **API Token Security**: Keep R2 credentials secure
2. **File Validation**: Only allow image files
3. **Size Limits**: Implement file size restrictions
4. **Access Control**: Add authentication to admin routes
5. **CORS**: Configure CORS for R2 bucket if needed

## Next Steps

1. **Database Integration**: Replace mock data with PostgreSQL
2. **Authentication**: Add admin login system
3. **Image Processing**: Add thumbnail generation
4. **CDN**: Configure Cloudflare CDN for faster delivery
5. **Analytics**: Add usage tracking and statistics 