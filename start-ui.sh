#!/bin/bash

# Start Video Subtitle Generator Web UI
# Usage: ./start-ui.sh

echo "🚀 Starting Video Subtitle Generator Web UI..."

# Ensure we're in the correct directory
cd "$(dirname "$0")/web-ui"

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start service
echo "🌐 Starting web server..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎬 Video Subtitle Generator Started"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌍 Web Interface: http://localhost:3000"
echo "📱 Open the above address in your browser to start using"
echo ""
echo "💡 Instructions:"
echo "  1. Drag video files to the webpage"
echo "  2. Automatically generate TikTok-style subtitles"
echo "  3. Download the subtitled video"
echo ""
echo "⏹️  Press Ctrl+C to stop the service"
echo ""

npm start