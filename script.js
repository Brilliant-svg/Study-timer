const timerDisplay  = document.querySelector('#timerDisplay');
const modeLabel     = document.querySelector('#modeLabel');
const modeBadge     = document.querySelector('#modeBadge');
const progressArc   = document.querySelector('#progressArc');
const startBtn      = document.querySelector('#startBtn');
const pauseBtn      = document.querySelector('#pauseBtn');
const resetBtn      = document.querySelector('#resetBtn');
const sessionCount  = document.querySelector('#sessionCount');
const resetSessBtn  = document.querySelector('#resetSessionsBtn');
const customMinutesInput = document.querySelector('#customMinutes');
const customSecondsInput = document.querySelector('#customSeconds');
const setTimeBtn    = document.querySelector('#setTimeBtn');


const STUDY_MINUTES = 25;
const BREAK_MINUTES = 5;


let currentMode = 'study';
let minutesLeft  = STUDY_MINUTES;
let secondsLeft  = 0;
let timerId = null;
let isRunning = false;
const CIRCUMFERENCE = 603;

function getTodayKey() {
  const today = new Date().toISOString().slice(0, 10);
  return 'focusflow_sessions_' + today;
}

function loadSessionCount() {
  const saved = localStorage.getItem(getTodayKey());
  return saved ? parseInt(saved, 10) : 0;
}

function saveSessionCount(count) {
  localStorage.setItem(getTodayKey(), count);
}

let completedSessions = loadSessionCount();
sessionCount.textContent = completedSessions;


function pad(number) {
  return String(number).padStart(2, '0');
}

function updateDisplay() {
  timerDisplay.textContent = pad(minutesLeft) + ':' + pad(secondsLeft);
}

function updateRing() {
  const totalSeconds = (currentMode === 'study' ? STUDY_MINUTES : BREAK_MINUTES) * 60;
  const remaining = minutesLeft * 60 + secondsLeft;
  const fraction = 1 - (remaining / totalSeconds);
  const offset = fraction * CIRCUMFERENCE;
  progressArc.style.strokeDashoffset = offset;
}

function updateModeUI() {
  if (currentMode === 'study') {
    modeLabel.textContent = 'Study Session';
    document.body.classList.remove('break-mode');
  } else {
    modeLabel.textContent = 'Break Time';
    document.body.classList.add('break-mode');
  }
}

function updateButtons() {
  startBtn.disabled = isRunning;
  pauseBtn.disabled = !isRunning;
}

function flashTimer() {
  timerDisplay.classList.remove('flash');
  void timerDisplay.offsetWidth;
  timerDisplay.classList.add('flash');
}

function incrementSessions() {
  completedSessions += 1;
  saveSessionCount(completedSessions);
  sessionCount.textContent = completedSessions;
  sessionCount.classList.remove('pop');
  void sessionCount.offsetWidth;
  sessionCount.classList.add('pop');
}

function playBellSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    const osc1 = audioContext.createOscillator();
    const gain1 = audioContext.createGain();
    osc1.connect(gain1);
    gain1.connect(audioContext.destination);
    osc1.frequency.setValueAtTime(800, now);
    osc1.frequency.exponentialRampToValueAtTime(600, now + 0.5);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc1.start(now);
    osc1.stop(now + 0.5);
    
    const osc2 = audioContext.createOscillator();
    const gain2 = audioContext.createGain();
    osc2.connect(gain2);
    gain2.connect(audioContext.destination);
    osc2.frequency.setValueAtTime(1200, now);
    osc2.frequency.exponentialRampToValueAtTime(900, now + 0.4);
    gain2.gain.setValueAtTime(0.2, now);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc2.start(now);
    osc2.stop(now + 0.4);
  } catch (err) {
    console.log('Audio notification unavailable');
  }
}

function tick() {
  if (secondsLeft === 0) {
    if (minutesLeft === 0) {
      endSession();
      return;
    }
    minutesLeft -= 1;
    secondsLeft = 59;
  } else {
    secondsLeft -= 1;
  }
  updateDisplay();
  updateRing();
}

function endSession() {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  updateButtons();
  flashTimer();
  playBellSound();
  if (currentMode === 'study') {
    incrementSessions();
    setTimeout(function() {
      alert('✅ Study session complete! Time for a break. 🌿');
    }, 300);
    switchMode('break');
  } else {
    setTimeout(function() {
      alert('⏰ Break over! Time to focus. 📚');
    }, 300);
    switchMode('study');
  }
}

function switchMode(mode) {
  currentMode = mode;
  minutesLeft  = mode === 'study' ? STUDY_MINUTES : BREAK_MINUTES;
  secondsLeft  = 0;
  updateDisplay();
  updateRing();
  updateModeUI();
  startTimer();
}

function startTimer() {
  if (timerId !== null) return;
  isRunning = true;
  updateButtons();
  timerId = setInterval(tick, 1000);
}

function pauseTimer() {
  if (timerId === null) return;
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  updateButtons();
}

function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  minutesLeft = currentMode === 'study' ? STUDY_MINUTES : BREAK_MINUTES;
  secondsLeft = 0;
  updateDisplay();
  updateRing();
  updateButtons();
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

resetSessBtn.addEventListener('click', function() {
  completedSessions = 0;
  saveSessionCount(0);
  sessionCount.textContent = 0;
});

setTimeBtn.addEventListener('click', function() {
  const customMin = parseInt(customMinutesInput.value) || 0;
  const customSec = parseInt(customSecondsInput.value) || 0;
  
  if (customMin === 0 && customSec === 0) {
    alert('Please enter a time greater than 0:00');
    return;
  }
  
  if (timerId !== null) {
    pauseTimer();
  }
  
  minutesLeft = customMin;
  secondsLeft = customSec;
  
  updateDisplay();
  updateRing();
  
  customMinutesInput.value = '';
  customSecondsInput.value = '';
});

updateDisplay();
updateRing();
updateModeUI();
updateButtons();
