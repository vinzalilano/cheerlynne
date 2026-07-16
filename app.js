// State Management
let isPlaying = false;
let elapsedMs = 0;
let lastTickTime = null;
let timerInterval = null;

let currentPhotoIndex = 0;
let currentTrackIndex = 0;



// Content Asset Sources
const photos = [
  { src: 'assets/che1.jpg', name: 'Cheerlyynne 1' },
  { src: 'assets/che2.jpg', name: 'Cheerlyynne 2' },
  { src: 'assets/che3.jpg', name: 'Cheerlyynne Double' }
];

const tracks = [
  { src: 'assets/polkka0.mp3', title: 'Ievan Polkka (Classic Loop)' },
  { src: 'assets/polkka1.mp3', title: 'Ievan Polkka (Dynamic Version)' },
  { src: 'assets/polkka2.mp3', title: 'Ievan Polkka (Extended Beat)' }
];

// Default Leaderboard Data
const defaultLeaderboard = [
  { name: 'Orihime', score: 345600000 },  // 4 days
  { name: 'Miku', score: 86400000 },      // 24 hours
  { name: 'Jordan', score: 7200000 },      // 2 hours
  { name: 'Vinz', score: 1800000 },       // 30 mins
  { name: 'Cheer', score: 600000 },        // 10 mins
  { name: 'Loituma', score: 120000 }       // 2 mins
];

// DOM Elements
const audioPlayer = document.getElementById('audio-player');
const audioSource = document.getElementById('audio-source');
const displayPhoto = document.getElementById('display-photo');
const photoFrame = document.getElementById('photo-frame');

// Timer Digits
const valDays = document.getElementById('val-days');
const valHours = document.getElementById('val-hours');
const valMinutes = document.getElementById('val-minutes');
const valSeconds = document.getElementById('val-seconds');
const valMs = document.getElementById('val-ms');

// Audio Interface
const btnPlayPause = document.getElementById('btn-play-pause');
const btnPrevTrack = document.getElementById('btn-prev-track');
const btnNextTrack = document.getElementById('btn-next-track');
const labelTrackTitle = document.getElementById('label-track-title');
const sliderVolume = document.getElementById('slider-volume');
const soundWaveIndicator = document.getElementById('sound-wave-indicator');

// Navigation Interface
const btnPrevPhoto = document.getElementById('btn-prev-photo');
const btnNextPhoto = document.getElementById('btn-next-photo');
const btnLeaderboard = document.getElementById('btn-leaderboard');
const btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');
const sidebarLeaderboard = document.getElementById('sidebar-leaderboard');
const btnSettings = document.getElementById('btn-settings');
const btnCloseInfo = document.getElementById('btn-close-info');
const sidebarInfo = document.getElementById('sidebar-info');

// Overlay & Forms
const startOverlay = document.getElementById('start-overlay');
const btnStart = document.getElementById('btn-start');
const currentScoreText = document.getElementById('current-score-text');
const formSubmitScore = document.getElementById('form-submit-score');
const inputNickname = document.getElementById('input-nickname');
const leaderboardBody = document.getElementById('leaderboard-body');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  setupAudio();
  setupLeaderboard();
  updatePhotoDisplay();
  setupEventListeners();
});

// Setup Initial Audio State
function setupAudio() {
  audioSource.src = tracks[currentTrackIndex].src;
  audioPlayer.load();
  labelTrackTitle.textContent = tracks[currentTrackIndex].title;
  audioPlayer.volume = parseFloat(sliderVolume.value);
}

// Event Listeners Configuration
function setupEventListeners() {
  // Start Button Click (Overlay Bypass)
  btnStart.addEventListener('click', () => {
    startOverlay.classList.remove('active');
    startSpinning();
  });

  // Play Pause Toggle
  btnPlayPause.addEventListener('click', togglePlayState);

  // Audio Navigation
  btnPrevTrack.addEventListener('click', () => changeTrack(-1));
  btnNextTrack.addEventListener('click', () => changeTrack(1));
  sliderVolume.addEventListener('input', (e) => {
    audioPlayer.volume = parseFloat(e.target.value);
  });

  // Photo Navigation
  btnPrevPhoto.addEventListener('click', () => changePhoto(-1));
  btnNextPhoto.addEventListener('click', () => changePhoto(1));

  // Sidebar Toggles
  btnLeaderboard.addEventListener('click', () => {
    sidebarLeaderboard.classList.toggle('active');
    sidebarInfo.classList.remove('active'); // Close info if open
  });
  btnCloseLeaderboard.addEventListener('click', () => {
    sidebarLeaderboard.classList.remove('active');
  });

  btnSettings.addEventListener('click', () => {
    sidebarInfo.classList.toggle('active');
    sidebarLeaderboard.classList.remove('active'); // Close leaderboard if open
  });
  btnCloseInfo.addEventListener('click', () => {
    sidebarInfo.classList.remove('active');
  });

  // Close sidebars on clicking outside
  document.addEventListener('click', (e) => {
    if (!sidebarLeaderboard.contains(e.target) && e.target !== btnLeaderboard && !btnLeaderboard.contains(e.target)) {
      sidebarLeaderboard.classList.remove('active');
    }
    if (!sidebarInfo.contains(e.target) && e.target !== btnSettings && !btnSettings.contains(e.target)) {
      sidebarInfo.classList.remove('active');
    }
  });

  // Submit High Score Form
  formSubmitScore.addEventListener('submit', handleScoreSubmit);

  // Keyboard Shortcuts (Space to play/pause, Left/Right for photos)
  document.addEventListener('keydown', (e) => {
    // Prevent spacebar scrolling when not typing in text field
    if (e.code === 'Space' && document.activeElement !== inputNickname) {
      e.preventDefault();
      togglePlayState();
    }
    if (e.code === 'ArrowLeft' && document.activeElement !== inputNickname) {
      changePhoto(-1);
    }
    if (e.code === 'ArrowRight' && document.activeElement !== inputNickname) {
      changePhoto(1);
    }
  });
}

// Start Playback & Timer
function startSpinning() {
  audioPlayer.play()
    .then(() => {
      isPlaying = true;
      photoFrame.classList.add('spinning-active');
      btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
      lastTickTime = Date.now();
      timerInterval = setInterval(updateTimer, 33); // Run at ~30 FPS for smooth ms display
    })
    .catch((err) => {
      console.warn("Autoplay blocked by browser. Interaction required.", err);
    });
}

// Stop Playback & Timer
function stopSpinning() {
  audioPlayer.pause();
  isPlaying = false;
  photoFrame.classList.remove('spinning-active');
  btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i>';
  clearInterval(timerInterval);
  timerInterval = null;
  lastTickTime = null;
}

// Play / Pause Toggle Function
function togglePlayState() {
  if (isPlaying) {
    stopSpinning();
  } else {
    startSpinning();
  }
}

// Change Audio Tracks
function changeTrack(direction) {
  currentTrackIndex = (currentTrackIndex + direction + tracks.length) % tracks.length;
  
  const wasPlaying = isPlaying;
  if (wasPlaying) stopSpinning();
  
  audioPlayer.src = tracks[currentTrackIndex].src;
  audioPlayer.load();
  labelTrackTitle.textContent = tracks[currentTrackIndex].title;
  
  if (wasPlaying) {
    startSpinning();
  }
}

// Change Display Photo
function changePhoto(direction) {
  currentPhotoIndex = (currentPhotoIndex + direction + photos.length) % photos.length;
  updatePhotoDisplay();
}

// Update Photo
function updatePhotoDisplay() {
  const photo = photos[currentPhotoIndex];
  displayPhoto.src = photo.src;
  displayPhoto.alt = photo.name;
}

// Timer Loop Tick Handler
function updateTimer() {
  if (!isPlaying) return;
  
  const now = Date.now();
  const delta = now - lastTickTime;
  elapsedMs += delta;
  lastTickTime = now;
  
  renderTimerDisplay();
}

// Render Timer Data to Digital Screen
function renderTimerDisplay() {
  const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((elapsedMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);
  const ms = Math.floor(elapsedMs % 1000);
  
  valDays.textContent = days.toString().padStart(2, '0');
  valHours.textContent = hours.toString().padStart(2, '0');
  valMinutes.textContent = minutes.toString().padStart(2, '0');
  valSeconds.textContent = seconds.toString().padStart(2, '0');
  valMs.textContent = ms.toString().padStart(3, '0');
  
  // Format score preview inside leaderboard submit card
  const totalSeconds = (elapsedMs / 1000).toFixed(2);
  currentScoreText.textContent = `${totalSeconds}s`;
}

// Setup & Load Leaderboard from Local Storage
function setupLeaderboard() {
  let scores = localStorage.getItem('leekspin_scores');
  if (!scores) {
    localStorage.setItem('leekspin_scores', JSON.stringify(defaultLeaderboard));
    scores = defaultLeaderboard;
  } else {
    scores = JSON.parse(scores);
  }
  
  renderLeaderboardTable(scores);
}

// Render Scores inside the Sidebar Table
function renderLeaderboardTable(scores) {
  // Sort scores descending (longest time spun first)
  scores.sort((a, b) => b.score - a.score);
  
  leaderboardBody.innerHTML = '';
  
  scores.forEach((entry, index) => {
    const row = document.createElement('tr');
    
    // Add custom class if it matches user's current session score submission
    if (entry.isCurrentSession) {
      row.classList.add('highlight');
    }
    
    let rankBadgeClass = 'rank-other';
    if (index === 0) rankBadgeClass = 'rank-1';
    else if (index === 1) rankBadgeClass = 'rank-2';
    else if (index === 2) rankBadgeClass = 'rank-3';
    
    row.innerHTML = `
      <td><span class="rank-badge ${rankBadgeClass}">${index + 1}</span></td>
      <td>${escapeHTML(entry.name)}</td>
      <td>${formatTimeCompact(entry.score)}</td>
    `;
    
    leaderboardBody.appendChild(row);
  });
}

// Handle Nickname Submission for High Score
function handleScoreSubmit(e) {
  e.preventDefault();
  
  const nickname = inputNickname.value.trim().substring(0, 8);
  if (!nickname) return;
  
  let scores = JSON.parse(localStorage.getItem('leekspin_scores') || '[]');
  
  // Clean up previous current-session markers
  scores = scores.map(s => ({ ...s, isCurrentSession: false }));
  
  // Insert new high score
  scores.push({
    name: nickname,
    score: elapsedMs,
    isCurrentSession: true
  });
  
  localStorage.setItem('leekspin_scores', JSON.stringify(scores));
  renderLeaderboardTable(scores);
  
  inputNickname.value = '';
  inputNickname.blur();
}

// Format milliseconds into neat text string
function formatTimeCompact(msTotal) {
  const days = Math.floor(msTotal / (1000 * 60 * 60 * 24));
  const hours = Math.floor((msTotal % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((msTotal % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((msTotal % (1000 * 60)) / 1000);
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}.${Math.floor((msTotal % 1000) / 10)}s`;
}

// HTML XSS Escaper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

