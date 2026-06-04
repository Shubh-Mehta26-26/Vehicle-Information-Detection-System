import React from 'react';

export default function Header({ alertsCount }) {
  const tickerItems = [
    "🔴 CRITICAL: STOLEN PLATE DETECTED [KA01XY9999] - ZONE 4 INTERSECT",
    "⚠️ SYSTEM ALERT: UNREGISTERED VEHICLE PROXIMITY ON EAST GATE GATEWAY",
    "🟢 NETWORK STATUS STABLE: 42 SECURE MONITORING NODES ACTIVE",
    "🔵 SCANNER SERVICE ONLINE: PYTESSERACT OCR CORE THREADS EXECUTING",
    "🔴 CORRIDOR ALERT: SPEED VIOLATION DETECTED ON BYPASS HIGHWAY Sector D4",
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/70 backdrop-blur-xl border-b border-outline-variant shadow-[0px_0px_15px_rgba(0,240,255,0.15)] flex justify-between items-center px-lg py-md">
      <div className="flex items-center gap-md">
        <span className="material-symbols-outlined text-primary-container text-2xl animate-pulse-cyan">security</span>
        <h1 className="font-plate-id text-lg text-primary tracking-widest uppercase">VIDS // SURVEILLANCE</h1>
      </div>

      {/* Marquee ticker showing emergency logs */}
      <div className="hidden md:flex flex-1 mx-xl overflow-hidden bg-surface-container-low/50 py-1 border border-outline-variant/30 rounded">
        <div className="marquee font-data-mono text-error text-xs flex gap-12 select-none">
          {tickerItems.map((item, idx) => (
            <span key={idx} className={item.includes("🟢") ? "text-green-400" : item.includes("🔵") ? "text-cyan-400" : "text-error font-bold"}>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Action buttons and profile */}
      <div className="flex items-center gap-md">
        <button className="relative material-symbols-outlined text-primary hover:text-primary-fixed-dim transition-colors active:scale-95 duration-200">
          notifications
          {alertsCount > 0 && (
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
          )}
        </button>
        <button className="material-symbols-outlined text-primary hover:text-primary-fixed-dim transition-colors active:scale-95 duration-200">
          settings
        </button>
        <div className="w-8 h-8 rounded-full border border-primary flex items-center justify-center overflow-hidden bg-primary/20">
          <img 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVmTB89MtFgzEi64eCqjgggH9Km_2_rtrIT2uA5HaiG-kUyjfhZfMneM6xwmmuBr-cblr7nZ_SliDCcsVAMHEfPKbC_xfp6-XkTo7RnJDgUDVUqTVsO0Ag7Smf_j8mf_w_X_YT5xkOK4zJbEanOskAWmK8YJew8jDg820aFVf_nWpyI1WIoHezh4VebLLJtv2ZwYEfq5Y5i0tDYBlnwywmsksIByUxzKl1n-GobUEdwZZcBjrk2nmDbwiV6uOJlyii_xOPEyx7009-"
            alt="Profile Avatar"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="material-symbols-outlined text-primary text-lg">account_circle</span>
        </div>
      </div>
    </header>
  );
}
