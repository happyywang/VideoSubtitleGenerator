#!/bin/bash

# Automated Video Subtitle Processing Script
# Usage: ./process-video.sh input.mp4 output.mp4

set -e  # Exit immediately on error

# Check parameters
if [ $# -ne 2 ]; then
    echo "Usage: ./process-video.sh <input_video_file> <output_video_file>"
    echo "Example: ./process-video.sh /path/to/video.mp4 captioned-output.mp4"
    exit 1
fi

INPUT_VIDEO="$1"
OUTPUT_VIDEO="$2"

# Check if input file exists
if [ ! -f "$INPUT_VIDEO" ]; then
    echo "Error: Input file '$INPUT_VIDEO' does not exist"
    exit 1
fi

# Get absolute path and filename of input file
INPUT_ABS=$(realpath "$INPUT_VIDEO")
INPUT_FILENAME=$(basename "$INPUT_VIDEO")
INPUT_NAME_NO_EXT="${INPUT_FILENAME%.*}"

echo "🎬 Starting video processing: $INPUT_FILENAME"
echo "📁 Input file: $INPUT_ABS"
echo "📁 Output file: $OUTPUT_VIDEO"

# Ensure we're in the project directory
cd "$(dirname "$0")"
PROJECT_DIR=$(pwd)

echo "📂 Project directory: $PROJECT_DIR"

# Copy video to public directory
echo "📋 Copying video file to project..."
cp "$INPUT_ABS" "public/$INPUT_FILENAME"

# Generate subtitle files
echo "🎙️ Generating subtitle files..."
node sub.mjs "public/$INPUT_FILENAME"

# Check if subtitle file was generated successfully
SUBTITLE_FILE="public/${INPUT_NAME_NO_EXT}.json"
if [ ! -f "$SUBTITLE_FILE" ]; then
    echo "❌ Error: Subtitle file generation failed"
    exit 1
fi

echo "✅ Subtitle file generated successfully: $SUBTITLE_FILE"

# Call Node.js script to update configuration and render
echo "🎨 Configuring project and rendering video..."
node auto-process.mjs "$INPUT_FILENAME" "$INPUT_NAME_NO_EXT" "$OUTPUT_VIDEO"

# Clean up temporary files
echo "🧹 Cleaning temporary files..."
rm -f "public/$INPUT_FILENAME"
rm -f "$SUBTITLE_FILE"
rm -f "public/${INPUT_NAME_NO_EXT}.wav"

echo "🎉 Complete! Subtitled video saved to: $OUTPUT_VIDEO"