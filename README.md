# 🎬 Synchronized YouTube Stream

A real-time synchronized YouTube video streaming web application that allows multiple users to watch YouTube videos together across different devices with synchronized controls.

## ✨ Features

- **Real-time Synchronization**: Watch YouTube videos with friends in real-time
- **Synchronized Controls**: Play, pause, and seek controls are synchronized across all devices
- **Room-based System**: Create or join rooms to watch videos together
- **Modern UI**: Beautiful, responsive design that works on all devices
- **Live User Count**: See how many people are in your room
- **Connection Status**: Real-time connection status indicator
- **Cross-platform**: Works on desktop, tablet, and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. **Navigate to the utilities directory**:
   ```bash
   cd "/Users/mayurgalande/Mayur's Workspace/Projects/VATSALA/PROD_WEBSITE/vatsala-website/utilities"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000`

## 📱 How to Use

### For the First User (Host):

1. **Enter a Room ID**: Type a unique room name (e.g., "movie-night", "gaming-session")
2. **Click "Join Room"**: This creates the room and joins you
3. **Paste YouTube URL**: Copy a YouTube video URL and paste it in the input field
4. **Click "Load Video"**: The video will load for everyone in the room
5. **Share Room ID**: Share the room ID with friends so they can join

### For Other Users:

1. **Enter the Room ID**: Use the same room ID shared by the host
2. **Click "Join Room"**: You'll join the existing room
3. **Watch Together**: The video will automatically sync with everyone else

### Controls:

- **Play/Pause**: Click the play/pause button to control playback
- **Seek Bar**: Drag the progress bar to jump to different parts of the video
- **Sync Button**: Manually sync your video position with others
- **Leave Room**: Click to leave the current room

## 🔧 Technical Details

### Architecture

- **Backend**: Node.js with Express.js
- **Real-time Communication**: Socket.IO
- **Frontend**: Vanilla JavaScript with YouTube IFrame API
- **Styling**: Modern CSS with responsive design

### Key Components

- `server.js`: Main server file handling Socket.IO connections and room management
- `public/index.html`: Main HTML interface
- `public/script.js`: Client-side JavaScript for YouTube player integration
- `public/styles.css`: Modern, responsive CSS styling

### Room Management

- Rooms are created automatically when the first user joins
- Each room maintains its own video state and user list
- Rooms are automatically cleaned up when all users leave
- Multiple rooms can exist simultaneously

### Synchronization Features

- **Play/Pause Sync**: When one user plays/pauses, all users sync
- **Seek Sync**: When one user seeks, all users jump to the same position
- **Video Change Sync**: When one user loads a new video, all users get the new video
- **Time Sync**: Manual sync button to align video positions

## 🌐 Deployment

### Local Development

```bash
npm run dev  # Uses nodemon for auto-restart
```

### Production Deployment

1. **Set environment variables**:
   ```bash
   export PORT=3000  # or your preferred port
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **For production deployment**, consider:
   - Using a process manager like PM2
   - Setting up a reverse proxy with Nginx
   - Using HTTPS for secure connections
   - Implementing rate limiting and security measures

## 🔒 Security Considerations

- The application currently allows any user to join any room
- Consider implementing authentication for production use
- YouTube API usage is subject to YouTube's terms of service
- Implement rate limiting for production deployments

## 🐛 Troubleshooting

### Common Issues

1. **"Not connected to server"**:
   - Check if the server is running
   - Verify the port number
   - Check firewall settings

2. **"Invalid YouTube URL"**:
   - Make sure you're using a valid YouTube video URL
   - Supported formats: `https://www.youtube.com/watch?v=VIDEO_ID`

3. **Video not loading**:
   - Check your internet connection
   - Verify the YouTube video is available in your region
   - Try a different video URL

4. **Controls not syncing**:
   - Check if you're in the same room
   - Verify your connection status
   - Try refreshing the page

### Debug Mode

Open browser developer tools (F12) to see detailed console logs for debugging.

## 📝 API Endpoints

- `GET /`: Main application page
- `GET /api/rooms`: List all active rooms
- `GET /api/rooms/:roomId`: Get room information

## 🤝 Contributing

Feel free to contribute to this project by:
- Reporting bugs
- Suggesting new features
- Submitting pull requests
- Improving documentation

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- YouTube IFrame API for video embedding
- Socket.IO for real-time communication
- Font Awesome for icons
- The Vatsala team for the initial concept

---

**Made with ❤️ by the Vatsala Team** 