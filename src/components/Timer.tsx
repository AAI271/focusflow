import React, { useState, useEffect, useCallback } from 'react';
import { Play, Square } from 'lucide-react';
import { storage } from '../services/storage';
import { TimerState, Session } from '../types';
import { motion } from 'motion/react';

interface TimerProps {
  onSessionComplete: (session: Session[]) => void;
}

export const Timer: React.FC<TimerProps> = ({ onSessionComplete }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [task, setTask] = useState('');
  const [elapsed, setElapsed] = useState(0);

  // Restore state on mount
  useEffect(() => {
    const saved = storage.loadTimerState();
    if (saved && saved.isRunning && saved.startTime) {
      setIsRunning(true);
      setStartTime(saved.startTime);
      setTask(saved.task);
      setElapsed(Date.now() - saved.startTime);
    }
  }, []);

  // Update elapsed time
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && startTime) {
      interval = setInterval(() => {
        setElapsed(Date.now() - startTime);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, startTime]);

  const startTimer = useCallback(() => {
    if (!task.trim()) return;
    const now = Date.now();
    setIsRunning(true);
    setStartTime(now);
    storage.saveTimerState({ isRunning: true, startTime: now, task });
  }, [task]);

  const stopTimer = useCallback(() => {
    if (!startTime) return;
    const endTime = Date.now();
    const sessions: Session[] = [];
    
    // Check for midnight crossing
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    
    if (startDate.toDateString() !== endDate.toDateString()) {
      // Split session at midnight
      const midnight = new Date(endDate);
      midnight.setHours(0, 0, 0, 0);
      const midnightTimestamp = midnight.getTime();

      // Session 1: Start to Midnight
      sessions.push({
        id: crypto.randomUUID(),
        date: startDate.toISOString().split('T')[0],
        startTime,
        endTime: midnightTimestamp - 1,
        duration: (midnightTimestamp - startTime) / 60000,
        task
      });

      // Session 2: Midnight to End
      sessions.push({
        id: crypto.randomUUID(),
        date: endDate.toISOString().split('T')[0],
        startTime: midnightTimestamp,
        endTime,
        duration: (endTime - midnightTimestamp) / 60000,
        task
      });
    } else {
      sessions.push({
        id: crypto.randomUUID(),
        date: startDate.toISOString().split('T')[0],
        startTime,
        endTime,
        duration: (endTime - startTime) / 60000,
        task
      });
    }

    onSessionComplete(sessions);
    setIsRunning(false);
    setStartTime(null);
    setElapsed(0);
    setTask('');
    storage.clearTimerState();
  }, [startTime, task, onSessionComplete]);

  // Keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        if (isRunning) stopTimer();
        else startTimer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, startTimer, stopTimer]);

  const formatTimeDisplay = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map(v => v.toString().padStart(2, '0'))
      .join(':');
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-12">
      <div className="w-full max-w-md">
        <input
          type="text"
          placeholder="What are you working on?"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={isRunning}
          className={`w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-white/20 transition-all text-center placeholder:text-white/20 ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-8xl font-mono font-medium tracking-tighter timer-shadow py-8"
      >
        {formatTimeDisplay(elapsed)}
      </motion.div>

      <div className="flex space-x-4">
        {!isRunning ? (
          <button
            onClick={startTimer}
            disabled={!task.trim()}
            className="flex items-center space-x-2 bg-white text-black px-8 py-4 rounded-full font-semibold hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={20} fill="currentColor" />
            <span>Start Session</span>
          </button>
        ) : (
          <button
            onClick={stopTimer}
            className="flex items-center space-x-2 bg-red-500 text-white px-8 py-4 rounded-full font-semibold hover:bg-red-600 transition-all"
          >
            <Square size={20} fill="currentColor" />
            <span>Stop Session</span>
          </button>
        )}
      </div>
    </div>
  );
};
