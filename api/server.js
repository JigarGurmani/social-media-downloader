// Mock API Server for SocialMediaDL
// This is a simulation of what a real backend would look like

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3001;

// Import CAPTCHA validation
const { CaptchaValidator, cloudflareSecurityHeaders, RateLimiter } = require('./captcha');

// Initialize CAPTCHA validator and rate limiter
const captchaValidator = new CaptchaValidator();
const rateLimiter = new RateLimiter();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));
app.use(cloudflareSecurityHeaders); // Add Cloudflare security headers

// Mock database of supported platforms
const supportedPlatforms = [
    'tiktok.com',
    'instagram.com',
    'youtube.com',
    'youtu.be',
    'facebook.com',
    'fb.com',
    'twitter.com',
    'x.com',
    'pinterest.com'
];

// Helper function to validate URL
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Helper function to detect platform
function detectPlatform(url) {
    if (url.includes('tiktok.com')) return 'TikTok';
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
    if (url.includes('facebook.com') || url.includes('fb.com')) return 'Facebook';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
    if (url.includes('pinterest.com')) return 'Pinterest';
    return 'Social Media';
}

// Helper function to simulate video processing
function processVideo(url, options) {
    // In a real implementation, this would:
    // 1. Fetch the video from the platform's API
    // 2. Extract the video data
    // 3. Remove watermarks if requested
    // 4. Convert to requested format/quality
    // 5. Return a download link
    
    const platform = detectPlatform(url);
    const quality = options.quality || 'hd';
    const format = options.format || 'mp4';
    
    // Simulate processing time
    const processingTime = Math.floor(Math.random() * 3000) + 1000; // 1-4 seconds
    
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate success/failure
            const success = Math.random() > 0.1; // 90% success rate
            
            if (success) {
                resolve({
                    success: true,
                    platform: platform,
                    videoUrl: url,
                    downloadUrl: `https://api.socialmediadl.example.com/downloads/${Date.now()}.${format}`,
                    title: `Video from ${platform}`,
                    duration: `${Math.floor(Math.random() * 5)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                    quality: quality,
                    format: format,
                    fileSize: `${Math.floor(Math.random() * 50) + 5} MB`
                });
            } else {
                resolve({
                    success: false,
                    error: 'Failed to process video. The video may be private or unavailable.'
                });
            }
        }, processingTime);
    });
}

// API endpoint for video downloading with CAPTCHA validation and rate limiting
app.post('/api/download', rateLimiter.rateLimitMiddleware(), captchaValidator.captchaMiddleware(), async (req, res) => {
    try {
        const { url, quality, format } = req.body;
        
        // Validate input
        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'URL is required'
            });
        }
        
        if (!isValidUrl(url)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid URL format'
            });
        }
        
        // Check if platform is supported
        const isSupported = supportedPlatforms.some(platform => url.includes(platform));
        if (!isSupported) {
            return res.status(400).json({
                success: false,
                error: 'Unsupported platform'
            });
        }
        
        // Process the video (simulation)
        const result = await processVideo(url, { quality, format });
        
        // Return result
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`SocialMediaDL API server is running on http://localhost:${PORT}`);
    console.log(`API endpoint: http://localhost:${PORT}/api/download`);
});

module.exports = app;