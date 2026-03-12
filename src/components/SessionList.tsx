import React from 'react';
import { Session } from '../types';
import { formatTime, formatDuration, formatDate } from '../utils';
import { motion } from 'motion/react';

interface SessionListProps {
  sessions: Session[];
}

export const SessionList: React.FC<SessionListProps> = ({ sessions }) => {
  const today = new Date().toISOString().split('T')[0];
  const todaySessions = [...sessions]
    .filter(s => s.date === today)
    .sort((a, b) => b.startTime - a.startTime);

  if (todaySessions.length === 0) {
    return (
      <div className="text-center py-12 text-white/20">
        No sessions recorded today yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <h2 className="text-sm font-medium text-white/40 uppercase tracking-wider">
          Today – {formatDate(today)}
        </h2>
      </div>
      <div className="space-y-2">
        {todaySessions.map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass rounded-xl p-4 flex items-center justify-between group hover:bg-white/10 transition-all"
          >
            <div className="flex flex-col">
              <span className="text-sm text-white/40 font-mono">
                {formatTime(session.startTime)} – {formatTime(session.endTime)}
              </span>
              <span className="font-medium">{session.task}</span>
            </div>
            <div className="text-white/60 font-mono text-sm">
              {formatDuration(session.duration)}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
