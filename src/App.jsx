import { useState, useEffect, useRef } from "react";

function App() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  const [time, setTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWork, setIsWork] = useState(true);

  const audioRef = useRef(null);
  const soundUnlocked = useRef(false);

  const totalTime = (isWork ? workMinutes : breakMinutes) * 60;
  const progress = ((totalTime - time) / totalTime) * 100;

  // preload audio
  useEffect(() => {
    audioRef.current = new Audio("/notification.mp3");
    audioRef.current.preload = "auto";
  }, []);

  // sync time when not running
  useEffect(() => {
    if (!isRunning) {
      setTime(totalTime);
    }
  }, [workMinutes, breakMinutes, isWork, isRunning]);

  // timer logic
  useEffect(() => {
    let timer = null;

    if (isRunning && time > 0) {
      timer = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    }

    if (isRunning && time === 0) {
      if (audioRef.current && soundUnlocked.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }

      alert(isWork ? "Work session completed!" : "Break completed!");

      const nextIsWork = !isWork;
      setIsWork(nextIsWork);
      setIsRunning(false);
      setTime((nextIsWork ? workMinutes : breakMinutes) * 60);
    }

    return () => clearInterval(timer);
  }, [isRunning, time, isWork, workMinutes, breakMinutes]);

  const formatTime = () => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const handleStartPause = () => {
    // unlock sound on first user interaction
    if (!soundUnlocked.current && audioRef.current) {
      audioRef.current.play().catch(() => {});
      audioRef.current.pause();
      soundUnlocked.current = true;
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsWork(true);
    setTime(workMinutes * 60);
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Pomodoro Timer</h1>
        <p className="session">
          {isWork ? "Work Session" : "Break Session"}
        </p>

        {/* Progress Ring */}
        <div className="progress-container">
          <svg className="progress-ring" width="180" height="180">
            <circle
              className="progress-ring-bg"
              cx="90"
              cy="90"
              r="80"
            />
            <circle
              className="progress-ring-fg"
              cx="90"
              cy="90"
              r="80"
              style={{
                strokeDasharray: 2 * Math.PI * 80,
                strokeDashoffset:
                  2 * Math.PI * 80 * (1 - progress / 100),
              }}
            />
          </svg>
          <div className="time">{formatTime()}</div>
        </div>

        <div className="controls">
          <button className="start" onClick={handleStartPause}>
            {isRunning ? "Pause" : "Start"}
          </button>
          <button className="reset" onClick={resetTimer}>
            Reset
          </button>
        </div>

        <div className="settings">
          <div>
            <label>Work (min)</label>
            <input
              type="number"
              min="1"
              value={workMinutes}
              onChange={(e) =>
                setWorkMinutes(Math.max(1, Number(e.target.value)))
              }
              disabled={isRunning}
            />
          </div>

          <div>
            <label>Break (min)</label>
            <input
              type="number"
              min="1"
              value={breakMinutes}
              onChange={(e) =>
                setBreakMinutes(Math.max(1, Number(e.target.value)))
              }
              disabled={isRunning}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
