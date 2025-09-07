class Stopwatch {
    constructor() {
        this.isRunning = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.lapTimes = [];
        this.intervalId = null;
        
        // DOM elements
        this.hoursElement = document.getElementById('hours');
        this.minutesElement = document.getElementById('minutes');
        this.secondsElement = document.getElementById('seconds');
        this.millisecondsElement = document.getElementById('milliseconds');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.lapList = document.getElementById('lapList');
        
        this.initializeEventListeners();
        this.updateDisplay();
    }
    
    initializeEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    if (this.isRunning) {
                        this.pause();
                    } else {
                        this.start();
                    }
                    break;
                case 'KeyL':
                    if (this.isRunning) {
                        this.recordLap();
                    }
                    break;
                case 'KeyR':
                    this.reset();
                    break;
            }
        });
    }
    
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startTime = Date.now() - this.elapsedTime;
            this.intervalId = setInterval(() => this.updateDisplay(), 10);
            
            // Update button states
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.lapBtn.disabled = false;
            
            // Add running animation
            document.querySelector('.stopwatch').classList.add('running');
        }
    }
    
    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.intervalId);
            this.elapsedTime = Date.now() - this.startTime;
            
            // Update button states
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            
            // Remove running animation
            document.querySelector('.stopwatch').classList.remove('running');
        }
    }
    
    reset() {
        this.pause();
        this.elapsedTime = 0;
        this.lapTimes = [];
        this.updateDisplay();
        this.clearLapList();
        
        // Reset button states
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.lapBtn.disabled = true;
    }
    
    recordLap() {
        if (this.isRunning) {
            const currentTime = this.getCurrentTime();
            const lapNumber = this.lapTimes.length + 1;
            
            this.lapTimes.push({
                number: lapNumber,
                time: currentTime,
                totalTime: this.elapsedTime
            });
            
            this.addLapToList(lapNumber, currentTime);
        }
    }
    
    getCurrentTime() {
        return Date.now() - this.startTime;
    }
    
    updateDisplay() {
        const time = this.isRunning ? this.getCurrentTime() : this.elapsedTime;
        const formattedTime = this.formatTime(time);
        
        this.hoursElement.textContent = formattedTime.hours;
        this.minutesElement.textContent = formattedTime.minutes;
        this.secondsElement.textContent = formattedTime.seconds;
        this.millisecondsElement.textContent = formattedTime.milliseconds;
    }
    
    formatTime(milliseconds) {
        const hours = Math.floor(milliseconds / (1000 * 60 * 60));
        const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
        const ms = Math.floor((milliseconds % 1000) / 10);
        
        return {
            hours: hours.toString().padStart(2, '0'),
            minutes: minutes.toString().padStart(2, '0'),
            seconds: seconds.toString().padStart(2, '0'),
            milliseconds: ms.toString().padStart(2, '0')
        };
    }
    
    addLapToList(lapNumber, lapTime) {
        const formattedTime = this.formatTime(lapTime);
        const timeString = `${formattedTime.hours}:${formattedTime.minutes}:${formattedTime.seconds}.${formattedTime.milliseconds}`;
        
        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        lapItem.innerHTML = `
            <span class="lap-number">Lap ${lapNumber}</span>
            <span class="lap-time">${timeString}</span>
        `;
        
        this.lapList.insertBefore(lapItem, this.lapList.firstChild);
        
        // Add highlight effect
        lapItem.style.animation = 'none';
        lapItem.offsetHeight; // Trigger reflow
        lapItem.style.animation = 'slideIn 0.3s ease';
    }
    
    clearLapList() {
        this.lapList.innerHTML = '';
    }
    
    // Utility method to get lap statistics
    getLapStats() {
        if (this.lapTimes.length === 0) return null;
        
        const lapDurations = this.lapTimes.map((lap, index) => {
            if (index === 0) return lap.totalTime;
            return lap.totalTime - this.lapTimes[index - 1].totalTime;
        });
        
        const fastestLap = Math.min(...lapDurations);
        const slowestLap = Math.max(...lapDurations);
        const averageLap = lapDurations.reduce((sum, time) => sum + time, 0) / lapDurations.length;
        
        return {
            fastest: this.formatTime(fastestLap),
            slowest: this.formatTime(slowestLap),
            average: this.formatTime(averageLap),
            totalLaps: this.lapTimes.length
        };
    }
}

// Initialize the stopwatch when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const stopwatch = new Stopwatch();
    
    // Add some helpful instructions
    console.log('Stopwatch Controls:');
    console.log('- Space: Start/Pause');
    console.log('- L: Record Lap (when running)');
    console.log('- R: Reset');
    
    // Optional: Add a welcome message
    setTimeout(() => {
        const welcomeMsg = document.createElement('div');
        welcomeMsg.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 255, 136, 0.9);
            color: #000;
            padding: 10px 15px;
            border-radius: 8px;
            font-family: 'Orbitron', monospace;
            font-size: 0.8rem;
            z-index: 1000;
            animation: slideIn 0.5s ease;
        `;
        welcomeMsg.textContent = 'Use Space to start/pause, L for lap, R to reset';
        document.body.appendChild(welcomeMsg);
        
        setTimeout(() => {
            welcomeMsg.style.animation = 'slideOut 0.5s ease forwards';
            setTimeout(() => welcomeMsg.remove(), 500);
        }, 3000);
    }, 1000);
});

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);
