import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync, spawn } from 'node:child_process';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Create necessary directories
const uploadsDir = path.join(__dirname, 'uploads');
const outputsDir = path.join(__dirname, 'outputs');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(outputsDir)) {
    fs.mkdirSync(outputsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = uuidv4() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /\.(mp4|mov|mkv|webm)$/i;
        if (allowedTypes.test(file.originalname)) {
            cb(null, true);
        } else {
            cb(new Error('Only .mp4, .mov, .mkv, .webm video formats are supported'));
        }
    }
});

// Static file service
app.use(express.static(__dirname));

// API endpoint for video processing
app.post('/api/process-video', upload.single('video'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    // Set up Server-Sent Events
    res.writeHead(200, {
        'Content-Type': 'text/plain',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
    });

    const inputPath = req.file.path;
    const outputFilename = `captioned_${req.file.filename}`;
    const outputPath = path.join(outputsDir, outputFilename);

    try {
        res.write(`data: ${JSON.stringify({ progress: 20, status: 'Preparing to process video...' })}\n\n`);

        // Switch to project root directory
        const projectRoot = path.join(__dirname, '..');
        process.chdir(projectRoot);

        res.write(`data: ${JSON.stringify({ progress: 30, status: 'Generating subtitle files...' })}\n\n`);

        // Run automated processing script
        const processScript = path.join(projectRoot, 'process-video.sh');
        
        // Use spawn to get real-time output
        const child = spawn('bash', [processScript, inputPath, outputPath], {
            stdio: ['ignore', 'pipe', 'pipe'],
            cwd: projectRoot
        });

        let progress = 30;
        const progressIncrement = 60 / 100; // Remaining 70% progress

        child.stdout.on('data', (data) => {
            const output = data.toString();
            console.log('Process output:', output);
            
            // Update progress based on output
            if (output.includes('Generating subtitles') || output.includes('🎙️')) {
                progress = 40;
                res.write(`data: ${JSON.stringify({ progress, status: '🎙️ Generating subtitle files...' })}\n\n`);
            } else if (output.includes('Configuring project') || output.includes('🎨')) {
                progress = 50;
                res.write(`data: ${JSON.stringify({ progress, status: '🎨 Configuring project and rendering video...' })}\n\n`);
            } else if (output.includes('Rendered')) {
                // Parse progress from Remotion render output
                const match = output.match(/Rendered (\d+)\/(\d+)/);
                if (match) {
                    const rendered = parseInt(match[1]);
                    const total = parseInt(match[2]);
                    const renderProgress = Math.floor((rendered / total) * 40); // Rendering takes 40% of progress
                    progress = 50 + renderProgress;
                    res.write(`data: ${JSON.stringify({ 
                        progress: Math.min(progress, 90), 
                        status: `🎬 Rendering video... ${rendered}/${total} frames` 
                    })}\n\n`);
                }
            } else if (output.includes('Cleaning temporary') || output.includes('🧹')) {
                progress = 95;
                res.write(`data: ${JSON.stringify({ progress, status: '🧹 Cleaning temporary files...' })}\n\n`);
            }
        });

        child.stderr.on('data', (data) => {
            const error = data.toString();
            console.error('Process error:', error);
            
            // Some stderr output is actually normal progress information
            if (!error.includes('Error') && !error.includes('error')) {
                if (error.includes('Rendered')) {
                    const match = error.match(/Rendered (\d+)\/(\d+)/);
                    if (match) {
                        const rendered = parseInt(match[1]);
                        const total = parseInt(match[2]);
                        const renderProgress = Math.floor((rendered / total) * 40);
                        progress = 50 + renderProgress;
                        res.write(`data: ${JSON.stringify({ 
                            progress: Math.min(progress, 90), 
                            status: `🎬 Rendering video... ${rendered}/${total} frames` 
                        })}\n\n`);
                    }
                }
            }
        });

        child.on('close', (code) => {
            if (code === 0) {
                // Check if output file exists
                if (fs.existsSync(outputPath)) {
                    res.write(`data: ${JSON.stringify({ 
                        progress: 100, 
                        status: '✅ Processing complete!', 
                        complete: true,
                        outputPath: outputFilename 
                    })}\n\n`);
                } else {
                    res.write(`data: ${JSON.stringify({ error: 'Output file not found, processing may have failed' })}\n\n`);
                }
            } else {
                res.write(`data: ${JSON.stringify({ error: `Processing failed with exit code: ${code}` })}\n\n`);
            }
            
            // Clean up uploaded temporary file
            try {
                fs.unlinkSync(inputPath);
            } catch (e) {
                console.error('Failed to clean up temporary file:', e);
            }
            
            res.end();
        });

        child.on('error', (err) => {
            console.error('Child process error:', err);
            res.write(`data: ${JSON.stringify({ error: `Processing error: ${err.message}` })}\n\n`);
            res.end();
        });

    } catch (error) {
        console.error('Error processing video:', error);
        res.write(`data: ${JSON.stringify({ error: `Processing failed: ${error.message}` })}\n\n`);
        res.end();
        
        // Clean up uploaded file
        try {
            fs.unlinkSync(inputPath);
        } catch (e) {
            console.error('Failed to clean up temporary file:', e);
        }
    }
});

// Download processed videos
app.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(outputsDir, filename);
    
    if (fs.existsSync(filePath)) {
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error('Error downloading file:', err);
                res.status(500).send('Download failed');
            }
        });
    } else {
        res.status(404).send('File not found');
    }
});

// Preview processed videos
app.get('/preview/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(outputsDir, filename);
    
    if (fs.existsSync(filePath)) {
        const stat = fs.statSync(filePath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(filePath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(200, head);
            fs.createReadStream(filePath).pipe(res);
        }
    } else {
        res.status(404).send('File not found');
    }
});

// Cleanup old files timer (runs every hour)
setInterval(() => {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours

    // Clean upload directory
    fs.readdir(uploadsDir, (err, files) => {
        if (err) return;
        
        files.forEach(file => {
            const filePath = path.join(uploadsDir, file);
            fs.stat(filePath, (err, stats) => {
                if (err) return;
                
                if (now - stats.mtime.getTime() > maxAge) {
                    fs.unlink(filePath, (err) => {
                        if (!err) console.log(`Cleaned old upload file: ${file}`);
                    });
                }
            });
        });
    });

    // Clean output directory
    fs.readdir(outputsDir, (err, files) => {
        if (err) return;
        
        files.forEach(file => {
            const filePath = path.join(outputsDir, file);
            fs.stat(filePath, (err, stats) => {
                if (err) return;
                
                if (now - stats.mtime.getTime() > maxAge) {
                    fs.unlink(filePath, (err) => {
                        if (!err) console.log(`Cleaned old output file: ${file}`);
                    });
                }
            });
        });
    });
}, 60 * 60 * 1000); // Run every hour

app.listen(port, () => {
    console.log(`🚀 Video Subtitle Generator service started`);
    console.log(`📱 Web interface: http://localhost:${port}`);
    console.log(`📁 Upload directory: ${uploadsDir}`);
    console.log(`📁 Output directory: ${outputsDir}`);
});

export default app;