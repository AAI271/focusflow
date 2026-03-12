export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: number; // timestamp
  endTime: number; // timestamp
  duration: number; // minutes
  task: string;
}

export interface TimerState {
  isRunning: boolean;
  startTime: number | null;
  task: string;
}
