# SocialMediaDL - Social Media Video Downloader

A complete solution for downloading videos from TikTok, Instagram, YouTube, Facebook, and other social media platforms without watermarks.

## Features

- **Multi-Platform Support**: Download videos from TikTok, Instagram, YouTube, Facebook, Twitter, Pinterest, and more
- **No Watermarks**: Download clean videos without any watermarks or logos
- **High Quality**: Preserve original video quality up to 4K resolution
- **Mobile Friendly**: Fully responsive design that works on all devices
- **Fast & Secure**: Optimized for speed and user privacy
- **100% Free**: No hidden fees or premium requirements

## Project Structure

```
socialmediadl/
├── api/                 # Backend API simulation
│   └── server.js        # API server implementation
├── scripts/             # Frontend JavaScript files
│   ├── main.js          # Main frontend logic
│   └── downloader.js    # Video downloader service
├── styles/              # CSS stylesheets
│   └── main.css         # Main stylesheet
├── index.html           # Main HTML file
├── package.json         # Node.js dependencies and scripts
└── README.md            # This file
```

## How to Run

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation
1. Open a terminal in the project root directory
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application
You can run the application in different modes:

1. **Run the main website server**:
   ```bash
   npm start
   ```
   This will start the website on `http://localhost:3000`

2. **Run the API server**:
   ```bash
   npm run api
   ```
   This will start the API server on `http://localhost:3001`

3. **Run both servers simultaneously** (recommended for development):
   Open two terminal windows:
   
   Terminal 1:
   ```bash
   npm start
   ```
   
   Terminal 2:
   ```bash
   npm run api
   ```

### Using the Application
1. Open your browser and go to `http://localhost:3000`
2. Paste a video URL from any supported platform (TikTok, Instagram, YouTube, etc.)
3. Click the "Download" button
4. Wait for the processing to complete
5. Click "Download Now" to get your video

## How It Works

### Frontend (Client-Side)
The frontend is built with vanilla JavaScript and provides a user-friendly interface for:
- Entering video URLs
- Selecting download options
- Displaying download progress and results

### Backend (Server-Side)
The backend API handles the actual video processing:
1. Validates the provided URL
2. Identifies the platform
3. Fetches video data from the platform
4. Processes the video (removes watermarks, converts formats)
5. Returns a download link

### Supported Platforms
- TikTok
- Instagram (Reels, Stories)
- YouTube (Videos, Shorts)
- Facebook
- Twitter
- Pinterest
- And more platforms coming soon

## Customization

### Changing Colors
Modify the CSS variables in `styles/main.css`:
```css
:root {
    --primary-color: #6a5af9;
    --secondary-color: #d61a7c;
    --accent-color: #4caf50;
    --dark-color: #1a1a2e;
    --light-color: #f8f9fa;
    --gray-color: #6c757d;
}
```

### Adding New Platforms
1. Add the platform domain to the `supportedPlatforms` array in `api/server.js`
2. Add platform detection logic in the `detectPlatform` function
3. Add platform-specific processing logic

## Deployment

### Deploying to Production
1. Build the frontend (if using a build process)
2. Deploy the backend API to a server or cloud platform
3. Deploy the frontend files to a static hosting service
4. Configure the API endpoint in `scripts/downloader.js`

### Environment Variables
Set the following environment variables for production:
- `PORT`: Port number for the server (default: 3001)
- `API_ENDPOINT`: URL of the backend API (default: '/api/download')

## Legal Disclaimer

This website does not host any videos on its servers. All videos are downloaded directly from their respective sources. Users are responsible for ensuring they have the right to download and use the content they download. This service is provided "as is" without warranties of any kind.

## Support

For issues, suggestions, or contributions, please open an issue on the repository or contact the maintainers.