import React from 'react';

export default function Sidebar({ currentView, onViewChange, onLockdownToggle, isLockdown }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'tracking', label: 'Live Tracking', icon: 'radar' },
    { id: 'database', label: 'Plate Database', icon: 'database' },
    { id: 'analytics', label: 'Analytics', icon: 'analytics' },
    { id: 'logs', label: 'System Logs', icon: 'terminal' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-40 bg-surface-container/80 backdrop-blur-md border-r border-outline-variant flex flex-col pt-24 pb-lg hidden md:flex">
      {/* Operator Status */}
      <div className="px-md mb-xl">
        <div className="flex items-center gap-sm p-sm rounded bg-surface-bright/20 border border-outline-variant">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-[18px]">security</span>
          </div>
          <div>
            <p className="font-label-caps text-xs text-primary font-bold uppercase tracking-wider">OPERATOR_01</p>
            <p className="text-[10px] text-outline uppercase tracking-tighter">Terminal Active</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-xs px-xs">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-md px-md py-sm rounded text-left transition-all font-label-caps text-xs group uppercase ${
                isActive
                  ? 'text-primary border-r-4 border-primary bg-primary/10 font-bold'
                  : 'text-outline hover:text-on-surface hover:bg-surface-bright/50'
              }`}
            >
              <span className={`material-symbols-outlined ${isActive ? 'text-primary' : 'group-hover:text-primary'}`}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer controls */}
      <div className="mt-auto px-xs space-y-xs pb-6">
        <button
          onClick={onLockdownToggle}
          className={`w-full py-md bg-on-tertiary-container text-white font-label-caps text-xs hover:brightness-125 transition-all active:scale-95 border border-error-container/30 uppercase ${
            isLockdown ? 'animate-pulse bg-red-600 border-red-800' : ''
          }`}
        >
          {isLockdown ? 'CANCEL LOCKDOWN' : 'EMERGENCY LOCKDOWN'}
        </button>
        <button 
          onClick={() => alert("VIDS Surveillance Support: Contact Local Shard Administrator at hub-support@vids.io")}
          className="w-full flex items-center gap-md px-md py-sm text-outline hover:text-on-surface hover:bg-surface-bright/50 transition-all font-label-caps text-xs text-left"
        >
          <span className="material-symbols-outlined text-sm">help</span>
          <span>Support</span>
        </button>
        <button 
          onClick={() => alert("Logging out operator session...")}
          className="w-full flex items-center gap-md px-md py-sm text-outline hover:text-on-surface hover:bg-surface-bright/50 transition-all font-label-caps text-xs text-left"
        >
          <span className="material-symbols-outlined text-sm">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
