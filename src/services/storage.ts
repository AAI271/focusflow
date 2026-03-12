import { Session, TimerState } from '../types';

const SESSIONS_KEY = 'focusflow_sessions';
const TIMER_STATE_KEY = 'focusflow_timer_state';

export const storage = {
  saveSessions: (sessions: Session[]) => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  },

  loadSessions: (): Session[] => {
    const data = localStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveTimerState: (state: TimerState) => {
    localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(state));
  },

  loadTimerState: (): TimerState | null => {
    const data = localStorage.getItem(TIMER_STATE_KEY);
    return data ? JSON.parse(data) : null;
  },

  clearTimerState: () => {
    localStorage.removeItem(TIMER_STATE_KEY);
  }
};
