import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function AnalyticsView({ addLog }) {
  const [latency, setLatency] = useState(24);
  const [aiConfidence, setAiConfidence] = useState(0.96);
  const [cpuUsage, setCpuUsage] = useState(42);
  const [memoryUsage, setMemoryUsage] = useState(8.2);

  // Health Feed Logs
  const [healthLogs, setHealthLogs] = useState([
    { time: '14:22:01.04', node: 'HUB_04', plate: 'XYZ-9904', class: 'COMMERCIAL', conf: '0.992', status: 'CLEARED' },
    { time: '14:21:58.12', node: 'HUB_12', plate: 'ABC-1234', class: 'PRIVATE', conf: '0.985', status: 'SPEED_VIO' },
    { time: '14:21:55.45', node: 'HUB_02', plate: 'LON-7788', class: 'PRIVATE', conf: '0.941', status: 'CLEARED' },
    { time: '14:21:52.90', node: 'HUB_04', plate: 'DUB-5521', class: 'COMMERCIAL', conf: '0.998', status: 'CLEARED' }
  ]);

  // Alert History Items
  const [alertHistory, setAlertHistory] = useState([
    { zone: 'RED_ZONE_04', time: '10 min ago', status: 'critical' },
    { zone: 'NODE_12_REBOOT', time: '22 min ago', status: 'info' },
    { zone: 'MULTIPLE_VIO_09', time: '1 hour ago', status: 'critical' }
  ]);

  // Simulate real-time data drift
  useEffect(() => {
    const analyticsInterval = setInterval(() => {
      setLatency(prev => Math.max(15, Math.min(48, prev + Math.floor((Math.random() - 0.5) * 6))));
      setAiConfidence(prev => +(Math.max(0.92, Math.min(0.99, prev + (Math.random() - 0.5) * 0.01))).toFixed(3));
      setCpuUsage(prev => Math.max(30, Math.min(85, prev + Math.floor((Math.random() - 0.5) * 8))));
      setMemoryUsage(prev => +(Math.max(7.5, Math.min(12.4, prev + (Math.random() - 0.5) * 0.4))).toFixed(1));

      // Occasionally add a new log row to simulate active scanner streams
      if (Math.random() > 0.6) {
        const now = new Date();
        const timestamp = now.toLocaleTimeString('en-GB') + '.' + String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);
        const nodeIds = ['HUB_02', 'HUB_04', 'HUB_09', 'HUB_12'];
        const mockPlates = ['KA-491-AB', 'TN-112-X', 'MH-902-S', 'DL-827-C'];
        const classTypes = ['PRIVATE', 'COMMERCIAL', 'EMERGENCY'];
        const isViolation = Math.random() > 0.8;
        
        const newLog = {
          time: timestamp,
          node: nodeIds[Math.floor(Math.random() * nodeIds.length)],
          plate: mockPlates[Math.floor(Math.random() * mockPlates.length)],
          class: classTypes[Math.floor(Math.random() * classTypes.length)],
          conf: (0.91 + Math.random() * 0.08).toFixed(3),
          status: isViolation ? 'SPEED_VIO' : 'CLEARED'
        };
        
        setHealthLogs(prev => [newLog, ...prev.slice(0, 3)]);
        
        if (isViolation) {
          const newAlert = {
            zone: `${newLog.node}_VIOLATION`,
            time: 'Just now',
            status: 'critical'
          };
          setAlertHistory(prev => [newAlert, ...prev.slice(0, 2)]);
          addLog('WARN', `Live telemetry violation flagged at node ${newLog.node} for plate ${newLog.plate}`);
        }
      }
    }, 3000);

    return () => clearInterval(analyticsInterval);
  }, [addLog]);

  // Chart configs
  const detectionTrendsData = {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'],
    datasets: [
      {
        label: 'Total Scans',
        data: [120, 190, 300, 250, 210, 180, 100],
        backgroundColor: 'rgba(0, 240, 255, 0.2)',
        borderColor: '#00f0ff',
        borderWidth: 2,
        borderRadius: 2
      },
      {
        label: 'Violations',
        data: [15, 34, 45, 20, 30, 22, 10],
        backgroundColor: 'rgba(255, 180, 171, 0.2)',
        borderColor: '#ffb4ab',
        borderWidth: 2,
        borderRadius: 2
      }
    ]
  };

  const vehicleCategoriesData = {
    labels: ['Private Vehicles', 'Commercial Units', 'Emergency/Special'],
    datasets: [{
      data: [65, 20, 15],
      backgroundColor: ['#00f0ff', '#c3c6d8', '#ffb4ab'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  return (
    <div className="space-y-lg">
      
      {/* Analytics Header bar */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg text-primary uppercase">Intelligence Panel</h1>
          <p className="font-body-lg text-on-surface-variant">Centralized Vehicle Analytics & Security intelligence diagnostics.</p>
        </div>
        <div className="flex gap-sm w-full md:w-auto">
          <button 
            onClick={() => alert("Report downloaded successfully.")}
            className="flex-grow md:flex-grow-0 px-lg py-md bg-primary-container text-on-primary font-label-caps text-xs hover:brightness-110 shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all flex items-center justify-center gap-sm active:scale-95 duration-200 uppercase font-bold"
          >
            <span className="material-symbols-outlined text-[18px]">file_download</span>
            Export Report
          </button>
          <div className="px-lg py-md glass-card flex items-center justify-center gap-sm rounded text-xs font-data-mono">
            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            <span>LAST 24 HOURS</span>
          </div>
        </div>
      </header>

      {/* Bento grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        
        {/* Main Graph: Detection Trends */}
        <div className="md:col-span-8 glass-card p-lg relative overflow-hidden flex flex-col justify-between rounded-lg">
          <div className="scanning-hud"></div>
          <div className="flex justify-between items-center mb-lg">
            <h3 className="font-headline-sm text-sm text-primary flex items-center gap-sm uppercase tracking-wider font-bold">
              <span className="material-symbols-outlined">show_chart</span> 
              Detection Trends & Violation Vectors
            </h3>
          </div>
          <div className="h-[280px]">
            <Bar 
              data={detectionTrendsData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: '#849495', font: { size: 9, family: 'JetBrains Mono' } } },
                  y: { grid: { color: '#1f293d' }, ticks: { color: '#849495', font: { size: 9, family: 'JetBrains Mono' } } }
                }
              }}
            />
          </div>
          <div className="border-t border-outline-variant/30 mt-md pt-sm flex justify-between font-data-mono text-[9px] text-outline">
            <span>TOTAL SCANS INDICATOR: ACTIVE cyan</span>
            <span>VIOLATION VECTOR: FLAGGED light-red</span>
          </div>
        </div>

        {/* Doughnut Categories Chart */}
        <div className="md:col-span-4 glass-card p-lg flex flex-col justify-between rounded-lg">
          <h3 className="font-headline-sm text-sm text-primary uppercase tracking-wider font-bold mb-md">Vehicle Categories</h3>
          <div className="relative flex justify-center items-center h-44">
            <Doughnut 
              data={vehicleCategoriesData}
              options={{
                cutout: '75%',
                plugins: { legend: { display: false } },
                responsive: true,
                maintainAspectRatio: false
              }}
            />
            <div className="absolute w-28 h-28 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display-lg text-[22px] text-primary font-bold">1,248</span>
              <span className="font-label-caps text-[9px] text-outline">TOTAL UNITS</span>
            </div>
          </div>
          <div className="space-y-sm mt-md font-data-mono text-[10px]">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-sm text-outline"><i className="w-2 h-2 rounded-full bg-primary-container block"></i> Private Vehicles</span>
              <span className="text-primary font-bold">65%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-sm text-outline"><i className="w-2 h-2 rounded-full bg-secondary block"></i> Commercial Shards</span>
              <span className="text-primary font-bold">20%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-sm text-outline"><i className="w-2 h-2 rounded-full bg-error block"></i> Emergency/Flagged</span>
              <span className="text-primary font-bold">15%</span>
            </div>
          </div>
        </div>

        {/* Satellite Map Hotspots simulation */}
        <div className="md:col-span-12 lg:col-span-7 glass-card overflow-hidden rounded-lg flex flex-col">
          <div className="p-lg flex justify-between items-center border-b border-outline-variant/30">
            <h3 className="font-headline-sm text-sm text-primary uppercase font-bold tracking-wider">Traffic Hotspot Radar Grid</h3>
            <div className="flex items-center gap-sm bg-surface-container-high/60 px-md py-1 rounded-full border border-outline-variant/30">
              <span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>
              <span className="font-label-caps text-[9px] text-error font-bold">LIVE VIOLATION HOTSPOTS</span>
            </div>
          </div>
          <div className="relative h-[340px] w-full bg-surface-container-lowest overflow-hidden">
            <img 
              alt="City Map Heatmap" 
              className="w-full h-full object-cover opacity-20 grayscale" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBoMJHrzwGZjgD6wzRQOnrizEr1KLzoIHK7Bq7bibn7fDt-0gwWX_dLxT4a-UbeF_LJSkNqUZDjj1GNN5OIH7QUmnIx2BDaC8ePaMAFHtIFsKIt5t5k-8zGEa2Hd6W0JCbBw3E1ofAnrbw_OOYXckqDH6Yxsb2yx8ziDlGbVNHVIrDDr_a4HoB6T-JiDP-XazV5htIEN7KezMJTbAIbyWJBsG1w0Es2mQs_zmzBJphR0yOtwMB71g0lGqLvlcSwhSVRbEOed6CcbH0R"
            />
            {/* Blurry glow hotspots overlay */}
            <div className="absolute top-1/4 left-1/3 w-16 h-16 bg-error/20 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute top-1/2 left-2/3 w-24 h-24 bg-error/30 rounded-full blur-2xl animate-pulse"></div>
            <div className="absolute bottom-1/4 left-1/4 w-20 h-20 bg-primary-container/10 rounded-full blur-xl animate-pulse"></div>
            
            {/* Floating details overlay panel */}
            <div className="absolute bottom-lg right-lg p-md glass-card border-primary/20 rounded-lg max-w-[200px]">
              <div className="font-label-caps text-[9px] text-primary mb-2 font-bold tracking-wider">ACTIVE RADAR NODES</div>
              <div className="space-y-1 font-data-mono text-[9px] text-outline">
                <div>SECTOR_A: <span className="text-primary font-bold">SECURE</span></div>
                <div>SECTOR_B: <span className="text-error font-bold">VIO LOCKDOWN</span></div>
                <div>SECTOR_C: <span className="text-primary font-bold">SECURE</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* System performance metrics cards */}
        <div className="md:col-span-12 lg:col-span-5 grid grid-cols-2 gap-gutter">
          <div className="glass-card p-md flex flex-col justify-between aspect-square rounded-lg">
            <span className="material-symbols-outlined text-primary text-[28px]">speed</span>
            <div>
              <div className="font-display-lg text-2xl text-primary font-bold font-data-mono">{latency}<span className="text-xs">ms</span></div>
              <div className="font-label-caps text-[9px] text-outline uppercase tracking-wider">Network Latency</div>
            </div>
            <div className="w-full h-1 bg-outline-variant rounded-full overflow-hidden">
              <div className="h-full bg-primary-container transition-all duration-1000" style={{ width: `${Math.min(100, (latency/48)*100)}%` }}></div>
            </div>
          </div>

          <div className="glass-card p-md flex flex-col justify-between aspect-square rounded-lg">
            <span className="material-symbols-outlined text-primary text-[28px]">sync</span>
            <div>
              <div className="font-display-lg text-2xl text-primary font-bold font-data-mono">99.8<span className="text-xs">%</span></div>
              <div className="font-label-caps text-[9px] text-outline uppercase tracking-wider">Database Shard Sync</div>
            </div>
            <div className="w-full h-1 bg-outline-variant rounded-full overflow-hidden">
              <div className="w-[99.8%] h-full bg-primary-container"></div>
            </div>
          </div>

          <div className="glass-card p-md flex flex-col justify-between aspect-square rounded-lg">
            <span className="material-symbols-outlined text-primary text-[28px]">psychology</span>
            <div>
              <div className="font-display-lg text-2xl text-primary font-bold font-data-mono">{aiConfidence}</div>
              <div className="font-label-caps text-[9px] text-outline uppercase tracking-wider">OCR Confidence Rating</div>
            </div>
            <div className="w-full h-1 bg-outline-variant rounded-full overflow-hidden">
              <div className="h-full bg-primary-container transition-all duration-1000" style={{ width: `${aiConfidence * 100}%` }}></div>
            </div>
          </div>

          <div className="glass-card p-md flex flex-col justify-between aspect-square rounded-lg border-error/20">
            <span className="material-symbols-outlined text-error text-[28px]">warning</span>
            <div>
              <div className="font-display-lg text-2xl text-error font-bold font-data-mono">{alertHistory.filter(h => h.status === 'critical').length}</div>
              <div className="font-label-caps text-[9px] text-outline uppercase tracking-wider">Flagged Alert Incidents</div>
            </div>
            <div className="w-full h-1 bg-outline-variant rounded-full overflow-hidden">
              <div className="w-[40%] h-full bg-error"></div>
            </div>
          </div>
        </div>

        {/* Detailed System Health Table / Detection Intelligence Feed */}
        <div className="md:col-span-12 glass-card p-lg overflow-x-auto rounded-lg">
          <h3 className="font-headline-sm text-sm text-primary mb-lg flex items-center gap-sm uppercase font-bold tracking-wider border-b border-outline-variant/30 pb-xs">
            <span className="material-symbols-outlined">terminal</span> 
            Detection Intelligence Streams Feed
          </h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/60 text-left text-outline">
                <th className="py-md font-label-caps text-[10px]">TIMESTAMP</th>
                <th className="py-md font-label-caps text-[10px]">NODE_ID</th>
                <th className="py-md font-label-caps text-[10px]">PLATE_ID</th>
                <th className="py-md font-label-caps text-[10px]">CLASS</th>
                <th className="py-md font-label-caps text-[10px]">CONFIDENCE</th>
                <th className="py-md font-label-caps text-[10px]">STATUS</th>
              </tr>
            </thead>
            <tbody className="font-data-mono text-xs">
              {healthLogs.map((log, idx) => (
                <tr key={idx} className="border-b border-outline-variant/30 hover:bg-surface-bright/20 transition-colors">
                  <td className="py-md text-outline-variant">{log.time}</td>
                  <td className="py-md text-primary">{log.node}</td>
                  <td className="py-md font-bold text-on-surface font-plate-id">{log.plate}</td>
                  <td className="py-md text-outline">{log.class}</td>
                  <td className="py-md text-outline">{log.conf}</td>
                  <td className="py-md">
                    <span className={`px-sm py-0.5 text-[9px] font-label-caps border rounded-sm ${
                      log.status === 'SPEED_VIO' 
                        ? 'bg-error-container text-on-error-container border-error/30 animate-pulse' 
                        : 'bg-primary/10 text-primary border-primary/20'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
