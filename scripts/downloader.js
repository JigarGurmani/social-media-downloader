// Video Downloader Service for SocialMediaDL
class VideoDownloader {
    constructor() {
        this.apiEndpoint = '/api/download'; // API endpoint for video downloading
        this.supportedPlatforms = [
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
    }

    // Validate if the URL is from a supported platform
    isSupportedPlatform(url) {
        return this.supportedPlatforms.some(platform => url.includes(platform));
    }

    // Detect platform from URL
    detectPlatform(url) {
        if (url.includes('tiktok.com')) return 'TikTok';
        if (url.includes('instagram.com')) return 'Instagram';
        if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
        if (url.includes('facebook.com') || url.includes('fb.com')) return 'Facebook';
        if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
        if (url.includes('pinterest.com')) return 'Pinterest';
        return 'Social Media';
    }

    // Download video from API
    async downloadVideo(url, options = {}) {
        try {
            // Validate URL
            if (!this.isValidUrl(url)) {
                throw new Error('Invalid URL provided');
            }

            // Check if platform is supported
            if (!this.isSupportedPlatform(url)) {
                throw new Error('Unsupported platform');
            }

            // Make API request to download video
            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    url: url,
                    quality: options.quality || 'hd',
                    format: options.format || 'mp4'
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `API request failed with status ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Failed to connect to the download service. Please try again later.');
            }
            throw new Error(`Download failed: ${error.message}`);
        }
    }

    // Validate URL format
    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Trigger browser download
    triggerDownload(downloadUrl, filename) {
        // Create a temporary link element
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename || 'video.mp4';
        link.style.display = 'none';
        
        // Add to document, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Process download (main function that would be called)
    async processDownload(url, options = {}) {
        try {
            // Show loading state in UI
            this.updateUIState('loading');
            
            // Request download from API
            const result = await this.downloadVideo(url, options);
            
            if (result.success) {
                // In a real implementation, you would trigger the actual download
                // this.triggerDownload(result.downloadUrl, `${result.platform}_video.${result.format}`);
                
                // For demonstration, we'll just show the result
                this.updateUIState('success', result);
                return result;
            } else {
                throw new Error(result.error || 'Download failed');
            }
        } catch (error) {
            this.updateUIState('error', { message: error.message });
            throw error;
        }
    }

    // Update UI based on download state
    updateUIState(state, data = null) {
        // This would update the UI in a real implementation
        switch (state) {
            case 'loading':
                console.log('Download in progress...');
                break;
            case 'success':
                console.log('Download successful:', data);
                break;
            case 'error':
                console.error('Download failed:', data.message);
                break;
        }
    }
}

// Initialize the downloader
const videoDownloader = new VideoDownloader();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VideoDownloader;
}

// Also make it available globally
window.VideoDownloader = VideoDownloader;
window.videoDownloader = videoDownloader;