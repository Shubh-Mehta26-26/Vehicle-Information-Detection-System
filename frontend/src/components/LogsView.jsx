import React, { useState, useEffect, useRef } from 'react';

export default function LogsView({ logs, setLogs }) {


  // Filters toggles
  const [filterOcr, setFilterOcr] = useState(true);
  const [filterDb, setFilterDb] = useState(true);
  const [filterApi, setFilterApi] = useState(true);

  // Performance telemetry states
  const [cpu, setCpu] = useState(42);
  const [gpu, setGpu] = useState(88);
  const [memory, setMemory] = useState(2.4);

  const terminalEndRef = useRef(null);

  // Scroll to bottom of terminal when logs update
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Periodic log stream generator
  useEffect(() => {
    const logMessages = [
      { level: 'INFO', msg: "Handshake completed with active relay node 42." },
      { level: 'INFO', msg: "Vehicle OCR classification recognized in zone C: [KA02CD5678]" },
      { level: 'WARN', msg: "Buffer overflow warning prevented in telemetry scanner cache thread." },
      { level: 'ERROR', msg: "API endpoint timeout failure. Shard Gateway link socket aborted." },
      { level: 'INFO', msg: "Secure encryption key token rotated successfully for current operator." },
      { level: 'WARN', msg: "High traffic density detected on South-West Bypass Corridor Sector A." },
      { level: 'INFO', msg: "Security radar automated lockdown protocol: SLEEPING." },
      { level: 'INFO', msg: "GPU parsing thread pool expanded to 12 active instances." }
    ];

    const interval = setInterval(() => {
      // telemetry swings
      setCpu(prev => Math.max(30, Math.min(95, prev + Math.floor((Math.random() - 0.5) * 10))));
      setGpu(prev => Math.max(50, Math.min(98, prev + Math.floor((Math.random() - 0.5) * 12))));
      setMemory(prev => +(Math.max(1.8, Math.min(8.5, prev + (Math.random() - 0.5) * 0.3))).toFixed(1));

      // Append logs based on toggle filters
      const randomLogItem = logMessages[Math.floor(Math.random() * logMessages.length)];
      
      // Determine if filter blocks it
      if (randomLogItem.msg.includes('OCR') && !filterOcr) return;
      if (randomLogItem.msg.includes('Database') && !filterDb) return;
      if (randomLogItem.msg.includes('API') && !filterApi) return;

      const now = new Date();
      const timestamp = now.toLocaleTimeString('en-GB') + '.' + String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);

      const newLog = {
        time: timestamp,
        level: randomLogItem.level,
        msg: randomLogItem.msg
      };

      setLogs(prev => [...prev, newLog].slice(-50)); // Keep last 50 logs
    }, 2000);

    return () => clearInterval(interval);
  }, [filterOcr, filterDb, filterApi]);

  const handleClearLogs = () => {
    setLogs([{
      time: new Date().toLocaleTimeString('en-GB') + '.00',
      level: 'INFO',
      msg: '-- [System stdout buffer cleared. Restarting scanner log stream...] --'
    }]);
  };

  const handleDownloadDebug = () => {
    alert("SYSTEM LOADER: Debug configuration bundle compiled.\nDownloading VIDS_syslog_debug.tar.gz...");
  };

  const handleToggleChange = (category, value) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-GB') + '.' + String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);
    
    setLogs(prev => [
      ...prev,
      {
        time: timestamp,
        level: 'INFO',
        msg: `[SYSTEM] Log category toggle changed: [${category.toUpperCase()}] = ${value ? 'ACTIVE' : 'INACTIVE'}`
      }
    ]);
  };

  return (
    <div className="h-[calc(100vh-120px)] relative overflow-hidden flex flex-col md:flex-row -m-md border border-outline-variant bg-[#090a0f] rounded-lg">
      
      {/* Terminal stdout board */}
      <section className="flex-1 flex flex-col bg-surface-container-lowest border-r border-outline-variant h-full overflow-hidden relative">
        <div className="scanline absolute inset-0 z-10 opacity-40 pointer-events-none"></div>
        
        {/* Terminal header */}
        <div className="flex justify-between items-center px-lg py-sm bg-surface-container-low border-b border-outline-variant z-20">
          <div className="flex items-center gap-md">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-pulse"></span>
            <h2 className="font-data-mono text-xs text-primary uppercase tracking-widest font-bold">Live_System_Output.sh</h2>
          </div>
          <div className="flex items-center gap-md">
            <button 
              onClick={handleClearLogs}
              className="text-[10px] font-label-caps px-md py-1 border border-outline-variant hover:border-primary hover:text-primary transition-all active:scale-95 uppercase rounded"
            >
              Clear Logs
            </button>
            <button 
              onClick={handleDownloadDebug}
              className="bg-primary-container text-surface px-md py-1 font-label-caps text-[10px] hover:bg-primary-fixed transition-all active:scale-95 uppercase font-bold rounded"
            >
              Download Debug Bundle
            </button>
          </div>
        </div>

        {/* Console lines screen */}
        <div className="flex-1 p-lg font-data-mono text-[11px] overflow-y-auto terminal-glow z-20 space-y-1 bg-black/20">
          <div className="text-outline-variant mb-4 font-bold select-none border-b border-outline-variant/15 pb-2">-- [Initializing Secure VIDS Kernel v4.2.0-stable] --</div>
          {logs.map((log, index) => {
            const isInfo = log.level === 'INFO';
            const isWarn = log.level === 'WARN';
            const isError = log.level === 'ERROR';

            return (
              <div key={index} className="flex gap-4 items-start select-text leading-relaxed">
                <span className="text-outline-variant min-w-[75px]">{log.time}</span>
                <span className={`font-bold ${
                  isInfo ? 'text-primary-container' :
                  isWarn ? 'text-amber-500' :
                  isError ? 'text-error animate-pulse' : 'text-outline-variant'
                }`}>
                  [{log.level || 'SYS'}]
                </span>
                <span className={`break-all ${
                  isWarn ? 'text-amber-400' : 
                  isError ? 'text-red-400 font-bold' : 
                  log.msg.includes('[SYSTEM]') ? 'text-cyan-400 font-bold italic' : 'text-on-surface-variant'
                }`}>
                  {log.msg}
                </span>
              </div>
            );
          })}
          <div ref={terminalEndRef} />
        </div>

        {/* Filter categories switches footer */}
        <div className="px-lg py-md bg-surface-container border-t border-outline-variant z-20 flex gap-xl overflow-x-auto select-none">
          <label className="flex items-center gap-sm cursor-pointer group">
            <div className="relative inline-flex items-center">
              <input 
                type="checkbox" 
                checked={filterOcr}
                onChange={(e) => {
                  setFilterOcr(e.target.checked);
                  handleToggleChange('ocr_engine', e.target.checked);
                }}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-all"></div>
              <div className="absolute left-1 top-1 w-2 h-2 bg-white rounded-full peer-checked:translate-x-4 transition-transform"></div>
            </div>
            <span className="font-label-caps text-[10px] text-on-surface-variant group-hover:text-primary transition-colors uppercase">OCR Engine Stream</span>
          </label>

          <label className="flex items-center gap-sm cursor-pointer group">
            <div className="relative inline-flex items-center">
              <input 
                type="checkbox"
                checked={filterDb}
                onChange={(e) => {
                  setFilterDb(e.target.checked);
                  handleToggleChange('db_sync', e.target.checked);
                }}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-all"></div>
              <div className="absolute left-1 top-1 w-2 h-2 bg-white rounded-full peer-checked:translate-x-4 transition-transform"></div>
            </div>
            <span className="font-label-caps text-[10px] text-on-surface-variant group-hover:text-primary transition-colors uppercase">Database Sync Shard</span>
          </label>

          <label className="flex items-center gap-sm cursor-pointer group">
            <div className="relative inline-flex items-center">
              <input 
                type="checkbox"
                checked={filterApi}
                onChange={(e) => {
                  setFilterApi(e.target.checked);
                  handleToggleChange('api_gateway', e.target.checked);
                }}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-outline-variant rounded-full peer peer-checked:bg-primary transition-all"></div>
              <div className="absolute left-1 top-1 w-2 h-2 bg-white rounded-full peer-checked:translate-x-4 transition-transform"></div>
            </div>
            <span className="font-label-caps text-[10px] text-on-surface-variant group-hover:text-primary transition-colors uppercase">API Gateway</span>
          </label>
        </div>
      </section>

      {/* Right aside panel: Hardware specs telemetry */}
      <aside className="w-full md:w-80 flex flex-col gap-md p-md bg-[#0e141a] h-2/5 md:h-full overflow-y-auto shadow-[-10px_0px_30px_rgba(0,0,0,0.5)]">
        
        {/* System Health stats */}
        <div className="bg-surface-container border border-outline-variant rounded-lg p-md">
          <div className="flex items-center gap-sm mb-lg border-b border-outline-variant/30 pb-xs">
            <span className="material-symbols-outlined text-primary text-lg">settings_heart</span>
            <h3 className="font-headline-sm text-xs text-primary uppercase font-bold tracking-wider">System Hardware Load</h3>
          </div>
          <div className="space-y-md font-data-mono text-[10px]">
            {/* CPU Load bar */}
            <div className="space-y-sm">
              <div className="flex justify-between font-label-caps">
                <span className="text-outline uppercase">CPU CLUSTER CORES</span>
                <span className="text-primary-fixed-dim font-bold">{cpu}%</span>
              </div>
              <div className="h-1 bg-surface-container-highest w-full rounded-full overflow-hidden">
                <div className="h-full bg-primary-container transition-all duration-700" style={{ width: `${cpu}%` }}></div>
              </div>
            </div>

            {/* GPU Load bar */}
            <div className="space-y-sm">
              <div className="flex justify-between font-label-caps">
                <span className="text-outline uppercase">CV GPU PIPELINE</span>
                <span className={`font-bold ${gpu > 85 ? 'text-error animate-pulse' : 'text-primary'}`}>{gpu}%</span>
              </div>
              <div className="h-1 bg-surface-container-highest w-full rounded-full overflow-hidden">
                <div className="h-full bg-on-tertiary-container transition-all duration-700" style={{ width: `${gpu}%` }}></div>
              </div>
            </div>

            {/* Memory buffer bar */}
            <div className="space-y-sm">
              <div className="flex justify-between font-label-caps">
                <span className="text-outline uppercase">MEMORY BUFFER</span>
                <span className="text-primary-fixed-dim font-bold">{memory}GB / 16GB</span>
              </div>
              <div className="h-1 bg-surface-container-highest w-full rounded-full overflow-hidden">
                <div className="h-full bg-primary-container transition-all duration-700" style={{ width: `${(memory/16)*100}%` }}></div>
              </div>
            </div>
          </div>
          <div className="mt-lg pt-sm border-t border-outline-variant/30 flex justify-center items-center gap-2">
            <span className="w-2.5 h-2.5 bg-primary-container rounded-sm animate-pulse"></span>
            <span className="font-label-caps text-[9px] text-primary uppercase font-bold tracking-widest">Active Shards Running</span>
          </div>
        </div>

        {/* Latest parsed intelligence widget */}
        <div className="flex-1 bg-surface-container-highest/60 backdrop-blur-lg border border-outline-variant rounded-lg p-md relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="font-headline-sm text-xs text-primary uppercase tracking-tight font-bold mb-md">INTELLIGENCE LOGS</h3>
            <div className="text-[9px] font-data-mono text-outline mb-lg">v4.2.0-stable build:0092</div>
            <div className="space-y-sm font-data-mono text-[10px]">
              <div className="p-sm bg-surface-container-low border-l-2 border-primary rounded-r">
                <div className="text-[8px] text-outline uppercase font-label-caps font-bold">Latest OCR Parse</div>
                <div className="font-plate-id text-on-surface uppercase mt-0.5">TX_H88-912</div>
              </div>
              <div className="p-sm bg-surface-container-low border-l-2 border-outline-variant rounded-r">
                <div className="text-[8px] text-outline uppercase font-label-caps font-bold">Inference latency</div>
                <div className="text-on-surface mt-0.5">12.4ms</div>
              </div>
            </div>
          </div>

          {/* Decorative bar chart background */}
          <div className="absolute bottom-4 right-4 opacity-5 pointer-events-none">
            <span className="material-symbols-outlined text-[80px]" style={{ fontVariationSettings: "'FILL' 1" }}>terminal</span>
          </div>
        </div>

      </aside>
    </div>
  );
}
