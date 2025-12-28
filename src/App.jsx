import { useState, useEffect, useRef } from "react";

export default function App() {
  // Minutes (editable)
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  // Timer state
  const [time, setTime] = useState(workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWork, setIsWork] = useState(true);

  // Audio reference
  const audioRef = useRef(null);

  // Initialize audio once
  useEffect(() => {
    audioRef.current = new Audio("/notification.mp3");
  }, []);

  // Reset timer when minutes change (only if not running)
  useEffect(() => {
    if (!isRunning) {
      setTime((isWork ? workMinutes : breakMinutes) * 60);
    }
  }, [workMinutes, breakMinutes, isWork, isRunning]);

  // Timer logic
  useEffect(() => {
    let timer;

    if (isRunning && time > 0) {
      timer = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if (time === 0) {
      // 🔔 Play sound
      audioRef.current?.play();

      // Switch session
      setIsWork((prev) => !prev);
      setTime(isWork ? breakMinutes * 60 : workMinutes * 60);
      setIsRunning(false);
    }

    return () => clearInterval(timer);
  }, [isRunning, time]);

  // Format time MM:SS
  const formatTime = () => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Progress ring calculation
  const totalTime = (isWork ? workMinutes : breakMinutes) * 60;
  const progress = ((totalTime - time) / totalTime) * 100;

  return (
    <div className="app">
      <div className="card">
        <h1>Pomodoro Timer</h1>
        <h2>{isWork ? "Work Session" : "Break Session"}</h2>

        {/* Progress Ring */}
        <div className="progress-container">
          <svg className="progress-ring" width="200" height="200">
            <circle
              className="progress-ring-bg"
              cx="100"
              cy="100"
              r="90"
            />
            <circle
              className="progress-ring-fill"
              cx="100"
              cy="100"
              r="90"
              style={{
                strokeDasharray: 565,
                strokeDashoffset: 565 - (progress / 100) * 565,
              }}
            />
          </svg>
          <div className="time">{formatTime()}</div>
        </div>

        {/* Buttons */}
        <div className="buttons">
          <button
            className="start"
            onClick={() => setIsRunning((prev) => !prev)}
          >
            {isRunning ? "Pause" : "Start"}
          </button>

          <button
            className="reset"
            onClick={() => {
              setIsRunning(false);
              setIsWork(true);
              setTime(workMinutes * 60);
            }}
          >
            Reset
          </button>
        </div>

        {/* Inputs */}
        <div className="inputs">
          <div>
            <label>Work (min)</label>
            <input
              type="number"
              min="1"
              value={workMinutes}
              onChange={(e) => setWorkMinutes(Number(e.target.value))}
            />
          </div>

          <div>
            <label>Break (min)</label>
            <input
              type="number"
              min="1"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
