import React from 'react';
import { Session } from '../types';
import { calculateDailyStats, calculateMonthlyStats, formatDuration } from '../utils';

interface StatsProps {
  sessions: Session[];
}

export const Stats: React.FC<StatsProps> = ({ sessions }) => {
  const today = new Date().toISOString().split('T')[0];
  const daily = calculateDailyStats(sessions, today);
  const monthly = calculateMonthlyStats(sessions);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8">
      {/* Daily Stats */}
      <div className="space-y-4">
        <h2 className="text-sm font-medium text-white/40 uppercase tracking-wider">Daily Statistics</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Total Work" value={formatDuration(daily.totalMinutes)} />
          <StatCard label="Sessions" value={daily.count.toString()} />
          <StatCard label="Average" value={formatDuration(daily.avg)} />
          <StatCard label="Longest" value={formatDuration(daily.longest)} />
        </div>
      </div>

      {/* Monthly Stats */}
      <div className="space-y-4">
        <h2 className="text-sm font-medium text-white/40 uppercase tracking-wider">Monthly Overview</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Total Hours" value={`${monthly.totalHours.toFixed(1)}h`} />
          <StatCard label="Work Days" value={monthly.workDays.toString()} />
          <StatCard label="Avg/Day" value={`${monthly.avgPerDay.toFixed(1)}h`} />
          <StatCard label="Status" value="On Track" />
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="glass rounded-2xl p-4 flex flex-col space-y-1">
    <span className="text-[10px] text-white/30 uppercase font-bold tracking-widest">{label}</span>
    <span className="text-xl font-mono font-medium">{value}</span>
  </div>
);
