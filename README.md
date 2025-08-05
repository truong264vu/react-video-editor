<p align="center">
  <a href="https://github.com/designcombo/react-video-editor">
    <img width="150px" height="150px" src="https://cdn.designcombo.dev/logo-white.png"/>
  </a>
</p>
<h1 align="center">React Video Editor</h1>

<div align="center">
  
Video Editor application using React and TypeScript.

<p align="center">
    <a href="https://designcombo.dev/">Combo</a>
    ·  
    <a href="https://discord.gg/jrZs3wZyM5">Discord</a>
    ·  
    <a href="https://github.com/designcombo/react-video-editor">X</a>
</p>
</div>

[![](https://cdn.designcombo.dev/editor-preview-2.png)](https://github.com/designcombo/react-video-editor)

## ✨ Features

- 🎬 Timeline Editing: Arrange and trim media on a visual timeline.
- 🌟 Effects and Transitions: Apply visual effects, filters, and transitions.
- 🔀 Multi-track Support: Edit multiple video and audio tracks simultaneously.
- 📤 Export Options: Save videos in various resolutions and formats.
- 👀 Real-time Preview: See immediate previews of edits.

## 🚀 See It in Action

Check out the deployed version here: [React Video Editor Live Demo](https://basic.designcombo.dev/)

## ⌨️ Development

### Environment Variables

Create a `.env` file in the project root and add the following:

```env
# Removed Pexels API key - using local images only
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET=""
R2_ENDPOINT=""
R2_PUBLIC_URL="https://your-bucket.your-subdomain.r2.cloudflarestorage.com"
```

## 🖼️ Image Storage Setup

### Cloudflare R2 Configuration

1. **Create R2 Bucket:**
   - Go to Cloudflare Dashboard > R2 Object Storage
   - Create new bucket
   - Enable public access in bucket settings

2. **Get Credentials:**
   - Create API token with R2 permissions
   - Copy Access Key ID and Secret Access Key

3. **Set Public URL:**
   - Use bucket's public URL: `https://your-bucket.your-subdomain.r2.cloudflarestorage.com`
   - Or set up custom domain for better URLs

Clone locally:

```bash
git clone git@github.com:designcombo/react-video-editor.git
cd react-video-editor
pnpm install
pnpm dev
```

Open your browser and visit http://localhost:3000 , see more at [Development](https://github.com/designcombo/react-video-editor).

## 📝 License

Copyright © 2025 [DesignCombo](https://designcombo.dev/).
