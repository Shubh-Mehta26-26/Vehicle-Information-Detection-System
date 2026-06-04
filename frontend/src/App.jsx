import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import TrackingView from './components/TrackingView';
import DatabaseView from './components/DatabaseView';
import AnalyticsView from './components/AnalyticsView';
import LogsView from './components/LogsView';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isLockdown, setIsLockdown] = useState(false);
  const [alertsCount, setAlertsCount] = useState(1);
  const [logs, setLogs] = useState([
    { time: '14:22:01.03', level: 'INFO', msg: 'Auth module successfully handshake with Gateway_09.' },
    { time: '14:22:01.12', level: 'INFO', msg: 'OCR Engine thread #4 started monitoring Cam_Intersection_A2.' },
    { time: '14:22:03.45', level: 'ERROR', msg: 'Failed to sync packet ID: 88219. Retrying connection...' },
    { time: '14:22:04.22', level: 'WARN', msg: 'Database Sync high latency detected on primary shard (124ms).' },
    { time: '14:22:05.10', level: 'INFO', msg: 'Plate extraction: [CAL-49293] confidence level 0.98.' },
    { time: '14:22:06.01', level: 'INFO', msg: 'API Gateway heartbeat: 200 OK.' }
  ]);

  const addLog = (level, msg) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-GB') + '.' + String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);
    setLogs(prev => [...prev, { time: timestamp, level, msg }].slice(-50));
  };

  const handleLockdownToggle = () => {
    const nextState = !isLockdown;
    setIsLockdown(nextState);
    if (nextState) {
      addLog('ERROR', '🚨 EMERGENCY COMMAND INITIATED: SYSTEM LOCKDOWN ENGAGED. GATEWAYS SEALED.');
      setAlertsCount(prev => prev + 1);
    } else {
      addLog('INFO', '🟢 SECURITY LOCKDOWN ABORTED: Resuming normal gateway telemetry.');
    }
  };

  const handleDetectComplete = (stolen) => {
    if (stolen) {
      setAlertsCount(prev => prev + 1);
    }
  };

  return (
    <div className="min-h-screen text-on-surface font-body-md bg-background selection:bg-primary-container selection:text-on-primary-container relative">
      
      {/* Emergency Lockdown Overlay Screen */}
      {isLockdown && (
        <div className="fixed inset-0 z-[100] bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-md animate-pulse duration-[3000ms]">
          <div className="w-24 h-24 rounded-full border-4 border-red-500 flex items-center justify-center mb-md animate-bounce">
            <span className="material-symbols-outlined text-red-500 text-5xl animate-spin duration-1000">emergency</span>
          </div>
          <h1 className="font-headline-md text-3xl font-bold text-red-500 tracking-widest uppercase mb-sm">🚨 Emergency Lockdown Activated</h1>
          <p className="font-data-mono text-xs text-red-300 max-w-md uppercase leading-relaxed mb-lg">
            CRITICAL Surrounds breach detected or lockdown triggered by operator. Shards isolated. Database writes disabled. System output offline.
          </p>
          <button
            onClick={handleLockdownToggle}
            className="px-lg py-md bg-red-600 hover:bg-red-500 text-white font-label-caps text-xs rounded hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] font-bold uppercase"
          >
            DISARM LOCKDOWN PROTOCOL
          </button>
        </div>
      )}

      {/* Main Structure App Layout */}
      <Header alertsCount={alertsCount} />
      
      <div className="flex">
        <Sidebar 
          currentView={currentView} 
          onViewChange={setCurrentView} 
          onLockdownToggle={handleLockdownToggle}
          isLockdown={isLockdown}
        />

        {/* Dynamic page container */}
        <main className="flex-1 md:ml-64 pt-24 px-md md:px-lg pb-32">
          {currentView === 'dashboard' && (
            <DashboardView addLog={addLog} onDetectComplete={handleDetectComplete} />
          )}
          {currentView === 'tracking' && (
            <TrackingView addLog={addLog} />
          )}
          {currentView === 'database' && (
            <DatabaseView addLog={addLog} />
          )}
          {currentView === 'analytics' && (
            <AnalyticsView addLog={addLog} />
          )}
          {currentView === 'logs' && (
            <LogsView logs={logs} setLogs={setLogs} />
          )}
        </main>
      </div>

      {/* Mobile navigation bottom bar */}
      <nav className="fixed bottom-0 left-0 w-full z-40 bg-surface/90 backdrop-blur-xl border-t border-outline-variant md:hidden grid grid-cols-5 py-2 select-none">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className={`flex flex-col items-center gap-1 ${currentView === 'dashboard' ? 'text-primary' : 'text-outline'}`}
        >
          <span className="material-symbols-outlined text-xl">dashboard</span>
          <span className="text-[8px] font-label-caps uppercase">Home</span>
        </button>
        <button 
          onClick={() => setCurrentView('tracking')}
          className={`flex flex-col items-center gap-1 ${currentView === 'tracking' ? 'text-primary' : 'text-outline'}`}
        >
          <span className="material-symbols-outlined text-xl">radar</span>
          <span className="text-[8px] font-label-caps uppercase">Live</span>
        </button>
        <button 
          onClick={() => setCurrentView('database')}
          className={`flex flex-col items-center gap-1 ${currentView === 'database' ? 'text-primary' : 'text-outline'}`}
        >
          <span className="material-symbols-outlined text-xl">database</span>
          <span className="text-[8px] font-label-caps uppercase">Data</span>
        </button>
        <button 
          onClick={() => setCurrentView('analytics')}
          className={`flex flex-col items-center gap-1 ${currentView === 'analytics' ? 'text-primary' : 'text-outline'}`}
        >
          <span className="material-symbols-outlined text-xl">analytics</span>
          <span className="text-[8px] font-label-caps uppercase">Stats</span>
        </button>
        <button 
          onClick={() => setCurrentView('logs')}
          className={`flex flex-col items-center gap-1 ${currentView === 'logs' ? 'text-primary' : 'text-outline'}`}
        >
          <span className="material-symbols-outlined text-xl">terminal</span>
          <span className="text-[8px] font-label-caps uppercase">Logs</span>
        </button>
      </nav>

    </div>
  );
}
