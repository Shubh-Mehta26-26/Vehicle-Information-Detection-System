import React, { useState, useEffect } from 'react';

export default function TrackingView({ addLog }) {
  const [coords, setCoords] = useState({ lat: 35.6895, lng: 139.6917 }); // Simulated central coords
  const [pursuits, setPursuits] = useState([
    { id: 1, plate: 'B-7729-LX', status: 'Pursuit', lat: 35.6821, lng: 139.7523, speed: '142 km/h', classification: 'Sedan', heading: 'NE 42.1°' },
    { id: 2, plate: 'J-4410-ZZ', status: 'Tracking', lat: 35.6214, lng: 139.6109, speed: '45 km/h', classification: 'Coupe', heading: 'SW 210.4°' }
  ]);
  const [hoveredVehicle, setHoveredVehicle] = useState(null);
  const [viewMode, setViewMode] = useState('satellite'); // 'satellite', 'thermal', 'grid'
  
  // Latency telemetry state
  const [latency, setLatency] = useState(4.2);

  // Generate dynamic coordinate updates and random events
  useEffect(() => {
    const coordsInterval = setInterval(() => {
      // Simulate slight coordinate drift for vehicles
      setPursuits(prev =>
        prev.map(p => {
          const latDrift = (Math.random() - 0.5) * 0.0004;
          const lngDrift = (Math.random() - 0.5) * 0.0004;
          return {
            ...p,
            lat: p.lat + latDrift,
            lng: p.lng + lngDrift,
            speed: `${Math.floor(parseFloat(p.speed) + (Math.random() - 0.5) * 6)} km/h`
          };
        })
      );
      
      // Telemetry updates
      setLatency(prev => +(Math.max(2.1, Math.min(12.5, prev + (Math.random() - 0.5) * 1.5))).toFixed(1));
    }, 2500);

    return () => clearInterval(coordsInterval);
  }, []);

  const handleIntercept = (plate) => {
    alert(`DISPATCH VECTOR LOCKED: Interceptor units routed to intercept target: ${plate}`);
    addLog('WARN', `Dispatching tactical interceptor teams to plate: ${plate}`);
  };

  return (
    <div className="h-[calc(100vh-120px)] relative overflow-hidden flex flex-col md:flex-row -m-md border border-outline-variant bg-[#090a0f] rounded-lg">
      
      {/* Tactical Map Canvas */}
      <div className="flex-1 relative h-full bg-[#090a0f] overflow-hidden">
        {/* Conic Radar Sweep */}
        <div className="absolute inset-0 radar-sweep opacity-10 pointer-events-none origin-center z-10"></div>
        
        {/* Dynamic Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-10"></div>
        
        {/* Map satellite background image */}
        <img 
          className={`w-full h-full object-cover select-none pointer-events-none transition-all duration-700 absolute inset-0 ${
            viewMode === 'satellite' ? 'opacity-30 grayscale contrast-125' :
            viewMode === 'thermal' ? 'opacity-40 hue-rotate-[240deg] saturate-200 invert' :
            'opacity-10'
          }`}
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPHLZe34U_t-9_RQ7IjMm41CqdEJr-TVwxwpasju0wjqcTmx_CRLgwgHd5wjuM2YDd20cbY-A7ghU-_lwi4jpLI4L6263S29n8OVxegqi15C9XRyzjmjRgM2U81kVVKl5CiG8TTlj6uD7mr0GDdj7SniJ0t8iGk8mRADEQ7k22cLC1ZCz99fyJxzjG8fTQw2QfLjgXzR__CGZ7WuMLWikHxEQEGY2OB54zCHrE0Gd7UCxCg89dGxNMEmafa7Gbf2tuZPA33oqF3qJS" 
          alt="Surveillance Grid Map"
        />

        {/* Live Scan overlay line */}
        <div className="absolute left-0 w-full h-[2px] bg-primary/20 shadow-[0_0_10px_#00f0ff] animate-[scan_8s_linear_infinite] z-20 pointer-events-none"></div>

        {/* Live Targets (Interactive Markers) */}
        {pursuits.map((vehicle, idx) => {
          // Absolute placements based on index for rendering mockup markers on map
          const positionStyle = idx === 0 
            ? { top: '35%', left: '45%' }
            : { top: '60%', left: '25%' };

          return (
            <div 
              key={vehicle.id} 
              className="absolute z-30 cursor-pointer group"
              style={positionStyle}
              onMouseEnter={() => setHoveredVehicle(vehicle)}
              onMouseLeave={() => setHoveredVehicle(null)}
            >
              <div className="relative">
                <div className={`ping absolute -inset-3 rounded-full opacity-60 ${
                  vehicle.status === 'Pursuit' ? 'bg-error/30' : 'bg-primary/20'
                }`}></div>
                <div className={`w-4 h-4 border-2 border-white rounded-sm rotate-45 animate-pulse shadow-lg ${
                  vehicle.status === 'Pursuit' ? 'bg-red-600 shadow-red-500' : 'bg-primary shadow-primary-container'
                }`}></div>

                {/* Info Hover Card */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-52 bg-[#111522]/95 backdrop-blur-md border border-primary p-md rounded-lg shadow-[0_0_20px_rgba(0,240,255,0.4)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-50">
                  <div className="flex justify-between items-center border-b border-outline-variant/30 pb-xs mb-xs">
                    <span className="font-plate-id text-[12px] text-primary">{vehicle.plate}</span>
                    <span className={`px-1 text-[9px] font-bold rounded ${
                      vehicle.status === 'Pursuit' ? 'bg-red-900 text-white animate-pulse' : 'bg-primary text-black'
                    }`}>
                      {vehicle.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-1 font-data-mono text-[9px]">
                    <div className="flex justify-between">
                      <span className="text-outline">COORDS:</span>
                      <span className="text-on-surface">{vehicle.lat.toFixed(4)} N, {vehicle.lng.toFixed(4)} E</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">VELOCITY:</span>
                      <span className="text-on-surface">{vehicle.speed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">HEADING:</span>
                      <span className="text-on-surface">{vehicle.heading}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">CLASS:</span>
                      <span className="text-on-surface">{vehicle.classification}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Floating Telemetry Stats Overlay */}
        <div className="absolute bottom-lg left-lg z-20 flex flex-col gap-sm">
          <div className="flex bg-[#111522]/80 backdrop-blur-md border border-outline-variant rounded overflow-hidden">
            <button 
              onClick={() => setViewMode('satellite')} 
              className={`p-2 font-label-caps text-[9px] tracking-wider transition-colors ${
                viewMode === 'satellite' ? 'bg-primary-container text-surface font-bold' : 'text-outline hover:text-on-surface'
              }`}
            >
              SATELLITE
            </button>
            <button 
              onClick={() => setViewMode('thermal')} 
              className={`p-2 font-label-caps text-[9px] tracking-wider transition-colors ${
                viewMode === 'thermal' ? 'bg-primary-container text-surface font-bold' : 'text-outline hover:text-on-surface'
              }`}
            >
              THERMAL
            </button>
            <button 
              onClick={() => setViewMode('grid')} 
              className={`p-2 font-label-caps text-[9px] tracking-wider transition-colors ${
                viewMode === 'grid' ? 'bg-primary-container text-surface font-bold' : 'text-outline hover:text-on-surface'
              }`}
            >
              GRID ONLY
            </button>
          </div>

          <div className="flex gap-sm">
            <button className="w-10 h-10 bg-[#111522]/80 backdrop-blur-md border border-outline-variant text-outline hover:text-primary flex items-center justify-center rounded active:scale-95 transition-all">
              <span className="material-symbols-outlined">add</span>
            </button>
            <button className="w-10 h-10 bg-[#111522]/80 backdrop-blur-md border border-outline-variant text-outline hover:text-primary flex items-center justify-center rounded active:scale-95 transition-all">
              <span className="material-symbols-outlined">remove</span>
            </button>
          </div>
        </div>

        {/* Status ticker */}
        <div className="absolute bottom-lg right-lg z-20 pointer-events-none hidden sm:block">
          <div className="bg-[#111522]/80 backdrop-blur-md border border-primary/30 px-md py-sm rounded text-[10px] font-data-mono text-primary flex items-center gap-md">
            <div className="flex items-center gap-xs">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
              <span>SYSTEM_LINK_STABLE</span>
            </div>
            <div className="w-[1px] h-3 bg-outline-variant"></div>
            <span>LATENCY: {latency}ms</span>
            <div className="w-[1px] h-3 bg-outline-variant"></div>
            <span>PKT_LOSS: 0.00%</span>
          </div>
        </div>
      </div>

      {/* Right Drawer: Intelligence Pursuits menu */}
      <aside className="w-full md:w-80 bg-surface-container-highest/90 border-t md:border-t-0 md:border-l border-outline-variant flex flex-col h-1/3 md:h-full z-20 shadow-[-10px_0px_30px_rgba(0,0,0,0.5)]">
        <div className="p-md border-b border-outline-variant/60">
          <div className="flex items-center gap-md">
            <div className="w-9 h-9 border border-primary/40 flex items-center justify-center bg-primary/5 rounded">
              <span className="material-symbols-outlined text-primary">radar</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-sm text-primary uppercase font-bold">INTELLIGENCE</h2>
              <p className="font-data-mono text-[9px] text-outline">v4.2.0-stable // ACTIVE_PURSUITS</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-md space-y-md">
          {pursuits.map(p => (
            <div 
              key={p.id} 
              className={`border p-md rounded hover:shadow-lg transition-all cursor-pointer bg-surface/40 ${
                p.status === 'Pursuit' 
                  ? 'border-red-900/60 hover:border-red-500 hover:shadow-red-900/10' 
                  : 'border-outline-variant/60 hover:border-primary hover:shadow-primary/10'
              }`}
            >
              <div className="flex justify-between items-start mb-sm">
                <span className={`font-plate-id text-[15px] font-bold ${
                  p.status === 'Pursuit' ? 'text-error' : 'text-primary'
                }`}>
                  {p.plate}
                </span>
                <span className={`px-2 py-[2px] text-[8px] font-bold rounded text-white uppercase tracking-wider ${
                  p.status === 'Pursuit' ? 'bg-red-800 animate-pulse' : 'bg-secondary-container text-on-secondary-container'
                }`}>
                  {p.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-xs text-[10px] text-outline uppercase mb-md font-data-mono">
                <div className="border-l border-primary/30 pl-2">
                  <p className="text-[8px] text-outline-variant">Coords</p>
                  <p className="text-on-surface truncate">{p.lat.toFixed(2)} N, {p.lng.toFixed(2)} E</p>
                </div>
                <div className="border-l border-primary/30 pl-2">
                  <p className="text-[8px] text-outline-variant">Velocity</p>
                  <p className="text-on-surface">{p.speed}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleIntercept(p.plate)}
                  className="flex-1 py-1 border border-primary text-primary hover:bg-primary hover:text-black transition-all text-[9px] font-bold font-label-caps rounded"
                >
                  INTERCEPT
                </button>
                <button 
                  onClick={() => alert(`Classification: ${p.classification}\nVelocity: ${p.speed}\nHeading: ${p.heading}\nCoordinates: ${p.lat}, ${p.lng}`)}
                  className="px-2 py-1 border border-outline-variant text-outline hover:bg-surface-bright transition-all text-[9px] font-bold font-label-caps rounded"
                >
                  DETAILS
                </button>
              </div>
            </div>
          ))}

          {/* Recent Event Feeds */}
          <div className="pt-md border-t border-outline-variant/40">
            <h4 className="font-label-caps text-[10px] text-outline mb-sm uppercase tracking-wider font-bold">Recent Events</h4>
            <div className="space-y-xs font-data-mono">
              <div className="text-[10px] border-l-2 border-red-500 pl-2 py-1 bg-red-950/10 rounded-r">
                <p className="text-on-surface">Speed Violation: Sector D4</p>
                <p className="text-outline-variant text-[8px]">02:14:44 // B-7729-LX</p>
              </div>
              <div className="text-[10px] border-l-2 border-primary-container pl-2 py-1 bg-cyan-950/10 rounded-r">
                <p className="text-on-surface">Object Identified: Black Sedan</p>
                <p className="text-outline-variant text-[8px]">02:12:10 // KA01AB1234</p>
              </div>
            </div>
          </div>
        </div>

        {/* Small Bottom Sidebar Tabs */}
        <div className="grid grid-cols-3 border-t border-outline-variant/60 text-center">
          <button className="py-md text-primary bg-primary/5 font-data-mono text-[9px] flex flex-col items-center gap-xs hover:bg-primary/10">
            <span className="material-symbols-outlined text-[18px]">bar_chart</span>
            <span>STATS</span>
          </button>
          <button 
            onClick={() => alert("Loading query history registry...")}
            className="py-md text-outline-variant hover:text-primary transition-colors font-data-mono text-[9px] flex flex-col items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[18px]">history</span>
            <span>HISTORY</span>
          </button>
          <button 
            onClick={() => alert("AI Surveillance Engine Status: 100% HEALTHY\nNodes active: 42/42\nOCR buffer load: 4%")}
            className="py-md text-outline-variant hover:text-primary transition-colors font-data-mono text-[9px] flex flex-col items-center gap-xs"
          >
            <span className="material-symbols-outlined text-[18px]">settings_heart</span>
            <span>HEALTH</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
