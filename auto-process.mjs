import { execSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import path from "path";

// Get information from command line arguments
const [, , inputFilename, inputNameNoExt, outputVideo] = process.argv;

if (!inputFilename || !inputNameNoExt || !outputVideo) {
  console.error("Error: Missing required parameters");
  console.error("Usage: node auto-process.mjs <input_filename> <filename_no_ext> <output_file_path>");
  process.exit(1);
}

console.log(`📝 Configuring project to process: ${inputFilename}`);

// Read current Root.tsx file
const rootTsxPath = path.join(process.cwd(), "src", "Root.tsx");
let rootContent = readFileSync(rootTsxPath, "utf-8");

// Create new Root.tsx content, dynamically set video file
const newRootContent = `import { Composition, staticFile } from "remotion";
import {
  CaptionedVideo,
  calculateCaptionedVideoMetadata,
  captionedVideoSchema,
} from "./CaptionedVideo";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CaptionedVideo"
      component={CaptionedVideo}
      calculateMetadata={calculateCaptionedVideoMetadata}
      schema={captionedVideoSchema}
      width={1920}
      height={1080}
      defaultProps={{
        src: staticFile("${inputFilename}"),
        videoName: "${inputNameNoExt}",
      }}
    />
  );
};
`;

// Backup original file
const backupContent = rootContent;

try {
  // Update Root.tsx
  console.log("📝 Updating Remotion configuration...");
  writeFileSync(rootTsxPath, newRootContent);

  // Render video
  console.log("🎬 Starting video rendering...");
  console.log("This may take a few minutes, please be patient...");
  
  const renderCommand = `npx remotion render CaptionedVideo "${outputVideo}"`;
  console.log(`Executing command: ${renderCommand}`);
  
  execSync(renderCommand, { 
    stdio: "inherit",
    cwd: process.cwd()
  });

  console.log(`✅ Video rendering complete: ${outputVideo}`);

} catch (error) {
  console.error("❌ Error occurred during rendering:", error.message);
  
  // Restore original file
  console.log("🔄 Restoring original configuration file...");
  writeFileSync(rootTsxPath, backupContent);
  
  process.exit(1);
} finally {
  // Restore original file
  console.log("🔄 Restoring original configuration file...");
  writeFileSync(rootTsxPath, backupContent);
}

console.log("🎉 Processing complete!");