import { Session } from './types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${mins}m`;
};

export const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const calculateDailyStats = (sessions: Session[], dateStr: string) => {
  const todaySessions = sessions.filter(s => s.date === dateStr);
  const totalMinutes = todaySessions.reduce((acc, s) => acc + s.duration, 0);
  const count = todaySessions.length;
  const avg = count > 0 ? totalMinutes / count : 0;
  const longest = todaySessions.length > 0 ? Math.max(...todaySessions.map(s => s.duration)) : 0;

  return {
    totalMinutes,
    count,
    avg,
    longest
  };
};

export const calculateMonthlyStats = (sessions: Session[]) => {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthSessions = sessions.filter(s => {
    const d = new Date(s.startTime);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const totalMinutes = monthSessions.reduce((acc, s) => acc + s.duration, 0);
  const workDays = new Set(monthSessions.map(s => s.date)).size;
  const avgPerDay = workDays > 0 ? (totalMinutes / 60) / workDays : 0;

  return {
    totalHours: totalMinutes / 60,
    workDays,
    avgPerDay
  };
};

export const exportToCSV = (sessions: Session[]) => {
  const headers = ['Date', 'Start', 'End', 'Duration (min)', 'Task'];
  const rows = sessions.map(s => [
    s.date,
    formatTime(s.startTime),
    formatTime(s.endTime),
    Math.round(s.duration),
    `"${s.task.replace(/"/g, '""')}"`
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `focusflow_sessions_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = (sessions: Session[]) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(20);
  doc.setTextColor(40);
  doc.text('FocusFlow Work Sessions Report', 14, 22);
  
  // Add date
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

  const tableColumn = ["Date", "Start", "End", "Duration", "Task"];
  const tableRows = sessions.map(s => [
    s.date,
    formatTime(s.startTime),
    formatTime(s.endTime),
    formatDuration(s.duration),
    s.task
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [10, 10, 10], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save(`focusflow_report_${new Date().toISOString().split('T')[0]}.pdf`);
};
