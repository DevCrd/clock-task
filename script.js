document.addEventListener('DOMContentLoaded', () => {
    // === Navigation Logic ===
    const navClock = document.getElementById('nav-clock');
    const navTimer = document.getElementById('nav-timer');
    const viewClock = document.getElementById('view-clock');
    const viewTimer = document.getElementById('view-timer');

    function switchView(view) {
        if (view === 'clock') {
            navClock.classList.add('active');
            navTimer.classList.remove('active');
            viewClock.classList.add('active-view');
            viewTimer.classList.remove('active-view');
        } else {
            navTimer.classList.add('active');
            navClock.classList.remove('active');
            viewTimer.classList.add('active-view');
            viewClock.classList.remove('active-view');
        }
    }

    navClock.addEventListener('click', () => switchView('clock'));
    navTimer.addEventListener('click', () => switchView('timer'));

    // === Clock Logic ===
    const timeDisplay = document.getElementById('time-display');
    const dateDisplay = document.getElementById('date-display');

    function updateClock() {
        const now = new Date();
        
        // Time
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        // Convert to 12-hour format
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const hoursStr = String(hours).padStart(2, '0');

        timeDisplay.textContent = `${hoursStr}:${minutes}:${seconds}`;
        
        // Date
        const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
        dateDisplay.textContent = now.toLocaleDateString('en-US', options) + ` · ${ampm}`;
    }

    setInterval(updateClock, 1000);
    updateClock(); // Initial call

    // === Timer Logic ===
    // Elements
    const timerSetup = document.getElementById('timer-setup');
    const timerRunning = document.getElementById('timer-running');
    
    const inputHours = document.getElementById('input-hours');
    const inputMinutes = document.getElementById('input-minutes');
    const inputSeconds = document.getElementById('input-seconds');
    
    const btnStart = document.getElementById('btn-start-timer');
    const btnPause = document.getElementById('btn-pause-timer');
    const btnCancel = document.getElementById('btn-cancel-timer');
    const presetBtns = document.querySelectorAll('.preset-btn');
    
    const timerCountdown = document.getElementById('timer-countdown');
    const progressCircle = document.getElementById('timer-progress');
    const alarmSound = document.getElementById('alarm-sound');

    // State
    let timerInterval = null;
    let totalSeconds = 0;
    let remainingSeconds = 0;
    let isPaused = false;

    // SVG Ring Setup
    const radius = progressCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = 0;

    function setProgress(percent) {
        const offset = circumference - (percent / 100) * circumference;
        progressCircle.style.strokeDashoffset = offset;
        
        // Color transition based on progress
        if (percent > 50) {
            progressCircle.style.stroke = '#4ade80'; // Emerald
        } else if (percent > 20) {
            progressCircle.style.stroke = '#fbbf24'; // Amber
        } else {
            progressCircle.style.stroke = '#ef4444'; // Red
        }
    }

    function formatTime(totalSecs) {
        const h = Math.floor(totalSecs / 3600);
        const m = Math.floor((totalSecs % 3600) / 60);
        const s = totalSecs % 60;
        
        if (h > 0) {
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function stopAlarm() {
        alarmSound.pause();
        alarmSound.currentTime = 0;
    }

    function playAlarm() {
        alarmSound.play().catch(e => console.log("Audio play failed:", e));
        // Flashing effect
        let flashCount = 0;
        const flashInterval = setInterval(() => {
            document.body.style.backgroundColor = flashCount % 2 === 0 ? '#451a1a' : '#0f172a';
            flashCount++;
            if (flashCount > 10) {
                clearInterval(flashInterval);
                document.body.style.backgroundColor = '#0f172a';
            }
        }, 300);
    }

    function timerTick() {
        if (!isPaused) {
            remainingSeconds--;
            
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                remainingSeconds = 0;
                timerCountdown.textContent = "00:00";
                setProgress(0);
                playAlarm();
                btnPause.innerHTML = '<i class="fa-solid fa-check"></i> Done';
                btnPause.disabled = true;
                return;
            }
            
            timerCountdown.textContent = formatTime(remainingSeconds);
            const percent = (remainingSeconds / totalSeconds) * 100;
            setProgress(percent);
        }
    }

    function startTimer() {
        const h = parseInt(inputHours.value) || 0;
        const m = parseInt(inputMinutes.value) || 0;
        const s = parseInt(inputSeconds.value) || 0;
        
        totalSeconds = (h * 3600) + (m * 60) + s;
        
        if (totalSeconds <= 0) return;
        
        remainingSeconds = totalSeconds;
        isPaused = false;
        
        // Reset UI
        stopAlarm();
        btnPause.disabled = false;
        btnPause.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        setProgress(100);
        timerCountdown.textContent = formatTime(remainingSeconds);
        
        // Switch Section
        timerSetup.classList.remove('active-timer-section');
        timerRunning.classList.add('active-timer-section');
        
        // Start Interval
        clearInterval(timerInterval);
        timerInterval = setInterval(timerTick, 1000);
    }

    function pauseTimer() {
        if (remainingSeconds <= 0) return;
        
        isPaused = !isPaused;
        if (isPaused) {
            btnPause.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
            progressCircle.style.opacity = '0.5';
        } else {
            btnPause.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
            progressCircle.style.opacity = '1';
        }
    }

    function cancelTimer() {
        clearInterval(timerInterval);
        stopAlarm();
        
        timerRunning.classList.remove('active-timer-section');
        timerSetup.classList.add('active-timer-section');
        
        // Reset inputs to a default or leave as is
        // We'll leave them as is for convenience
    }

    // Event Listeners
    btnStart.addEventListener('click', startTimer);
    btnPause.addEventListener('click', pauseTimer);
    btnCancel.addEventListener('click', cancelTimer);
    
    // Quick Presets
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const secs = parseInt(btn.getAttribute('data-sec'));
            const h = Math.floor(secs / 3600);
            const m = Math.floor((secs % 3600) / 60);
            const s = secs % 60;
            
            inputHours.value = String(h).padStart(2, '0');
            inputMinutes.value = String(m).padStart(2, '0');
            inputSeconds.value = String(s).padStart(2, '0');
        });
    });
    
    // Ensure inputs are correctly formatted on blur
    [inputHours, inputMinutes, inputSeconds].forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value === '') this.value = '00';
            this.value = String(parseInt(this.value)).padStart(2, '0');
        });
    });
});
