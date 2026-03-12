import { useState, useEffect } from 'react';
import { Timer } from './components/Timer';
import { SessionList } from './components/SessionList';
import { Stats } from './components/Stats';
import { storage } from './services/storage';
import { Session } from './types';
import { FileText, Clock } from 'lucide-react';
import { exportToPDF } from './utils';
import { motion } from 'motion/react';

export default function App() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    setSessions(storage.loadSessions());
  }, []);

  const handleSessionComplete = (newSessions: Session[]) => {
    const updatedSessions = [...sessions, ...newSessions];
    setSessions(updatedSessions);
    storage.saveSessions(updatedSessions);
  };

  return (
    <div className="min-h-screen max-w-5xl mx-auto px-6 py-12 selection:bg-white selection:text-black">
      {/* Header */}
      <header className="flex items-center justify-between mb-12">
        <div className="flex items-center space-x-3">
          <div className="bg-white p-2 rounded-xl">
            <Clock className="text-black" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">FocusFlow</h1>
        </div>
        
        <button
          onClick={() => exportToPDF(sessions)}
          className="flex items-center space-x-2 text-sm text-white/60 hover:text-white transition-colors glass px-4 py-2 rounded-full"
        >
          <FileText size={16} />
          <span>Export PDF</span>
        </button>
      </header>

      <main className="space-y-16">
        {/* Timer Section */}
        <section>
          <Timer onSessionComplete={handleSessionComplete} />
        </section>

        {/* Stats Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Stats sessions={sessions} />
        </motion.section>

        {/* History Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-2xl mx-auto w-full"
        >
          <SessionList sessions={sessions} />
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="mt-24 pt-8 border-t border-white/5 text-center text-white/20 text-xs">
        <p>© 2026 FocusFlow • Built for productivity</p>
      </footer>
    </div>
  );
}
