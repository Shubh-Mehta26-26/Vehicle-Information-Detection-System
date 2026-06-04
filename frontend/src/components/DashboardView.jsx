import React, { useState, useEffect, useRef } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function DashboardView({ addLog, onDetectComplete }) {
  const [activeMode, setActiveMode] = useState('upload'); // 'upload' or 'webcam'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [webcamStream, setWebcamStream] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchPlate, setSearchPlate] = useState('');
  const [stats, setStats] = useState({ total: 12, active: 11, stolen: 1, searches: 24 });
  const [analytics, setAnalytics] = useState(null);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Pipeline viewer step
  const [pipelineStep, setPipelineStep] = useState('original');
  const [recentScans, setRecentScans] = useState([
    { plate: 'KA01XY1234', desc: 'Black Sedan • 12:45:02', status: 'Active', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTtLLqAFMR-JQRp95lXiyecVlmG6Gn2ACuIXupyUe6Hb8nAgklpXSY59zD_ed1C6CFkRuxr511ePtfAVwxGHQ_9HZTKiq_lUEFSSYmM7aU0iy7Hf0cWmJKYLSntDoi5ptwXq2o0Gxhn36nCBGhWSSxvDH9NQ8XvJrUz2KvWH6lXuuGqPQzVlLxuhCAZK-HNv6ZnfImWdT-a3XRfOAeZv1WgPHYjzLOQUeMzrXxr42YHKUhNRdk3Yt0nLmSrohm9C4oLkQs8UKtsHww' },
    { plate: 'MH12AB9988', desc: 'Blue Coupe • 12:42:15', status: 'Active', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDEDMUwDkd6A-h90VjZryT2-YrHCdoO5Ymy24SVzQnojNwf4BpOV5bx-jKq-kH55nM1V7LOE7tHbYNc8cdUcXrGuiMZkRHuaZZbHsM5yLD2q2Z2m8jEu1nuzkBVJR-Q-b2ZcQ-wD3slbLueVzlDM3iiJqQcTVI-iFfw--j4y73g2Gu9iMeLBWfjGYMOStf3t4kPxFqi8BVe0Rxht1mKqbCHM6fJq8FQ7EF_plPfUSQ1gmvMPk8EqWeX0TzduTgVuiL7vMRIsXsrW4S8' },
    { plate: 'KA01XY9999', desc: 'White SUV • 12:40:01', status: 'Stolen', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCQWv7ns1ga0GDDuRUtFAN4Zh2mYRYDlLcXMDQx4uIs820v63XbYFKw_RLfpLWSkC5vKF70Zi_aogO-iSRAQFzCaoCAofBxANfNejHmQ-1K7bRVhMbTt0YDU1lUanIW2s64ggeiCpiw5gprtjZQM20_ANTJXEVtXyj3NV-vDL8JZtkq1BDuOx6ky9bP1znrFdHhnNnJXUuW_32nyPmN2GqInJVYVA6uAsWH24MFHjT8jpQ8nXc6QzkSP2JlaXzdTfFt5rT7G8lO1pg' }
  ]);

  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  // Fetch stats and charts on load
  useEffect(() => {
    fetchStats();
    fetchAnalyticsData();
  }, []);

  // Cleanup webcam stream on unmount
  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, [webcamStream]);

  const fetchStats = async () => {
    try {
      // In a real setup, app.py runs on localhost:5000, proxied by Vite
      // Fallback is used if fetch fails
      const res = await fetch('/stats_data');
      if (res.ok) {
        const data = await res.json();
        // Calculate totals from backend types and status
        const total = Object.values(data.types).reduce((a, b) => a + b, 0);
        const stolen = data.status.Stolen || 0;
        const active = total - stolen;
        const totalSearches = Object.values(data.history).reduce((a, b) => a + b, 0);
        setStats({ total, active, stolen, searches: totalSearches || 24 });
      }
    } catch (e) {
      console.warn("Could not connect to Flask API backend, using local mock metrics.");
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      const res = await fetch('/stats_data');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      } else {
        generateMockAnalytics();
      }
    } catch (e) {
      generateMockAnalytics();
    }
  };

  const generateMockAnalytics = () => {
    setAnalytics({
      types: { Sedan: 45, SUV: 25, Truck: 20, Bike: 10 },
      status: { Active: 35, Stolen: 7 },
      history: { '08:00': 120, '10:00': 190, '12:00': 300, '14:00': 250, '16:00': 210 }
    });
  };

  // Toggle modes
  const handleModeSwitch = (mode) => {
    if (mode === activeMode) return;
    setActiveMode(mode);
    setErrorMsg('');
    if (mode === 'webcam') {
      startWebcam();
    } else {
      stopWebcam();
    }
  };

  // Start Webcam stream
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      setWebcamStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      addLog('INFO', 'Local webcam interface initialized at 30 FPS.');
    } catch (err) {
      console.error('Webcam access error:', err);
      setErrorMsg('Webcam access was denied or is unavailable. Please upload a file instead.');
      setActiveMode('upload');
      addLog('ERROR', 'Webcam stream connection failed: Access Denied.');
    }
  };

  // Stop Webcam stream
  const stopWebcam = () => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(track => track.stop());
      setWebcamStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Drop zone events
  const handleFileDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelection(file);
  };

  const handleFileSelection = (file) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Invalid file type. Please upload a PNG, JPG, or BMP file.');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg('');
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResult(null);
    setErrorMsg('');
  };

  // Capture frame from webcam and scan
  const captureWebcamFrame = () => {
    if (!webcamStream || !videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    
    // Draw mirrored or standard frame
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    scanImageBase64(dataUrl);
  };

  // Upload file and scan
  const handleFileScan = async () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append('file', selectedFile);
    
    setLoading(true);
    setErrorMsg('');
    addLog('INFO', `Uploading file: ${selectedFile.name} for OCR segmentation...`);
    
    try {
      const res = await fetch('/detect', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      handleScanResult(data, previewUrl);
    } catch (e) {
      console.warn("Backend unavailable, running simulation fallback...");
      simulateOcrScanner(previewUrl);
    } finally {
      setLoading(false);
    }
  };

  const scanImageBase64 = async (base64Data) => {
    setLoading(true);
    setErrorMsg('');
    addLog('INFO', "Initiated camera snapshot OCR packet dispatch...");

    try {
      const res = await fetch('/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Data })
      });
      const data = await res.json();
      handleScanResult(data, base64Data);
    } catch (e) {
      console.warn("Backend unavailable, running simulation fallback...");
      simulateOcrScanner(base64Data);
    } finally {
      setLoading(false);
    }
  };

  // Manual Override Search
  const handleManualSearch = async () => {
    if (!searchPlate) return;
    setLoading(true);
    setErrorMsg('');
    addLog('INFO', `Executing manual lookup override for query ID: [${searchPlate.toUpperCase()}]`);

    try {
      const res = await fetch('/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plate: searchPlate })
      });
      const data = await res.json();
      
      if (data.success) {
        handleScanResult(data, null);
      } else {
        setErrorMsg(data.error || 'Manual search failed.');
        addLog('WARN', `Manual search failed: ${data.error}`);
      }
    } catch (e) {
      console.warn("Backend lookup failed, querying simulated records.");
      simulateOcrScanner(null, searchPlate.toUpperCase());
    } finally {
      setLoading(false);
    }
  };

  // Handle OCR scan result
  const handleScanResult = (data, imageSrc) => {
    if (!data.success && !data.plate_number) {
      setErrorMsg(data.error || 'Failed to detect license plate.');
      setResult(null);
      addLog('WARN', `OCR scanning error: ${data.error || 'Character confidence below threshold'}`);
      return;
    }

    setResult(data);
    setPipelineStep('original');
    
    // Add to recent detections
    const newScan = {
      plate: data.plate_number,
      desc: `${data.vehicle_info?.vehicle_color || 'Unknown'} ${data.vehicle_info?.vehicle_type || 'Vehicle'} • ${new Date().toLocaleTimeString()}`,
      status: data.vehicle_info?.status || 'Active',
      img: imageSrc || 'https://api.placeholder.com/150/100?text=Plate'
    };
    
    setRecentScans(prev => [newScan, ...prev.slice(0, 4)]);
    addLog('INFO', `Plate extracted: [${data.plate_number}] with confidence ${data.vehicle_found ? 'MATCHED' : 'UNREGISTERED'}.`);
    
    if (data.vehicle_info?.status === 'Stolen') {
      addLog('ERROR', `CRITICAL SECURITY BREACH: Stolen vehicle detected: [${data.plate_number}]!`);
      // Notify parent app of stolen alert
      if (onDetectComplete) onDetectComplete(true);
    } else {
      if (onDetectComplete) onDetectComplete(false);
    }
    
    // Refresh stats
    fetchStats();
    fetchAnalyticsData();
  };

  // Simulation Fallback for testing when Python server isn't running
  const simulateOcrScanner = (imageSrc, typedPlate = null) => {
    let mockPlate = typedPlate || (Math.random() > 0.5 ? 'KA01XY9999' : 'KA01AB1234');
    
    // Check if stolen
    const isStolen = mockPlate === 'KA01XY9999' || mockPlate.includes('9999');
    
    const mockData = {
      success: true,
      plate_number: mockPlate,
      vehicle_found: true,
      image_path: imageSrc || 'https://api.placeholder.com/600/400?text=Vehicle+Scan',
      annotated_path: imageSrc || 'https://api.placeholder.com/600/400?text=Target+Locked',
      pipeline: {
        original: imageSrc || 'https://api.placeholder.com/600/400?text=Original+Uploaded',
        gray: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw64bjXcT6v34_Kc9OyR_saHMkkZsjnmYoReUPViiRUn1-4J4TW0BMe2sBx12122oZKilqU-A9VOawdsy4ZYKt-MWN2eQQgowWIrVoWfWq-Oz_RYzP-wjRvZUoiS61XZMx6kchd_vhB0ESB1TPbi2pOiVsHPDqolEf5q_swbd3YbH8y5xcUXG9cGw-DN9yW1wEtZVVkQLL3KZ5rbJ63GRDeU-IXl52mPDhnhTwIfqu6Kw0b0kLWKCNIqk3uRPWBRKcdPYG41cdcgAo',
        blur: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw64bjXcT6v34_Kc9OyR_saHMkkZsjnmYoReUPViiRUn1-4J4TW0BMe2sBx12122oZKilqU-A9VOawdsy4ZYKt-MWN2eQQgowWIrVoWfWq-Oz_RYzP-wjRvZUoiS61XZMx6kchd_vhB0ESB1TPbi2pOiVsHPDqolEf5q_swbd3YbH8y5xcUXG9cGw-DN9yW1wEtZVVkQLL3KZ5rbJ63GRDeU-IXl52mPDhnhTwIfqu6Kw0b0kLWKCNIqk3uRPWBRKcdPYG41cdcgAo',
        edges: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCw64bjXcT6v34_Kc9OyR_saHMkkZsjnmYoReUPViiRUn1-4J4TW0BMe2sBx12122oZKilqU-A9VOawdsy4ZYKt-MWN2eQQgowWIrVoWfWq-Oz_RYzP-wjRvZUoiS61XZMx6kchd_vhB0ESB1TPbi2pOiVsHPDqolEf5q_swbd3YbH8y5xcUXG9cGw-DN9yW1wEtZVVkQLL3KZ5rbJ63GRDeU-IXl52mPDhnhTwIfqu6Kw0b0kLWKCNIqk3uRPWBRKcdPYG41cdcgAo',
        cropped: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDTtLLqAFMR-JQRp95lXiyecVlmG6Gn2ACuIXupyUe6Hb8nAgklpXSY59zD_ed1C6CFkRuxr511ePtfAVwxGHQ_9HZTKiq_lUEFSSYmM7aU0iy7Hf0cWmJKYLSntDoi5ptwXq2o0Gxhn36nCBGhWSSxvDH9NQ8XvJrUz2KvWH6lXuuGqPQzVlLxuhCAZK-HNv6ZnfImWdT-a3XRfOAeZv1WgPHYjzLOQUeMzrXxr42YHKUhNRdk3Yt0nLmSrohm9C4oLkQs8UKtsHww'
      },
      vehicle_info: isStolen ? {
        registration_number: 'KA01XY9999',
        owner_name: 'STOLEN VEHICLE / CASE #ST-9912',
        vehicle_type: 'SUV',
        vehicle_model: 'Toyota Fortuner',
        vehicle_color: 'Black',
        registration_date: '2015-01-01',
        address: 'Bangalore City Shard, Karnataka',
        phone: '100 / Emergency Dispatch',
        status: 'Stolen'
      } : {
        registration_number: mockPlate,
        owner_name: 'SURESH SHARMA',
        vehicle_type: 'Car',
        vehicle_model: 'Hyundai Swift',
        vehicle_color: 'White',
        registration_date: '2021-03-12',
        address: 'MG Road Hub, Bangalore, Karnataka',
        phone: '9845011223',
        status: 'Active'
      },
      police_contact: isStolen ? {
        station: 'Bangalore Central Police Station',
        phone: '080-22941100'
      } : null
    };

    setTimeout(() => {
      handleScanResult(mockData, imageSrc);
    }, 1200);
  };

  // Get dynamic descriptions for pipeline tabs
  const getPipelineDescription = (step) => {
    const desc = {
      original: "Original uploaded vehicle image frame.",
      gray: "Grayscale conversion: removes hue and saturation to focus purely on pixel intensities.",
      blur: "Gaussian Blur: suppresses high-frequency image noise to prepare for edge outlines.",
      edges: "Canny Edges: detects sharp changes in intensity gradients to highlight structural boundaries.",
      cropped: "Cropped License Plate Region: extracted plate crop using quadrilateral contour bounding boxes."
    };
    return desc[step] || "";
  };

  // Render Charts data config
  const typeChartData = analytics ? {
    labels: Object.keys(analytics.types),
    datasets: [{
      data: Object.values(analytics.types),
      backgroundColor: ['#00f0ff', '#dbfcff', '#424655', '#ffb4ab', '#ab47bc'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  } : null;

  const activityChartData = analytics ? {
    labels: Object.keys(analytics.history),
    datasets: [{
      data: Object.values(analytics.history),
      backgroundColor: '#00f0ff',
      borderRadius: 2
    }]
  } : null;

  return (
    <div className="space-y-lg">
      {/* Quick stats strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div className="glass-card p-md flex items-center gap-md">
          <div className="w-12 h-12 rounded bg-primary-container/10 border border-primary-container/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary-container">shield</span>
          </div>
          <div>
            <div className="text-[10px] text-outline font-label-caps uppercase">Scans Completed</div>
            <div className="text-xl font-headline-md text-primary font-bold">{stats.total}</div>
          </div>
        </div>
        <div className="glass-card p-md flex items-center gap-md">
          <div className="w-12 h-12 rounded bg-error/10 border border-error/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-error">warning</span>
          </div>
          <div>
            <div className="text-[10px] text-outline font-label-caps uppercase">Threats Flagged</div>
            <div className="text-xl font-headline-md text-error font-bold">{stats.stolen}</div>
          </div>
        </div>
        <div className="glass-card p-md flex items-center gap-md">
          <div className="w-12 h-12 rounded bg-primary/10 border border-primary/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">speed</span>
          </div>
          <div>
            <div className="text-[10px] text-outline font-label-caps uppercase">Scanning Latency</div>
            <div className="text-xl font-headline-md text-primary font-bold">12ms</div>
          </div>
        </div>
        <div className="glass-card p-md flex items-center gap-md">
          <div className="w-12 h-12 rounded bg-outline/10 border border-outline/30 flex items-center justify-center">
            <span className="material-symbols-outlined text-outline">database</span>
          </div>
          <div>
            <div className="text-[10px] text-outline font-label-caps uppercase">System Shard Sync</div>
            <div className="text-xl font-headline-md text-on-surface font-bold">99.8%</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        {/* Left Column: Detection Controls */}
        <div className="lg:col-span-1 space-y-gutter">
          <div className="glass-card p-md overflow-hidden">
            <div className="flex justify-between items-center mb-md">
              <h2 className="font-headline-sm text-primary text-sm uppercase tracking-wider">Detection Source</h2>
              <div className="flex bg-surface-container rounded p-0.5">
                <button
                  onClick={() => handleModeSwitch('webcam')}
                  className={`px-3 py-1 text-[9px] font-label-caps rounded ${
                    activeMode === 'webcam' ? 'bg-primary-container text-surface font-bold' : 'text-outline hover:text-on-surface'
                  }`}
                >
                  WEBCAM
                </button>
                <button
                  onClick={() => handleModeSwitch('upload')}
                  className={`px-3 py-1 text-[9px] font-label-caps rounded ${
                    activeMode === 'upload' ? 'bg-primary-container text-surface font-bold' : 'text-outline hover:text-on-surface'
                  }`}
                >
                  UPLOAD
                </button>
              </div>
            </div>

            {/* Webcam Live Capture Viewfinder */}
            {activeMode === 'webcam' && (
              <div className="scanner-hud aspect-video bg-black rounded border border-outline-variant flex items-center justify-center relative">
                <div className="scanner-line"></div>
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-60"></video>
                <div className="absolute inset-4 border-2 border-primary-container/30 rounded flex items-center justify-center pointer-events-none">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary-container"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary-container"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary-container"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary-container"></div>
                  <div className="w-12 h-12 border border-primary-container/40 rounded-full flex items-center justify-center radar-pulse">
                    <div className="w-2 h-2 bg-primary-container rounded-full animate-ping"></div>
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-[9px] font-data-mono text-white tracking-widest bg-black/60 px-2 py-0.5 rounded">LIVE_STREAM // WEBCAM_LINK</span>
                </div>
              </div>
            )}

            {/* File Upload Zone */}
            {activeMode === 'upload' && (
              <div>
                {!previewUrl ? (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    onClick={triggerFileSelect}
                    className="aspect-video bg-black/40 rounded border border-dashed border-outline-variant hover:border-primary flex flex-col items-center justify-center cursor-pointer transition-colors p-md text-center"
                  >
                    <span className="material-symbols-outlined text-outline text-3xl mb-2">upload_file</span>
                    <p className="font-label-caps text-xs text-on-surface">Drag & Drop vehicle image</p>
                    <p className="text-[10px] text-outline mt-1">or click to browse local filesystem</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.bmp"
                      onChange={(e) => e.target.files[0] && handleFileSelection(e.target.files[0])}
                      hidden
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-black rounded border border-outline-variant flex items-center justify-center relative overflow-hidden">
                    <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                    <button
                      onClick={clearSelection}
                      className="absolute top-2 right-2 px-2 py-1 bg-black/70 border border-outline-variant hover:border-error text-error text-[10px] rounded hover:bg-black transition-colors font-label-caps"
                    >
                      ✕ CLEAR
                    </button>
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="mt-md p-sm border border-red-900 bg-red-950/40 text-error text-xs rounded">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Scanning and search actions */}
            <div className="mt-md space-y-md">
              {activeMode === 'webcam' ? (
                <button
                  disabled={loading}
                  onClick={captureWebcamFrame}
                  className="w-full py-md bg-primary-container text-surface hover:brightness-110 active:scale-[0.98] transition-all font-label-caps text-xs font-bold rounded flex items-center justify-center gap-sm shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-lg">videocam</span>
                  CAPTURE & SCAN PLATE
                </button>
              ) : (
                <button
                  disabled={!selectedFile || loading}
                  onClick={handleFileScan}
                  className="w-full py-md bg-primary-container text-surface hover:brightness-110 active:scale-[0.98] transition-all font-label-caps text-xs font-bold rounded flex items-center justify-center gap-sm shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-50 disabled:shadow-none"
                >
                  <span className="material-symbols-outlined text-lg">search_insights</span>
                  DETECT NUMBER PLATE
                </button>
              )}

              <div className="border-t border-outline-variant/30 pt-md">
                <label className="text-[9px] font-label-caps text-outline mb-1 block">MANUAL LOCKUP OVERRIDE</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="ENTER PLATE NUMBER (e.g. KA01AB1234)..."
                    value={searchPlate}
                    onChange={(e) => setSearchPlate(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
                    className="w-full bg-surface-container border border-outline-variant text-primary font-plate-id text-sm px-4 py-3 rounded focus:border-primary-container focus:ring-0 placeholder:text-outline-variant/40 transition-all uppercase"
                  />
                  <button
                    disabled={loading}
                    onClick={handleManualSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 material-symbols-outlined text-primary-container hover:text-primary transition-colors"
                  >
                    search
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Detections List */}
          <div className="glass-card p-md">
            <h2 className="font-headline-sm text-primary text-sm uppercase mb-md tracking-wider">Recent Detections</h2>
            <div className="space-y-3">
              {recentScans.map((scan, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border-b border-outline-variant/30 hover:bg-surface-bright/20 transition-all group rounded">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded overflow-hidden border border-outline-variant/30 bg-surface-container">
                      <img src={scan.img} alt="Vehicle crop" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className={`font-plate-id text-xs ${scan.status === 'Stolen' ? 'text-error' : 'text-on-surface'}`}>
                        {scan.plate}
                      </div>
                      <div className="text-[9px] text-outline font-data-mono">{scan.desc}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setSearchPlate(scan.plate);
                      // Execute lookup
                      setLoading(true);
                      simulateOcrScanner(scan.img, scan.plate);
                    }}
                    className="material-symbols-outlined text-outline group-hover:text-primary transition-colors cursor-pointer"
                  >
                    {scan.status === 'Stolen' ? 'warning' : 'visibility'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Results & Stage Analyses */}
        <div className="lg:col-span-2 space-y-gutter">
          <div className="glass-card p-lg min-h-[400px] flex flex-col relative" id="result-panel">
            {loading && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center space-y-md">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="font-label-caps text-xs text-primary animate-pulse tracking-widest">RUNNING COMPUTER VISION DETECTION PIPELINE...</p>
              </div>
            )}

            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center opacity-50 space-y-md p-xl text-center">
                <div className="w-20 h-20 border border-outline-variant rounded-full flex items-center justify-center animate-pulse">
                  <span className="material-symbols-outlined text-5xl text-primary-container">radar</span>
                </div>
                <p className="font-label-caps text-xs tracking-widest uppercase">AWAITING SYSTEM SCAN OR VEHICLE LOOKUP...</p>
                <p className="text-[10px] text-outline max-w-xs">Upload a vehicle photo or use live camera feed to parse credentials against SQLite registry.</p>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-md">
                <div className="flex flex-col md:flex-row justify-between items-start gap-lg border-b border-outline-variant/30 pb-md">
                  <div className="space-y-3">
                    <div className="inline-flex flex-col">
                      <span className="text-[9px] font-label-caps text-outline mb-1 uppercase tracking-wider">Identified Plate</span>
                      <div className="bg-white px-6 py-2 border-4 border-black rounded shadow-lg flex items-center justify-center">
                        <span className="font-plate-id text-black text-2xl tracking-widest">{result.plate_number}</span>
                      </div>
                    </div>
                    {result.vehicle_info?.status === 'Stolen' && (
                      <div className="bg-error/20 border border-error/40 px-3 py-2 flex items-center gap-2 rounded">
                        <span className="material-symbols-outlined text-error text-sm">warning</span>
                        <span className="text-error font-label-caps text-[10px] uppercase font-bold">FLAGGED: STOLEN VEHICLE ALERT REPORT #ST-9912</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-grow w-full md:w-auto">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2 bg-surface-container/50 border border-outline-variant rounded">
                        <div className="text-[9px] font-label-caps text-outline">OWNER</div>
                        <div className="text-sm font-headline-sm text-primary font-bold truncate">
                          {result.vehicle_info?.owner_name || 'N/A'}
                        </div>
                      </div>
                      <div className="p-2 bg-surface-container/50 border border-outline-variant rounded">
                        <div className="text-[9px] font-label-caps text-outline">VEHICLE MODEL</div>
                        <div className="text-sm font-headline-sm text-primary truncate">
                          {result.vehicle_info?.vehicle_model || 'N/A'}
                        </div>
                      </div>
                      <div className="p-2 bg-surface-container/50 border border-outline-variant rounded">
                        <div className="text-[9px] font-label-caps text-outline">REGISTRY STATUS</div>
                        <div className={`text-sm font-headline-sm font-bold uppercase ${
                          result.vehicle_info?.status === 'Stolen' ? 'text-error animate-pulse' : 'text-green-400'
                        }`}>
                          {result.vehicle_info?.status || 'N/A'}
                        </div>
                      </div>
                      <div className="p-2 bg-surface-container/50 border border-outline-variant rounded">
                        <div className="text-[9px] font-label-caps text-outline">TRACKING SECTOR</div>
                        <div className="text-sm font-headline-sm text-primary font-data-mono">
                          {result.vehicle_info?.address ? result.vehicle_info.address.split(',')[0] : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  {/* Left Column: Simulated Radar recovery map */}
                  <div className="relative h-[220px] bg-surface-container/30 rounded overflow-hidden border border-outline-variant flex flex-col justify-center items-center">
                    <div className="absolute inset-0 bg-[radial-gradient(#1f293d_1px,transparent_1px)] [background-size:16px_16px] opacity-20"></div>
                    <div className="absolute inset-0 radar-sweep opacity-10 pointer-events-none origin-center"></div>
                    
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-32 h-32 border border-primary-container/20 rounded-full flex items-center justify-center relative">
                        <div className="absolute w-24 h-24 border border-primary-container/30 rounded-full flex items-center justify-center radar-pulse"></div>
                        <div className={`w-4 h-4 rounded-full relative z-10 ${
                          result.vehicle_info?.status === 'Stolen' ? 'bg-error animate-ping' : 'bg-primary-container animate-pulse'
                        }`}></div>
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/80 px-2 py-0.5 border border-primary/20 rounded text-[9px] font-data-mono text-primary flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                      <span>GPS LINK LOCK: 12.9716° N, 77.5946° E</span>
                    </div>
                  </div>

                  {/* Right Column: OpenCV Pipeline viewer */}
                  <div className="space-y-sm flex flex-col justify-between">
                    <div className="flex border-b border-outline-variant/30 overflow-x-auto whitespace-nowrap">
                      {['original', 'gray', 'blur', 'edges', 'cropped'].map(step => (
                        <button
                          key={step}
                          onClick={() => setPipelineStep(step)}
                          className={`px-3 py-1.5 text-[9px] font-label-caps uppercase transition-all ${
                            pipelineStep === step ? 'text-primary border-b border-primary font-bold' : 'text-outline hover:text-primary'
                          }`}
                        >
                          {step}
                        </button>
                      ))}
                    </div>

                    <div className="aspect-video bg-black border border-outline-variant/60 rounded relative overflow-hidden flex items-center justify-center">
                      {result.pipeline && result.pipeline[pipelineStep] ? (
                        <img
                          src={result.pipeline[pipelineStep]}
                          alt={`Pipeline ${pipelineStep}`}
                          className="max-w-full max-h-full object-contain opacity-80"
                        />
                      ) : (
                        <div className="text-outline font-data-mono text-[10px]">No frame preview available for this step</div>
                      )}
                      
                      <div className="absolute top-2 right-2 flex gap-1">
                        <div className="w-1.5 h-1.5 bg-primary-container rounded-full animate-ping"></div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-2 text-[9px] font-data-mono text-primary-container border-t border-outline-variant/30">
                        {getPipelineDescription(pipelineStep)}
                      </div>
                    </div>
                  </div>
                </div>

                {result.police_contact && (
                  <div className="border border-red-500/20 bg-red-950/10 p-md rounded flex justify-between items-center gap-md">
                    <div>
                      <div className="text-[10px] text-outline font-label-caps uppercase">Local Police Dispatch Shard</div>
                      <div className="text-sm font-bold text-on-surface">{result.police_contact.station}</div>
                      <div className="text-[10px] text-error font-data-mono font-bold mt-0.5">🚨 EMERGENCY TELEPHONE: {result.police_contact.phone}</div>
                    </div>
                    <button
                      onClick={() => alert(`Simulating dispatch vector to emergency dispatcher: ${result.police_contact.phone}`)}
                      className="px-lg py-md bg-error hover:bg-red-600 transition-colors text-white text-xs font-label-caps rounded font-bold uppercase active:scale-95"
                    >
                      DISPATCH DISINTEGRATORS
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Collapsible Command Center */}
      {analytics && (
        <section className="glass-card p-md">
          <div className="flex justify-between items-center mb-md border-b border-outline-variant/30 pb-xs">
            <h2 className="font-headline-sm text-primary text-sm uppercase tracking-wider flex items-center gap-sm">
              <span className="material-symbols-outlined text-lg">query_stats</span>
              System command center & Analytics
            </h2>
            <span className="font-label-caps text-[9px] text-outline">Real-Time Database Metrics</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-[180px] relative flex justify-center items-center">
              {typeChartData && <Doughnut 
                data={typeChartData}
                options={{
                  cutout: '80%',
                  plugins: { legend: { display: false } },
                  responsive: true,
                  maintainAspectRatio: false
                }}
              />}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-label-caps text-[9px] text-outline">VEHICLE CLASSIFIERS</span>
                <span className="text-xl font-headline-md text-primary font-bold">{stats.total}</span>
              </div>
            </div>
            
            <div className="h-[180px]">
              {activityChartData && <Bar
                data={activityChartData}
                options={{
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { display: true, grid: { display: false }, ticks: { color: '#849495', font: { size: 9, family: 'JetBrains Mono' } } },
                    y: { display: false }
                  },
                  responsive: true,
                  maintainAspectRatio: false
                }}
              />}
            </div>

            <div className="flex flex-col justify-center space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-label-caps text-outline">OCR RECOGNITION RATE</span>
                <span className="text-xs font-data-mono text-primary-container">99.4%</span>
              </div>
              <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
                <div className="bg-primary-container h-full w-[99.4%] shadow-[0_0_10px_#00f0ff]"></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-label-caps text-outline">DATABASE LINK SPEED</span>
                <span className="text-xs font-data-mono text-primary-container">1.2 GB/S</span>
              </div>
              <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-[85%] shadow-[0_0_10px_#dbfcff]"></div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
