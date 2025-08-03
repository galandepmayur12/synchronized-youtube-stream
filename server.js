const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Store active rooms and their states
const rooms = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    
    // Initialize room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        videoId: null,
        isPlaying: false,
        currentTime: 0,
        users: new Set()
      });
    }
    
    const room = rooms.get(roomId);
    room.users.add(socket.id);
    
    // Send current room state to the new user
    socket.emit('room-state', {
      videoId: room.videoId,
      isPlaying: room.isPlaying,
      currentTime: room.currentTime
    });
    
    console.log(`User ${socket.id} joined room ${roomId}`);
    io.to(roomId).emit('user-count', room.users.size);
  });

  // Handle video URL changes
  socket.on('change-video', (data) => {
    const { roomId, videoId } = data;
    const room = rooms.get(roomId);
    
    if (room) {
      room.videoId = videoId;
      room.currentTime = 0;
      room.isPlaying = false;
      
      // Broadcast to all users in the room
      io.to(roomId).emit('video-changed', { videoId, currentTime: 0 });
      console.log(`Video changed to ${videoId} in room ${roomId}`);
    }
  });

  // Handle play/pause
  socket.on('play-pause', (data) => {
    const { roomId, isPlaying, currentTime } = data;
    const room = rooms.get(roomId);
    
    if (room) {
      room.isPlaying = isPlaying;
      room.currentTime = currentTime;
      
      // Broadcast to all other users in the room
      socket.to(roomId).emit('play-pause-update', { isPlaying, currentTime });
      console.log(`Play/Pause: ${isPlaying} at ${currentTime}s in room ${roomId}`);
    }
  });

  // Handle seek
  socket.on('seek', (data) => {
    const { roomId, currentTime } = data;
    const room = rooms.get(roomId);
    
    if (room) {
      room.currentTime = currentTime;
      
      // Broadcast to all other users in the room
      socket.to(roomId).emit('seek-update', { currentTime });
      console.log(`Seek to ${currentTime}s in room ${roomId}`);
    }
  });

  // Handle time sync
  socket.on('time-sync', (data) => {
    const { roomId, currentTime } = data;
    const room = rooms.get(roomId);
    
    if (room) {
      room.currentTime = currentTime;
      
      // Broadcast to all other users in the room
      socket.to(roomId).emit('time-sync-update', { currentTime });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Remove user from all rooms they were in
    rooms.forEach((room, roomId) => {
      if (room.users.has(socket.id)) {
        room.users.delete(socket.id);
        io.to(roomId).emit('user-count', room.users.size);
        
        // Clean up empty rooms
        if (room.users.size === 0) {
          rooms.delete(roomId);
          console.log(`Room ${roomId} deleted (no users left)`);
        }
      }
    });
  });
});

// API Routes
app.get('/api/rooms/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = rooms.get(roomId);
  
  if (room) {
    res.json({
      videoId: room.videoId,
      isPlaying: room.isPlaying,
      currentTime: room.currentTime,
      userCount: room.users.size
    });
  } else {
    res.status(404).json({ error: 'Room not found' });
  }
});

app.get('/api/rooms', (req, res) => {
  const roomList = Array.from(rooms.keys()).map(roomId => ({
    roomId,
    userCount: rooms.get(roomId).users.size
  }));
  res.json(roomList);
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3005;
server.listen(PORT, () => {
  console.log(`🚀 Synchronized YouTube Stream Server running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} in your browser`);
}); 