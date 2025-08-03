// Global variables
let socket;
let player;
let currentRoomId = null;
let isLocalControl = false;
let videoDuration = 0;

// YouTube API
let tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
let firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

// Initialize when YouTube API is ready
function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
        height: '100%',
        width: '100%',
        videoId: '',
        playerVars: {
            'playsinline': 1,
            'controls': 0,
            'modestbranding': 1,
            'rel': 0
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

// Player ready event
function onPlayerReady(event) {
    console.log('YouTube player ready');
    addStatusMessage('YouTube player loaded successfully', 'success');
}

// Player state change event
function onPlayerStateChange(event) {
    if (!socket || !currentRoomId) return;
    
    const currentTime = player.getCurrentTime();
    const isPlaying = event.data === YT.PlayerState.PLAYING;
    
    // Only broadcast if it's a local control
    if (isLocalControl) {
        socket.emit('play-pause', {
            roomId: currentRoomId,
            isPlaying: isPlaying,
            currentTime: currentTime
        });
    }
    
    // Update UI
    updatePlayPauseButton(isPlaying);
    updateTimeDisplay(currentTime);
    
    // Reset local control flag
    setTimeout(() => {
        isLocalControl = false;
    }, 100);
}

// Player error event
function onPlayerError(event) {
    console.error('YouTube player error:', event.data);
    addStatusMessage('Error loading video. Please check the URL.', 'error');
}

// Socket.IO connection
function initializeSocket() {
    socket = io();
    
    socket.on('connect', () => {
        updateConnectionStatus(true);
        addStatusMessage('Connected to server', 'success');
    });
    
    socket.on('disconnect', () => {
        updateConnectionStatus(false);
        addStatusMessage('Disconnected from server', 'error');
    });
    
    socket.on('room-state', (state) => {
        console.log('Received room state:', state);
        if (state.videoId) {
            loadVideoById(state.videoId);
        }
        if (state.currentTime > 0) {
            player.seekTo(state.currentTime, true);
        }
    });
    
    socket.on('video-changed', (data) => {
        console.log('Video changed:', data);
        loadVideoById(data.videoId);
        player.seekTo(data.currentTime, true);
        addStatusMessage('Video changed by another user', 'info');
    });
    
    socket.on('play-pause-update', (data) => {
        console.log('Play/pause update:', data);
        if (data.isPlaying) {
            player.playVideo();
        } else {
            player.pauseVideo();
        }
        player.seekTo(data.currentTime, true);
        updatePlayPauseButton(data.isPlaying);
        updateTimeDisplay(data.currentTime);
        addStatusMessage('Video control updated by another user', 'info');
    });
    
    socket.on('seek-update', (data) => {
        console.log('Seek update:', data);
        player.seekTo(data.currentTime, true);
        updateTimeDisplay(data.currentTime);
        addStatusMessage('Video position updated by another user', 'info');
    });
    
    socket.on('time-sync-update', (data) => {
        console.log('Time sync update:', data);
        player.seekTo(data.currentTime, true);
        updateTimeDisplay(data.currentTime);
    });
    
    socket.on('user-count', (count) => {
        document.getElementById('userCount').textContent = count;
    });
}

// Extract YouTube video ID from URL
function extractVideoId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// Load video by ID
function loadVideoById(videoId) {
    if (player && player.loadVideoById) {
        player.loadVideoById(videoId);
        addStatusMessage(`Loading video: ${videoId}`, 'info');
    }
}

// Update play/pause button
function updatePlayPauseButton(isPlaying) {
    const playIcon = document.getElementById('playIcon');
    if (isPlaying) {
        playIcon.className = 'fas fa-pause';
    } else {
        playIcon.className = 'fas fa-play';
    }
}

// Update time display
function updateTimeDisplay(currentTime) {
    const currentTimeElement = document.getElementById('currentTime');
    const durationElement = document.getElementById('duration');
    const seekBar = document.getElementById('seekBar');
    
    currentTimeElement.textContent = formatTime(currentTime);
    
    if (videoDuration > 0) {
        durationElement.textContent = formatTime(videoDuration);
        const progress = (currentTime / videoDuration) * 100;
        seekBar.value = progress;
    }
}

// Format time in MM:SS
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Update connection status
function updateConnectionStatus(isConnected) {
    const statusIndicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.status-text');
    
    if (isConnected) {
        statusIndicator.className = 'status-indicator online';
        statusText.textContent = 'Connected';
    } else {
        statusIndicator.className = 'status-indicator offline';
        statusText.textContent = 'Disconnected';
    }
}

// Add status message
function addStatusMessage(message, type = 'info') {
    const statusMessages = document.getElementById('statusMessages');
    const messageElement = document.createElement('div');
    messageElement.className = `status-message ${type}`;
    messageElement.textContent = message;
    
    statusMessages.appendChild(messageElement);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.parentNode.removeChild(messageElement);
        }
    }, 5000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    initializeSocket();
    
    // Join room button
    document.getElementById('joinRoom').addEventListener('click', () => {
        const roomId = document.getElementById('roomId').value.trim();
        if (roomId) {
            joinRoom(roomId);
        } else {
            addStatusMessage('Please enter a room ID', 'error');
        }
    });
    
    // Room ID input enter key
    document.getElementById('roomId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const roomId = e.target.value.trim();
            if (roomId) {
                joinRoom(roomId);
            }
        }
    });
    
    // Load video button
    document.getElementById('loadVideo').addEventListener('click', () => {
        const videoUrl = document.getElementById('videoUrl').value.trim();
        if (videoUrl) {
            loadVideo(videoUrl);
        } else {
            addStatusMessage('Please enter a YouTube URL', 'error');
        }
    });
    
    // Video URL input enter key
    document.getElementById('videoUrl').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const videoUrl = e.target.value.trim();
            if (videoUrl) {
                loadVideo(videoUrl);
            }
        }
    });
    
    // Play/pause button
    document.getElementById('playPause').addEventListener('click', () => {
        if (!player || !currentRoomId) return;
        
        isLocalControl = true;
        const state = player.getPlayerState();
        
        if (state === YT.PlayerState.PLAYING) {
            player.pauseVideo();
        } else {
            player.playVideo();
        }
    });
    
    // Seek bar
    document.getElementById('seekBar').addEventListener('input', (e) => {
        if (!player || !currentRoomId) return;
        
        const progress = e.target.value;
        const newTime = (progress / 100) * videoDuration;
        updateTimeDisplay(newTime);
    });
    
    document.getElementById('seekBar').addEventListener('change', (e) => {
        if (!player || !currentRoomId) return;
        
        isLocalControl = true;
        const progress = e.target.value;
        const newTime = (progress / 100) * videoDuration;
        
        socket.emit('seek', {
            roomId: currentRoomId,
            currentTime: newTime
        });
        
        player.seekTo(newTime, true);
    });
    
    // Sync button
    document.getElementById('sync').addEventListener('click', () => {
        if (!player || !currentRoomId) return;
        
        const currentTime = player.getCurrentTime();
        socket.emit('time-sync', {
            roomId: currentRoomId,
            currentTime: currentTime
        });
        
        addStatusMessage('Time synchronized', 'success');
    });
    
    // Leave room button
    document.getElementById('leaveRoom').addEventListener('click', () => {
        leaveRoom();
    });
});

// Join room function
function joinRoom(roomId) {
    if (!socket) {
        addStatusMessage('Not connected to server', 'error');
        return;
    }
    
    currentRoomId = roomId;
    socket.emit('join-room', roomId);
    
    // Update UI
    document.getElementById('roomSetup').style.display = 'none';
    document.getElementById('videoSection').style.display = 'block';
    document.getElementById('currentRoomId').textContent = roomId;
    
    addStatusMessage(`Joined room: ${roomId}`, 'success');
}

// Leave room function
function leaveRoom() {
    if (currentRoomId) {
        currentRoomId = null;
        
        // Update UI
        document.getElementById('roomSetup').style.display = 'flex';
        document.getElementById('videoSection').style.display = 'none';
        document.getElementById('roomId').value = '';
        document.getElementById('videoUrl').value = '';
        
        addStatusMessage('Left room', 'info');
    }
}

// Load video function
function loadVideo(url) {
    const videoId = extractVideoId(url);
    if (!videoId) {
        addStatusMessage('Invalid YouTube URL', 'error');
        return;
    }
    
    if (!currentRoomId) {
        addStatusMessage('Please join a room first', 'error');
        return;
    }
    
    // Emit video change to server
    socket.emit('change-video', {
        roomId: currentRoomId,
        videoId: videoId
    });
    
    // Load video locally
    loadVideoById(videoId);
}

// Periodic time sync
setInterval(() => {
    if (player && currentRoomId && socket) {
        const currentTime = player.getCurrentTime();
        if (currentTime > 0) {
            videoDuration = player.getDuration();
            updateTimeDisplay(currentTime);
        }
    }
}, 1000); 