# 🎬 Video Subtitle Generator

Automatically generate TikTok-style animated subtitles for videos using Whisper.cpp speech-to-text and Remotion rendering.

![Video Subtitle Generator](https://img.shields.io/badge/Video-Subtitle%20Generator-blue?style=for-the-badge&logo=video&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)

## ✨ Features

- 🎙️ **Automatic Speech Recognition** - Uses Whisper.cpp for accurate transcription
- 🎨 **TikTok-Style Animations** - Word-by-word animated subtitles with spring effects
- 🌐 **Web UI Interface** - Drag and drop videos for easy processing
- 📱 **Command Line Tools** - Batch processing capabilities
- 🎬 **Professional Output** - High-quality video rendering with Remotion
- 🔄 **Multiple Formats** - Supports .mp4, .mov, .mkv, .webm files
- 📺 **Flexible Aspect Ratios** - Both 16:9 (YouTube) and 9:16 (TikTok) formats

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/happyywang/VideoSubtitleGenerator.git
cd VideoSubtitleGenerator
```

### 2. Install Dependencies
```bash
npm install
cd web-ui && npm install && cd ..
```

### 3. Start the Web UI
```bash
./start-ui.sh
```
Then open http://localhost:3000 in your browser.

### 4. Or Use Command Line
```bash
./process-video.sh input.mp4 output.mp4
```

## 🖥️ Web Interface

The web interface provides a modern, intuitive way to process videos:

- **Drag & Drop**: Simply drag video files onto the interface
- **Real-time Progress**: Live progress updates during processing
- **Preview & Download**: Preview results and download subtitled videos
- **Automatic Cleanup**: Temporary files are cleaned up automatically

## 🛠️ Command Line Usage

For batch processing or integration into workflows:

```bash
# Process a single video
./process-video.sh /path/to/video.mp4 subtitled-output.mp4

# The script will:
# 1. Generate subtitles using Whisper.cpp
# 2. Configure Remotion project
# 3. Render final video with animated subtitles
# 4. Clean up temporary files
```

## 📁 Project Structure

```
VideoSubtitleGenerator/
├── src/                    # Remotion React components
│   ├── CaptionedVideo/    # Main video + subtitle components
│   ├── Root.tsx          # Remotion composition configuration
│   └── load-font.ts      # Custom font loading
├── web-ui/               # Web interface
│   ├── index.html        # Frontend UI
│   ├── server.mjs        # Express backend
│   └── package.json      # Web UI dependencies
├── public/               # Video files and assets
├── process-video.sh      # Command line processing script
├── auto-process.mjs      # Automated rendering script
├── sub.mjs              # Subtitle generation script
└── start-ui.sh          # Web UI launcher
```

## 🎨 Customization

### Video Format
Edit `src/Root.tsx` to change output format:
```typescript
// For YouTube (16:9)
width={1920}
height={1080}

// For TikTok (9:16)  
width={1080}
height={1920}
```

### Subtitle Styling
Modify `src/CaptionedVideo/Page.tsx` for custom styling:
- Colors, fonts, positioning
- Animation timing and effects
- Text styling and shadows

### Caption Timing
Adjust in `src/CaptionedVideo/index.tsx`:
```typescript
const SWITCH_CAPTIONS_EVERY_MS = 1200; // Milliseconds per caption
```

## 🔧 Configuration Files

- **`whisper-config.mjs`** - Whisper.cpp model and language settings
- **`remotion.config.ts`** - Video rendering configuration
- **`package.json`** - Project dependencies and scripts

## 📋 Requirements

- **Node.js** 18+ 
- **FFmpeg** (automatically handled by Remotion)
- **Git** (for cloning)
- **10GB+ free space** (for Whisper models and processing)

## 🎯 Supported Video Formats

**Input**: .mp4, .mov, .mkv, .webm  
**Output**: .mp4 with embedded animated subtitles

## 🔍 How It Works

1. **Audio Extraction** - FFmpeg extracts audio at 16kHz
2. **Speech Recognition** - Whisper.cpp generates word-level timestamps
3. **Caption Formatting** - Converts to Remotion-compatible format
4. **Video Rendering** - Remotion renders video with animated subtitles
5. **Output Generation** - Final MP4 with embedded captions

## 🚨 Troubleshooting

### Subtitle Generation Issues
```bash
# Delete old caption files and regenerate
rm -f public/your-video.json public/your-video.wav
node sub.mjs public/your-video.mp4
```

### Whisper Installation Problems
```bash
# Remove corrupted installation
rm -rf whisper.cpp
# Run script again - it will reinstall automatically
./process-video.sh your-video.mp4 output.mp4
```

### Memory Issues
- Ensure 8GB+ RAM available for large video files
- Use smaller video files for testing
- Check available disk space (models require ~1-5GB)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **[Whisper.cpp](https://github.com/ggerganov/whisper.cpp)** - Speech recognition
- **[Remotion](https://www.remotion.dev/)** - Video rendering framework
- **[@remotion/captions](https://www.remotion.dev/docs/captions)** - Caption utilities
- **[Express.js](https://expressjs.com/)** - Web server framework

## 📞 Support

- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/happyywang/VideoSubtitleGenerator/issues)
- 💡 **Feature Requests**: [GitHub Discussions](https://github.com/happyywang/VideoSubtitleGenerator/discussions)
- 📧 **Email**: yan.wang.dresden@gmail.com

---

⭐ **Star this repository if it helped you!**
