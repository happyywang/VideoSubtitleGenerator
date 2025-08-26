# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Core Commands

**Development & Preview**
- `npm run dev` - Start Remotion Studio for live preview and editing
- `npm run build` - Bundle the project for production
- `npm run lint` - Run ESLint and TypeScript checking

**Video Rendering**
- `npx remotion render` - Render the final video output
- `npx remotion upgrade` - Upgrade Remotion to latest version

**Caption Generation**
- `node sub.mjs` - Generate captions for all videos in `public/` directory
- `node sub.mjs <path-to-video>` - Caption a specific video file
- `node sub.mjs <path-to-folder>` - Caption all videos in a specific folder
- `npm run create-subtitles` - Alias for `node sub.mjs`

## Project Architecture

This is a Remotion TikTok-style caption template that automatically generates word-by-word animated captions for videos using Whisper.cpp for speech-to-text transcription.

### Core Components Structure

**Video Composition (`src/Root.tsx`)**
- Single composition "CaptionedVideo" configured for TikTok format (1080x1920)
- Dynamic metadata calculation based on input video duration

**Caption System (`src/CaptionedVideo/`)**
- `index.tsx` - Main component that orchestrates video + captions
- `SubtitlePage.tsx` - Individual caption page with spring animations  
- `Page.tsx` - Caption rendering and styling logic
- `NoCaptionFile.tsx` - Fallback when no caption file exists

**Key Architecture Patterns:**
- Video files in `public/` are paired with `.json` caption files
- Captions are generated via Whisper.cpp and stored as JSON arrays
- TikTok-style captions use `createTikTokStyleCaptions()` from `@remotion/captions`
- Caption timing controlled by `SWITCH_CAPTIONS_EVERY_MS` (1200ms default)

### Caption Workflow

1. Place video files in `public/` directory (supported: .mp4, .mkv, .mov, .webm)
2. Run `node sub.mjs` to generate captions using Whisper.cpp
3. Captions are saved as `.json` files alongside videos
4. Remotion automatically loads and displays captions when rendering

### Configuration Files

**Whisper Configuration (`whisper-config.mjs`)**
- `WHISPER_MODEL` - Transcription model (default: "medium.en")
- `WHISPER_LANG` - Language setting (default: "en")
- `WHISPER_VERSION` - Whisper.cpp version to use

**Remotion Configuration (`remotion.config.ts`)**
- Video format set to JPEG
- Output overwrite enabled

### Font Loading

Custom font loading handled in `src/load-font.ts` using "TheBoldFont" from `public/theboldfont.ttf`.

### File Processing Logic

The `sub.mjs` script:
- Downloads and installs Whisper.cpp automatically
- Extracts audio from video files at 16kHz
- Generates token-level timestamps for word-by-word captions
- Converts Whisper output to Remotion-compatible caption format
- Skips already processed files to avoid redundant work

### Video Output

Final videos maintain the original video with overlaid animated captions. The system supports both:
- **9:16 TikTok Format**: Vertical mobile viewing (1080x1920)
- **16:9 YouTube Format**: Horizontal desktop/TV viewing (1920x1080)

## Complete Implementation Guide

### Adding TikTok-Style Subtitles to Videos

This project successfully implements automated subtitle generation and overlay for videos using Whisper.cpp speech-to-text and Remotion rendering.

#### Step-by-Step Process

**1. Video Preparation**
- Place video files in `public/` directory
- Supported formats: .mp4, .mkv, .mov, .webm
- Example: `public/sYvUbeWtymrLdZmu.mp4`

**2. Subtitle Generation**
```bash
# Generate captions for specific video
node sub.mjs public/your-video-file.mp4

# Or use the npm alias
npm run create-subtitles
```

**Important Notes:**
- Delete existing `.json` caption files if regeneration is needed
- The script skips already processed files to avoid redundant work
- Whisper.cpp downloads and installs automatically on first run

**3. Project Configuration**

**For TikTok Format (9:16 - 1080x1920):**
```typescript
// src/Root.tsx
width={1080}
height={1920}
```

**For YouTube Format (16:9 - 1920x1080):**
```typescript
// src/Root.tsx  
width={1920}
height={1080}
```

**4. Video Component Setup**
```typescript
// src/Root.tsx
defaultProps={{
  src: staticFile("your-video-file.mp4"),
  videoName: "your-video-file", // Without extension
}}
```

**5. Subtitle Positioning**

**Bottom Positioning (Recommended for YouTube):**
```typescript
// src/CaptionedVideo/Page.tsx
const container: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center", 
  top: undefined,
  bottom: 50,
  height: 150,
};
```

**Top Positioning:**
```typescript
const container: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center",
  top: 50,
  bottom: undefined, 
  height: 150,
};
```

**6. Video Rendering**
```bash
# Start development preview
npm run dev

# Render final video
npx remotion render CaptionedVideo output-video.mp4
```

#### Troubleshooting Common Issues

**Issue: Incorrect Subtitle Content**
- **Symptom**: Generated subtitles don't match video audio
- **Cause**: Old caption files being reused instead of regenerated
- **Solution**: Delete existing `.json` and `.wav` files, then regenerate
```bash
rm -f public/your-video-name.json public/your-video-name.wav
node sub.mjs public/your-video-name.mp4
```

**Issue: Whisper Installation Errors**
- **Symptom**: Missing whisper executable or compilation errors
- **Solution**: Remove corrupted installation and reinstall
```bash
rm -rf whisper.cpp
node sub.mjs # Will reinstall automatically
```

**Issue: Caption Files Not Loading**
- **Symptom**: Video renders without subtitles
- **Cause**: Mismatch between videoName prop and actual JSON filename
- **Solution**: Ensure videoName matches the JSON filename exactly (without extension)

#### Successful Implementation Results

**Final Output Specifications:**
- **Format**: 16:9 YouTube-optimized (1920x1080)
- **Subtitles**: Bottom-positioned animated captions
- **Animation**: TikTok-style word-by-word highlighting with spring animations
- **Styling**: White text with black stroke, green highlight color (#39E508)
- **Timing**: 1200ms caption switching interval
- **Font**: TheBoldFont (uppercase transformation)

**File Structure After Implementation:**
```
public/
├── your-video-file.mp4      # Original video
├── your-video-file.json     # Generated captions with timestamps
└── your-video-file.wav      # Extracted audio (temporary)

src/CaptionedVideo/
├── index.tsx               # Main video component with dynamic caption loading
├── Page.tsx               # Caption styling and positioning 
├── SubtitlePage.tsx       # Animation wrapper
└── NoCaptionFile.tsx      # Fallback component
```

This implementation successfully generates professional TikTok-style animated subtitles with accurate speech-to-text transcription, supporting both mobile and desktop video formats.