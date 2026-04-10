import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import {
  ArrowLeft, Camera, Map, Radio, Cpu, AlertTriangle, Shield, Zap,
  Activity, Eye, Crosshair, Volume2, VolumeX, Target,
  ChevronDown, WifiOff, Radar, ToggleLeft, ToggleRight, CameraOff
} from 'lucide-react';
import { armyAPI, alertAPI } from '../lib/api';
import { LiveFeed } from './LiveFeed';

// ── Types ──────────────────────────────────────────────────────────────────────
interface CameraData {
  cameraId: string;
  name: string;
  location: string;
  zone: string;
  status: 'active' | 'offline';
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  url?: string;
}

interface BoundingBox {
  x: number; y: number; w: number; h: number;
  label: string;
  severity: 'info' | 'warning' | 'critical';
  id: string;
}

interface LiveAlert {
  id: string;
  cameraId: string;
  cameraName: string;
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  time: Date;
}

interface CameraState {
  boxes: BoundingBox[];
  pulse: boolean;
}

interface ArmyCommandCenterProps {
  onBack: () => void;
  targetImages?: File[];
  connectedCameras?: Array<{ id: string; name: string; type: string }>;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const THREAT_COLOR: Record<string, string> = {
  low: '#22c55e', medium: '#f59e0b', high: '#f97316', critical: '#ef4444',
};
const THREAT_BG: Record<string, string> = {
  low: 'rgba(34,197,94,0.15)', medium: 'rgba(245,158,11,0.15)',
  high: 'rgba(249,115,22,0.15)', critical: 'rgba(239,68,68,0.15)',
};

const DETECTION_EVENTS = [
  { label: 'WEAPON DETECTED',     severity: 'critical' as const },
  { label: 'UNKNOWN PERSON',      severity: 'warning'  as const },
  { label: 'SUSPICIOUS MOVEMENT', severity: 'warning'  as const },
  { label: 'VEHICLE INTRUSION',   severity: 'critical' as const },
  { label: 'PERIMETER BREACH',    severity: 'critical' as const },
  { label: 'FACE UNRECOGNIZED',   severity: 'warning'  as const },
  { label: 'ARMED INDIVIDUAL',    severity: 'critical' as const },
  { label: 'COVERT APPROACH',     severity: 'warning'  as const },
];

const DECISION_SUGGESTIONS = [
  'Focus CAM-001 — high probability zone',
  'Increase coverage in Zone A',
  'Potential escalation detected — deploy backup',
  'Cross-reference with watchlist database',
  'Lock down East Flank access points',
  'Activate silent perimeter alarm',
  'Request aerial drone support',
  'Initiate biometric scan protocol',
];

// Seeded demo cameras (only shown in Demo Mode)
const DEMO_CAMERAS: CameraData[] = [
  { cameraId: 'CAM-001', name: 'Main Gate',     location: 'North Perimeter', zone: 'Zone A', status: 'active',  threatLevel: 'high',     type: 'ip', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/people-detection.mp4' },
  { cameraId: 'CAM-002', name: 'Perimeter Cam',    location: 'East Flank',      zone: 'Zone B', status: 'active',  threatLevel: 'critical', type: 'ip', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/person-bicycle-car-detection.mp4' },
  { cameraId: 'CAM-003', name: 'Command Center Feed',   location: 'HQ Building',     zone: 'Zone C', status: 'active',  threatLevel: 'low',      type: 'rtsp', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/head-pose-face-detection-female.mp4' },
  { cameraId: 'CAM-004', name: 'Visitor Check',   location: 'West Wing',       zone: 'Zone A', status: 'active',  threatLevel: 'medium',   type: 'ip', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/people-detection.mp4' },
  { cameraId: 'CAM-005', name: 'South Gate',     location: 'South Perimeter', zone: 'Zone D', status: 'offline', threatLevel: 'low',      type: 'ip'   },
  { cameraId: 'CAM-006', name: 'Drone Relay',    location: 'Air Control',     zone: 'Zone B', status: 'active',  threatLevel: 'medium',   type: 'drone', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/car-detection.mp4'},
  { cameraId: 'CAM-007', name: 'Warehouse Ext',  location: 'Logistics Zone',  zone: 'Zone D', status: 'active',  threatLevel: 'low',      type: 'ip', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/bottle-detection.mp4'  },
  { cameraId: 'CAM-008', name: 'Roof Overwatch', location: 'HQ Roof',         zone: 'Zone C', status: 'active',  threatLevel: 'medium',   type: 'rtsp', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/person-bicycle-car-detection.mp4' },
  { cameraId: 'CAM-009', name: 'Main Road CCTV', location: 'Access Road',     zone: 'Zone A', status: 'active',  threatLevel: 'high',     type: 'ip', url: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/car-detection.mp4'  },
];

// Tactical map positions (SVG 400×300 canvas)
const MAP_POSITIONS: Record<string, { x: number; y: number }> = {
  'CAM-001': { x: 200, y: 30  }, 'CAM-002': { x: 370, y: 150 },
  'CAM-003': { x: 200, y: 150 }, 'CAM-004': { x: 50,  y: 150 },
  'CAM-005': { x: 200, y: 270 }, 'CAM-006': { x: 320, y: 60  },
  'CAM-007': { x: 320, y: 240 }, 'CAM-008': { x: 200, y: 120 },
  'CAM-009': { x: 80,  y: 60  },
};

function playBeep(ctx: AudioContext | null, severity: string) {
  if (!ctx) return;
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.frequency.value = severity === 'critical' ? 880 : 440;
  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  osc.start(); osc.stop(ctx.currentTime + 0.35);
}

// ── Component ─────────────────────────────────────────────────────────────────
export function ArmyCommandCenter({ onBack, targetImages = [], connectedCameras = [] }: ArmyCommandCenterProps) {
  // Demo mode: when OFF, no simulation runs and no fake data is shown
  const [demoMode,       setDemoMode]       = useState(false);
  const [cameras,        setCameras]        = useState<CameraData[]>([]);
  const [cameraStates,   setCameraStates]   = useState<Record<string, CameraState>>({});
  const [alerts,         setAlerts]         = useState<LiveAlert[]>([]);
  const [activeTab,      setActiveTab]      = useState<'cameras' | 'drone' | 'sensors' | 'map' | 'watchlist'>('cameras');
  const [gridLayout,     setGridLayout]     = useState<'1x1' | '2x2' | '3x3'>('3x3');
  const [aiEnabled,      setAiEnabled]      = useState(true);
  const [highAlertMode,  setHighAlertMode]  = useState(false);
  const [soundEnabled,   setSoundEnabled]   = useState(true);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [locationFilter, setLocationFilter] = useState('all');
  const [toastQueue,     setToastQueue]     = useState<LiveAlert[]>([]);
  const [suggestionIdx,  setSuggestionIdx]  = useState(0);
  const [apiCamsLoaded,  setApiCamsLoaded]  = useState(false);
  const audioCtxRef   = useRef<AudioContext | null>(null);
  const lastAlertTime = useRef<number>(0);
  const [clock, setClock] = useState(new Date().toLocaleTimeString());

  // ── Init AudioContext on interaction ──────────────────────────────────────
  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Fetch real cameras or use connected ones ─────────────────────────────
  useEffect(() => {
    if (connectedCameras && connectedCameras.length > 0) {
      setCameras(connectedCameras.map(c => ({
        cameraId: c.id,
        name: c.name,
        location: 'Tactical Deploy',
        zone: 'Zone A',
        status: 'active',
        threatLevel: 'low',
        type: c.type
      })));
      setApiCamsLoaded(true);
    } else {
      armyAPI.getCameras()
        .then(r => {
          const data = r.data?.data?.cameras || r.data?.cameras;
          if (Array.isArray(data) && data.length > 0) {
            setCameras(data.map((c: any) => ({
              cameraId: c._id,
              name: c.name,
              location: c.location,
              zone: c.zone || 'Zone A',
              status: c.isActive ? 'active' : 'offline',
              threatLevel: c.threatLevel || 'low',
              type: c.type,
              url: c.streamUrl
            })));
          }
        })
        .catch(() => {})
        .finally(() => setApiCamsLoaded(true));
    }
  }, [connectedCameras]);

  // When demo mode toggles, swap between demo cameras and real cameras
  useEffect(() => {
    if (demoMode) {
      // Use API cameras if available, otherwise DEMO_CAMERAS
      armyAPI.getCameras()
        .then(r => {
          const data = r.data?.data?.cameras || r.data?.cameras;
          if (Array.isArray(data) && data.length > 0) {
            setCameras(data.map((c: any) => ({
              cameraId: c._id,
              name: c.name,
              location: c.location,
              zone: c.zone || 'Zone A',
              status: c.isActive ? 'active' : 'offline',
              threatLevel: c.threatLevel || 'low',
              type: c.type,
              url: c.streamUrl
            })));
          } else {
            setCameras(demoMode ? DEMO_CAMERAS : []);
          }
        })
        .catch(() => setCameras(demoMode ? DEMO_CAMERAS : []));
      // Clear simulation state
      setCameraStates({});
      setAlerts([]);
      setToastQueue([]);
    }
  }, [demoMode]);

  // Poll real alerts when demo mode is OFF
  useEffect(() => {
    if (demoMode) return; // Simulation handles alerts when demo is on

    const fetchRealAlerts = async () => {
      try {
        const res = await alertAPI.getAlerts({ status: 'active' });
        const backendAlerts = (res.data.alerts || []).map((a: any) => {
          const isObj = typeof a.cameraId === 'object' && a.cameraId !== null;
          return {
            id: a._id,
            cameraId: isObj ? String(a.cameraId._id || 'UNKNOWN') : String(a.cameraId || 'UNKNOWN'),
            cameraName: isObj ? String(a.cameraId.name || 'Unknown Camera') : String(a.cameraName || 'Unknown Camera'),
            type: a.type || 'SYSTEM_ALERT',
            message: a.message || 'Alert detected',
            severity: a.severity || 'warning',
            time: new Date(a.timestamp || new Date()),
          };
        });
        setAlerts(backendAlerts);
      } catch (err) {
        // Suppress on offline
      }
    };

    fetchRealAlerts();
    const interval = setInterval(fetchRealAlerts, 10000);
    return () => clearInterval(interval);
  }, [demoMode]);

  // ── Rotate decision suggestions ───────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setSuggestionIdx(p => (p + 1) % DECISION_SUGGESTIONS.length), 5000);
    return () => clearInterval(t);
  }, []);

  // ── AI Detection simulation (Demo Mode only) ──────────────────────────────
  useEffect(() => {
    // Only run if demo mode is ON, AI enabled, and cameras exist
    if (!demoMode || !aiEnabled || cameras.length === 0) return;

    const minInterval = highAlertMode ? 4000 : 7000;
    const maxInterval = highAlertMode ? 7000 : 12000;

    let timer: NodeJS.Timeout;
    const schedule = () => {
      const delay = minInterval + Math.random() * (maxInterval - minInterval);
      timer = setTimeout(() => {
        const now = Date.now();
        // Throttle: enforce minimum gap
        if (now - lastAlertTime.current < minInterval) { schedule(); return; }
        lastAlertTime.current = now;

        const activeCams = cameras.filter(c => c.status === 'active');
        if (!activeCams.length) { schedule(); return; }

        const cam   = activeCams[Math.floor(Math.random() * activeCams.length)];
        const event = DETECTION_EVENTS[Math.floor(Math.random() * DETECTION_EVENTS.length)];
        const boxId = `box-${Date.now()}`;

        const box: BoundingBox = {
          id: boxId,
          x: 10 + Math.random() * 55,
          y: 10 + Math.random() * 55,
          w: 18 + Math.random() * 22,
          h: 18 + Math.random() * 22,
          label: event.label,
          severity: event.severity,
        };

        setCameraStates(prev => ({
          ...prev,
          [cam.cameraId]: { boxes: [...(prev[cam.cameraId]?.boxes || []), box], pulse: true },
        }));

        // Remove box after 3 s
        setTimeout(() => {
          setCameraStates(prev => {
            const existing = prev[cam.cameraId];
            if (!existing) return prev;
            return {
              ...prev,
              [cam.cameraId]: { ...existing, boxes: existing.boxes.filter(b => b.id !== boxId), pulse: false },
            };
          });
        }, 3000);

        // New alert
        const newAlert: LiveAlert = {
          id:         `alrt-${Date.now()}`,
          cameraId:   cam.cameraId,
          cameraName: cam.name,
          type:       event.label,
          message:    `${event.label} — ${cam.name} (${cam.zone})`,
          severity:   event.severity,
          time:       new Date(),
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 50));
        setToastQueue(prev => [newAlert, ...prev].slice(0, 3));
        setTimeout(() => setToastQueue(prev => prev.filter(t => t.id !== newAlert.id)), 4000);
        if (soundEnabled) playBeep(audioCtxRef.current, event.severity);

        schedule(); // schedule next
      }, delay);
    };

    schedule();
    return () => clearTimeout(timer);
  }, [demoMode, aiEnabled, highAlertMode, cameras, soundEnabled]);

  // ── Derived values ────────────────────────────────────────────────────────
  const activeCamCount  = cameras.filter(c => c.status === 'active').length;
  const totalAlerts     = alerts.length;
  const criticalAlerts  = alerts.filter(a => a.severity === 'critical').length;
  const threatLevel     = criticalAlerts > 2 ? 'CRITICAL' : criticalAlerts > 0 ? 'HIGH' : totalAlerts > 0 ? 'ELEVATED' : 'NOMINAL';

  const visibleCameras  = cameras.filter(c => locationFilter === 'all' || c.zone === locationFilter);
  const gridCols        = gridLayout === '1x1' ? 1 : gridLayout === '2x2' ? 2 : 3;
  const displayedCameras = gridLayout === '1x1'
    ? (selectedCamera ? visibleCameras.filter(c => c.cameraId === selectedCamera) : [visibleCameras[0]]).filter(Boolean)
    : gridLayout === '2x2' ? visibleCameras.slice(0, 4) : visibleCameras.slice(0, 9);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: highAlertMode
          ? 'linear-gradient(135deg,#1a0000 0%,#0D0505 50%,#1a0000 100%)'
          : 'linear-gradient(135deg,#050B14 0%,#0A1628 50%,#050B14 100%)',
        fontFamily: 'var(--font-mono)',
        transition: 'background 0.5s ease',
      }}
      onClick={initAudio}
    >
      <style>{`
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes pulse-red { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.7)} 50%{box-shadow:0 0 0 8px rgba(239,68,68,0)} }
        .cam-pulse { animation: pulse-red 1s ease-in-out 3; }
        .blink-badge { animation: blink .8s step-end infinite; }
        .scanline { position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(0,255,100,.3),transparent);animation:scanline 3s linear infinite;pointer-events:none; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#0D1821} ::-webkit-scrollbar-thumb{background:#1e3a5f;border-radius:2px}
      `}</style>

      {/* ── Toast notifications ── */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toastQueue.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity:0, x:50, scale:.9 }}
              animate={{ opacity:1, x:0,  scale:1 }}
              exit={{ opacity:0, x:50, scale:.9 }}
              className="rounded-lg border px-4 py-3 text-xs font-bold tracking-wider shadow-2xl backdrop-blur-md pointer-events-auto"
              style={{
                background:   toast.severity === 'critical' ? 'rgba(239,68,68,.9)' : 'rgba(245,158,11,.9)',
                borderColor:  toast.severity === 'critical' ? '#ef4444' : '#f59e0b',
                color: '#fff', maxWidth: 280,
              }}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{toast.message}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ── Header bar ── */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b shrink-0"
        style={{ borderColor: highAlertMode ? 'rgba(239,68,68,.4)' : 'rgba(0,255,100,.15)', background: 'rgba(5,11,20,.97)' }}>

        <Button variant="ghost" onClick={onBack} className="p-2 text-green-400 hover:bg-green-500/10 hover:text-green-300">
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg" style={{ background:'rgba(0,255,100,.1)', border:'1px solid rgba(0,255,100,.3)' }}>
            <Shield className="h-4 w-4 text-green-400" />
          </div>
          <div>
            <div className="font-military text-green-400 font-bold text-sm tracking-widest">ARMY COMMAND CENTER</div>
            <div className="text-green-700 text-[9px] tracking-wider">TACTICAL SURVEILLANCE SYSTEM v2.4</div>
          </div>
        </div>

        {/* Status pills */}
        <div className="flex items-center gap-2 ml-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest"
            style={{ background:'rgba(0,255,100,.1)', border:'1px solid rgba(0,255,100,.3)', color:'#00ff64' }}>
            <span className={`h-1.5 w-1.5 rounded-full inline-block ${activeCamCount > 0 ? 'bg-green-400 animate-pulse' : 'bg-gray-600'}`} />
            {activeCamCount} CAMS ONLINE
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest ${criticalAlerts > 0 ? 'blink-badge' : ''}`}
            style={{
              background:  criticalAlerts > 0 ? 'rgba(239,68,68,.2)' : 'rgba(245,158,11,.1)',
              border: `1px solid ${criticalAlerts > 0 ? 'rgba(239,68,68,.5)' : 'rgba(245,158,11,.3)'}`,
              color:  criticalAlerts > 0 ? '#ef4444' : '#f59e0b',
              cursor: 'pointer'
            }}
            onClick={() => {
              if (totalAlerts > 0) document.getElementById('alert-panel')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <AlertTriangle className="h-3 w-3" />
            {totalAlerts} ALERTS
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest"
            style={{
              background: threatLevel === 'CRITICAL' ? 'rgba(239,68,68,.2)' : threatLevel === 'HIGH' ? 'rgba(249,115,22,.15)' : 'rgba(245,158,11,.1)',
              border: '1px solid rgba(245,158,11,.4)',
              color:  threatLevel === 'CRITICAL' ? '#ef4444' : '#f59e0b',
            }}>
            THREAT: {threatLevel}
          </div>
        </div>

        <div className="flex-1 flex justify-center">
          <div className="px-4 py-1 rounded-lg text-xs font-military font-bold text-green-400 tracking-widest bg-green-900/10 border border-green-500/20">
            {clock}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">

          {/* Sound */}
          <Button variant="ghost" size="sm"
            className={`text-xs ${soundEnabled ? 'text-green-400' : 'text-gray-500'}`}
            onClick={() => setSoundEnabled(p => !p)}>
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>

          {/* DEMO MODE toggle */}
          <button
            onClick={() => setDemoMode(p => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all"
            style={{
              background:   demoMode ? 'rgba(147,51,234,.2)' : 'rgba(100,100,100,.1)',
              border: `1px solid ${demoMode ? 'rgba(147,51,234,.5)' : 'rgba(100,100,100,.3)'}`,
              color:  demoMode ? '#a855f7' : '#666',
            }}
          >
            {demoMode ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
            DEMO MODE
          </button>

          {/* AI Engine */}
          <button
            onClick={() => setAiEnabled(p => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all"
            style={{
              background:   aiEnabled ? 'rgba(0,255,100,.15)' : 'rgba(100,100,100,.1)',
              border: `1px solid ${aiEnabled ? 'rgba(0,255,100,.4)' : 'rgba(100,100,100,.3)'}`,
              color:  aiEnabled ? '#00ff64' : '#666',
            }}
          >
            <Cpu className="h-3 w-3" />
            AI {aiEnabled ? 'ON' : 'OFF'}
          </button>

          {/* High Alert */}
          <button
            onClick={() => setHighAlertMode(p => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all"
            style={{
              background:   highAlertMode ? 'rgba(239,68,68,.25)' : 'rgba(100,100,100,.1)',
              border: `1px solid ${highAlertMode ? 'rgba(239,68,68,.6)' : 'rgba(100,100,100,.3)'}`,
              color:  highAlertMode ? '#ef4444' : '#666',
            }}
          >
            <Zap className="h-3 w-3" />
            HIGH ALERT
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: main panel */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Tab bar */}
          <div className="flex items-center gap-1 px-4 py-2 border-b shrink-0"
            style={{ borderColor:'rgba(0,255,100,.1)', background:'rgba(5,11,20,.8)' }}>
            {(['cameras','map','drone','sensors','watchlist'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-md text-[10px] font-bold tracking-widest transition-all uppercase"
                style={{
                  background: activeTab === tab ? 'rgba(0,255,100,.15)' : 'transparent',
                  border: `1px solid ${activeTab === tab ? 'rgba(0,255,100,.4)' : 'transparent'}`,
                  color:  activeTab === tab ? '#00ff64' : '#4a6a5a',
                }}
              >
                {tab === 'cameras' && <Camera className="h-3 w-3" />}
                {tab === 'map'     && <Map className="h-3 w-3" />}
                {tab === 'drone'   && <Radio className="h-3 w-3" />}
                {tab === 'sensors' && <Activity className="h-3 w-3" />}
                {tab === 'watchlist' && <Target className="h-3 w-3" />}
                {tab}
              </button>
            ))}

            <div className="flex-1" />

            {activeTab === 'cameras' && (
              <>
                {(['1x1','2x2','3x3'] as const).map(lay => (
                  <button key={lay} onClick={() => setGridLayout(lay)}
                    className="px-2.5 py-1 rounded text-[10px] font-bold tracking-wider transition-all"
                    style={{
                      background: gridLayout === lay ? 'rgba(0,200,255,.15)' : 'transparent',
                      border: `1px solid ${gridLayout === lay ? 'rgba(0,200,255,.4)' : 'rgba(255,255,255,.08)'}`,
                      color:  gridLayout === lay ? '#00c8ff' : '#4a6a7a',
                    }}>
                    {lay}
                  </button>
                ))}
                <div className="relative ml-2">
                  <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)}
                    className="appearance-none pl-3 pr-7 py-1 rounded text-[10px] font-bold tracking-wider cursor-pointer"
                    style={{ background:'rgba(13,24,33,.9)', border:'1px solid rgba(0,255,100,.2)', color:'#00ff64', outline:'none' }}>
                    <option value="all">ALL ZONES</option>
                    <option value="Zone A">ZONE A</option>
                    <option value="Zone B">ZONE B</option>
                    <option value="Zone C">ZONE C</option>
                    <option value="Zone D">ZONE D</option>
                  </select>
                  <ChevronDown className="h-3 w-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-green-600" />
                </div>
              </>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-3">
            <AnimatePresence mode="wait">

              {/* ──────────── CAMERAS tab ──────────── */}
              {activeTab === 'cameras' && (
                <motion.div key="cameras" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="h-full">

                  {/* Empty state */}
                  {cameras.length === 0 && apiCamsLoaded && (
                    <motion.div
                      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                      className="flex flex-col items-center justify-center h-full gap-6 text-center"
                    >
                      <div className="p-8 rounded-2xl" style={{ background:'rgba(13,24,33,.8)', border:'1px solid rgba(0,255,100,.1)' }}>
                        <CameraOff className="h-16 w-16 text-green-800 mx-auto mb-4" />
                        <div className="font-military text-lg font-bold text-green-600 tracking-widest mb-2">NO CAMERA CONNECTED</div>
                        <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
                          No cameras are registered in the system. Enable <span className="text-purple-400 font-bold">Demo Mode</span> to simulate a camera grid, or connect real cameras via the Admin panel.
                        </p>
                        <button
                          onClick={() => setDemoMode(true)}
                          className="mt-5 flex items-center gap-2 mx-auto px-5 py-2.5 rounded-lg text-sm font-bold tracking-wider transition-all"
                          style={{ background:'rgba(147,51,234,.2)', border:'1px solid rgba(147,51,234,.5)', color:'#a855f7' }}
                        >
                          <ToggleRight className="h-4 w-4" /> Enable Demo Mode
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Camera grid */}
                  {cameras.length > 0 && (
                    <div style={{ display:'grid', gridTemplateColumns:`repeat(${gridCols},1fr)`, gap:'8px' }}>
                      {displayedCameras.map(cam => (
                        <CameraCard
                          key={cam.cameraId}
                          cam={cam}
                          state={cameraStates[cam.cameraId]}
                          isSelected={selectedCamera === cam.cameraId}
                          highAlertMode={highAlertMode}
                          demoMode={demoMode}
                          onClick={() => setSelectedCamera(p => p === cam.cameraId ? null : cam.cameraId)}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ──────────── MAP tab ──────────── */}
              {activeTab === 'map' && (
                <motion.div key="map" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="flex items-center justify-center h-full">
                  {cameras.length === 0 ? (
                    <NoCameraPlaceholder label="No cameras to plot on map" onDemo={() => setDemoMode(true)} />
                  ) : (
                    <TacticalMap cameras={cameras} cameraStates={cameraStates} selectedCamera={selectedCamera} onSelectCamera={setSelectedCamera} />
                  )}
                </motion.div>
              )}

              {/* ──────────── DRONE tab ──────────── */}
              {activeTab === 'drone' && (
                <motion.div key="drone" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                  <DroneFeed demoMode={demoMode} />
                </motion.div>
              )}

              {/* ──────────── SENSORS tab ──────────── */}
              {activeTab === 'sensors' && (
                <motion.div key="sensors" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                  <SensorGrid demoMode={demoMode} />
                </motion.div>
              )}

              {/* ──────────── WATCHLIST tab ──────────── */}
              {activeTab === 'watchlist' && (
                <motion.div key="watchlist" initial={{ opacity:0, scale:0.98 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {targetImages.map((file, idx) => (
                    <Card key={idx} className="bg-slate-900/50 border-red-900/30 overflow-hidden group">
                      <div className="aspect-square relative">
                        <img src={URL.createObjectURL(file)} alt="Suspect" className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-red-950/80 via-transparent to-transparent opacity-60" />
                        <div className="absolute bottom-2 left-2 flex flex-col">
                          <span className="text-[10px] font-bold text-red-100 tracking-tighter">SUSPECT_VEC_{idx+1}</span>
                          <span className="text-[8px] text-red-400 font-mono tracking-widest uppercase">Target Loaded</span>
                        </div>
                        <div className="absolute top-2 right-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
                        </div>
                      </div>
                    </Card>
                  ))}
                  {targetImages.length === 0 && (
                    <div className="col-span-full h-64 flex flex-col items-center justify-center text-gray-700 bg-black/20 rounded-2xl border border-dashed border-gray-800">
                      <Target className="h-12 w-12 mb-3 opacity-20" />
                      <p className="text-xs font-bold tracking-widest uppercase opacity-30 text-center">No Suspect Profiles Loaded<br/><span className="text-[10px] lowercase font-normal">Please upload a target dataset.</span></p>
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Bottom intelligence bar */}
          <div className="shrink-0 border-t px-4 py-2 flex items-center gap-6 text-[10px] font-bold tracking-wider"
            style={{ borderColor:'rgba(0,255,100,.1)', background:'rgba(5,11,20,.97)', color:'#4a7a5e' }}>
            <div className="flex items-center gap-2">
              <Eye className="h-3 w-3 text-green-500" />
              <span className="text-green-400">SUSPECTS:</span>
              <span className="text-white">{Math.max(0, Math.floor(totalAlerts * 0.4))}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3 w-3 text-amber-500" />
              <span className="text-amber-400">ALERTS:</span>
              <span className="text-white">{totalAlerts}</span>
            </div>
            <div className="flex items-center gap-2">
              <Crosshair className="h-3 w-3 text-red-500" />
              <span className="text-red-400">THREAT:</span>
              <span className={criticalAlerts > 2 ? 'text-red-400' : criticalAlerts > 0 ? 'text-orange-400' : 'text-amber-400'}>{threatLevel}</span>
            </div>
            <div className="flex-1" />
            {demoMode && (
              <span className="px-2 py-0.5 rounded text-purple-400 text-[9px] font-bold" style={{ background:'rgba(147,51,234,.15)', border:'1px solid rgba(147,51,234,.3)' }}>
                DEMO MODE ACTIVE
              </span>
            )}
            <div className="flex items-center gap-2">
              <Target className="h-3 w-3 text-cyan-400" />
              <span className="text-cyan-400">AI REC:</span>
              <motion.span key={suggestionIdx} initial={{ opacity:0, y:5 }} animate={{ opacity:1, y:0 }} className="text-white">
                {DECISION_SUGGESTIONS[suggestionIdx]}
              </motion.span>
            </div>
          </div>
        </div>

        {/* Right: alert panel */}
        <div id="alert-panel" className="w-64 flex flex-col border-l shrink-0 overflow-hidden"
          style={{ borderColor:'rgba(0,255,100,.1)', background:'rgba(5,11,20,.97)' }}>

          <div className="flex items-center justify-between px-4 py-2 border-b shrink-0"
            style={{ borderColor:'rgba(0,255,100,.1)' }}>
            <span className="text-[10px] font-bold text-green-400 tracking-widest">LIVE ALERT FEED</span>
            <Badge className="text-[9px] font-bold" style={{ background:'rgba(239,68,68,.2)', color:'#ef4444', border:'1px solid rgba(239,68,68,.4)' }}>
              {criticalAlerts} CRITICAL
            </Badge>
          </div>

          <div className="flex-1 overflow-y-auto">
            <AnimatePresence>
              {alerts.length === 0 && (
                <div className="flex flex-col items-center justify-center h-32 text-green-800 text-[10px] tracking-wider text-center px-3">
                  <Shield className="h-6 w-6 mb-2" />
                  {demoMode ? 'MONITORING…' : 'ENABLE DEMO MODE TO SIMULATE ALERTS'}
                </div>
              )}
              {alerts.map(alert => (
                <motion.div key={alert.id} initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
                  className="px-3 py-2.5 border-b flex items-start gap-2"
                  style={{ borderColor:'rgba(0,255,100,.06)', background: alert.severity === 'critical' ? 'rgba(239,68,68,.08)' : 'rgba(245,158,11,.05)' }}>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: alert.severity === 'critical' ? '#ef4444' : '#f59e0b' }} />
                  <div className="flex flex-col min-w-0">
                    <div className="text-[10px] font-bold tracking-wider truncate" style={{ color: alert.severity === 'critical' ? '#ef4444' : '#f59e0b' }}>
                      {alert.type.replace(/_/g, ' ')}
                    </div>
                    <div className="text-[9px] text-gray-400 mt-0.5">
                      {alert.cameraName} <span className="text-gray-600 mx-1">|</span> {alert.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Decision support panel */}
          <div className="border-t px-4 py-3 shrink-0" style={{ borderColor:'rgba(0,255,100,.1)' }}>
            <div className="text-[10px] font-bold text-green-400 tracking-widest mb-2">DECISION SUPPORT</div>
            {[
              { priority:'CRITICAL', text:'Deploy response to Gate Alpha',  color:'#ef4444' },
              { priority:'HIGH',     text:'Lock down East Flank access',    color:'#f97316' },
              { priority:'MEDIUM',   text:'Request backup — Zone B',        color:'#f59e0b' },
            ].map((d, i) => (
              <div key={i} className="flex items-start gap-2 py-1.5 border-b text-[10px]"
                style={{ borderColor:'rgba(0,255,100,.06)' }}>
                <span className="font-bold shrink-0 mt-0.5" style={{ color:d.color }}>{d.priority}</span>
                <span className="text-gray-500">{d.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Small helper: No-camera placeholder ──────────────────────────────────────
function NoCameraPlaceholder({ label, onDemo }: { label: string; onDemo: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center p-8 rounded-2xl"
      style={{ background:'rgba(13,24,33,.8)', border:'1px solid rgba(0,255,100,.1)' }}>
      <CameraOff className="h-12 w-12 text-green-800" />
      <div className="text-green-700 text-sm font-bold tracking-wider">{label}</div>
      <button onClick={onDemo} className="px-4 py-2 rounded-lg text-xs font-bold tracking-wider"
        style={{ background:'rgba(147,51,234,.2)', border:'1px solid rgba(147,51,234,.5)', color:'#a855f7' }}>
        Enable Demo Mode
      </button>
    </div>
  );
}

// ── Camera Card ───────────────────────────────────────────────────────────────
function CameraCard({
  cam, state, isSelected, highAlertMode, demoMode, onClick
}: {
  cam: CameraData; state?: CameraState; isSelected: boolean;
  highAlertMode: boolean; demoMode: boolean; onClick: () => void;
}) {
  const hasCritical   = state?.boxes.some(b => b.severity === 'critical');
  const hasBoxes      = (state?.boxes?.length ?? 0) > 0;
  const isHighlighted = hasCritical || state?.pulse;

  return (
    <motion.div layout onClick={onClick}
      className={`relative rounded-lg overflow-hidden cursor-pointer flex flex-col aspect-video ${state?.pulse ? 'cam-pulse' : ''}`}
      style={{
        background: cam.status === 'offline' ? '#0a0a0a' : '#0D1218',
        border: `1.5px solid ${isSelected ? '#00c8ff' : isHighlighted ? THREAT_COLOR[hasCritical ? 'critical' : cam.threatLevel] : 'rgba(0,255,100,.15)'}`,
        transition: 'border-color .3s',
      }}
      whileHover={{ scale: 1.01 }}
    >
      {/* Feed area */}
      <div className="relative flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {cam.status === 'active' && (
          <>
            <LiveFeed 
              url={cam.url} 
              type={cam.type} 
              className="absolute inset-0" 
            />
            {(!cam.url && !demoMode) && <div className="scanline" />}
            
            <div className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                background: `repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,100,.02) 2px,rgba(0,255,100,.02) 4px),${hasBoxes ? THREAT_BG[hasCritical ? 'critical' : cam.threatLevel] : '#0D1218'}`,
              }} />
          </>
        )}

        {cam.status === 'offline' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#111]">
            <WifiOff className="h-6 w-6 text-gray-600" />
            <span className="text-[9px] text-gray-600 font-bold tracking-wider">SIGNAL LOST</span>
          </div>
        )}

        {cam.status === 'active' && !cam.url && (
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage:'linear-gradient(rgba(0,255,100,.3) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,100,.3) 1px,transparent 1px)', backgroundSize:'20% 20%' }} />
        )}

        {/* Corner brackets */}
        {cam.status === 'active' && (
          <>
            <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: THREAT_COLOR[cam.threatLevel] }} />
            <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2" style={{ borderColor: THREAT_COLOR[cam.threatLevel] }} />
            <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2" style={{ borderColor: THREAT_COLOR[cam.threatLevel] }} />
            <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: THREAT_COLOR[cam.threatLevel] }} />
          </>
        )}

        {cam.status === 'active' && (
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse inline-block" />
            <span className="text-[8px] text-red-400 font-bold">{demoMode ? 'DEMO' : 'LIVE'}</span>
          </div>
        )}

        {/* Bounding boxes (demo only) */}
        {cam.status === 'active' && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <AnimatePresence>
              {state?.boxes.map(box => (
                <motion.g key={box.id} initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:.3 }}>
                  <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none"
                    stroke={box.severity === 'critical' ? '#ef4444' : '#f59e0b'}
                    strokeWidth="1.5" strokeDasharray="3 2" />
                  <rect x={box.x} y={box.y-8} width={Math.max(box.label.length*1.8,20)} height="8"
                    fill={box.severity === 'critical' ? 'rgba(239,68,68,.85)' : 'rgba(245,158,11,.85)'} />
                  <text x={box.x+1} y={box.y-1} fontSize="4" fontFamily="monospace" fill="white" fontWeight="bold">{box.label}</text>
                </motion.g>
              ))}
            </AnimatePresence>
          </svg>
        )}
      </div>

      {/* Footer */}
      <div className="px-2 py-1.5 flex items-center justify-between"
        style={{ background:'rgba(5,11,20,.9)', borderTop:'1px solid rgba(0,255,100,.08)' }}>
        <div>
          <div className="text-[9px] font-bold text-green-400 tracking-widest">{cam.cameraId}</div>
          <div className="text-[9px] text-gray-600">{cam.name}</div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
            style={{
              background: cam.status === 'active' ? 'rgba(34,197,94,.15)' : 'rgba(100,100,100,.1)',
              color:  cam.status === 'active' ? '#22c55e' : '#666',
              border: `1px solid ${cam.status === 'active' ? 'rgba(34,197,94,.3)' : 'rgba(100,100,100,.2)'}`,
            }}>
            {cam.status === 'active' ? 'LIVE' : 'OFFLINE'}
          </span>
          <span className="h-2 w-2 rounded-full" style={{ background: THREAT_COLOR[cam.threatLevel] }} />
        </div>
      </div>
    </motion.div>
  );
}

// ── Tactical Map ─────────────────────────────────────────────────────────────
function TacticalMap({
  cameras, cameraStates, selectedCamera, onSelectCamera
}: {
  cameras: CameraData[]; cameraStates: Record<string,CameraState>;
  selectedCamera: string|null; onSelectCamera:(id:string)=>void;
}) {
  return (
    <div className="w-full max-w-2xl" style={{ background:'#050B14', border:'1px solid rgba(0,255,100,.2)', borderRadius:12, padding:16 }}>
      <div className="text-[10px] font-bold text-green-400 tracking-widest mb-3 flex items-center gap-2">
        <Radar className="h-3 w-3" /> TACTICAL AREA MAP — GRID OVERLAY
      </div>
      <svg viewBox="0 0 400 300" width="100%" style={{ display:'block' }}>
        <rect width="400" height="300" fill="#050F18" />
        {[50,100,150,200,250,300,350].map(x=><line key={`v${x}`} x1={x} y1={0} x2={x} y2={300} stroke="rgba(0,255,100,.06)" strokeWidth="1"/>)}
        {[50,100,150,200,250].map(y=><line key={`h${y}`} x1={0} y1={y} x2={400} y2={y} stroke="rgba(0,255,100,.06)" strokeWidth="1"/>)}
        {[{label:'ZONE A',x:10,y:20},{label:'ZONE B',x:310,y:20},{label:'ZONE C',x:160,y:145},{label:'ZONE D',x:160,y:260}].map(z=>(
          <text key={z.label} x={z.x} y={z.y} fontSize="8" fill="rgba(0,255,100,.25)" fontFamily="monospace" fontWeight="bold">{z.label}</text>
        ))}
        {cameras.filter(c=>c.threatLevel==='high'||c.threatLevel==='critical').map(cam=>{
          const pos=MAP_POSITIONS[cam.cameraId]; if(!pos)return null;
          return <circle key={`dz-${cam.cameraId}`} cx={pos.x} cy={pos.y} r={30} fill={THREAT_BG[cam.threatLevel]} stroke={THREAT_COLOR[cam.threatLevel]} strokeWidth="1" strokeDasharray="4 3" opacity=".6"/>;
        })}
        <rect x={20} y={15} width={360} height={270} fill="none" stroke="rgba(0,255,100,.15)" strokeWidth="1.5" strokeDasharray="8 4" rx="4"/>
        {cameras.map(cam=>{
          const pos=MAP_POSITIONS[cam.cameraId]; if(!pos)return null;
          const sel  = selectedCamera===cam.cameraId;
          const active=(cameraStates[cam.cameraId]?.boxes?.length??0)>0;
          const col  = cam.status==='offline'?'#444':THREAT_COLOR[cam.threatLevel];
          return (
            <g key={cam.cameraId} style={{cursor:'pointer'}} onClick={()=>onSelectCamera(cam.cameraId)}>
              {sel&&<circle cx={pos.x} cy={pos.y} r={14} fill="none" stroke="#00c8ff" strokeWidth="1.5" opacity=".7"><animate attributeName="r" from="10" to="20" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" dur="1.2s" repeatCount="indefinite"/></circle>}
              {active&&<circle cx={pos.x} cy={pos.y} r={12} fill="none" stroke={col} strokeWidth="1" opacity=".5"><animate attributeName="r" from="8" to="18" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" from=".6" to="0" dur="1s" repeatCount="indefinite"/></circle>}
              <polygon points={`${pos.x},${pos.y-8} ${pos.x-5},${pos.y+4} ${pos.x+5},${pos.y+4}`} fill={col} opacity={cam.status==='offline'?.3:.9}/>
              <text x={pos.x} y={pos.y+14} fontSize="6" textAnchor="middle" fill={col} fontFamily="monospace" fontWeight="bold">{cam.cameraId}</text>
              <text x={pos.x} y={pos.y+21} fontSize="5" textAnchor="middle" fill="rgba(0,255,100,.4)" fontFamily="monospace">{cam.name}</text>
            </g>
          );
        })}
        {[{label:'LOW',col:'#22c55e'},{label:'MEDIUM',col:'#f59e0b'},{label:'HIGH',col:'#f97316'},{label:'CRITICAL',col:'#ef4444'}].map((l,i)=>(
          <g key={l.label}><circle cx={25+i*55} cy={287} r={3} fill={l.col}/><text x={31+i*55} y={291} fontSize="6" fill="rgba(255,255,255,.4)" fontFamily="monospace">{l.label}</text></g>
        ))}
      </svg>
    </div>
  );
}

// ── Drone Feed ────────────────────────────────────────────────────────────────
function DroneFeed({ demoMode }: { demoMode: boolean }) {
  const [alt, setAlt] = useState(142);
  const [spd, setSpd] = useState(34);
  const [hdg, setHdg] = useState(217);
  const [bat, setBat] = useState(78);

  useEffect(() => {
    if (!demoMode) return;
    const t = setInterval(() => {
      setAlt(p=>Math.max(100,Math.min(200,p+(Math.random()>.5?1:-1))));
      setSpd(p=>Math.max(20,Math.min(60,p+(Math.random()>.5?2:-2))));
      setHdg(p=>(p+Math.floor(Math.random()*3)-1+360)%360);
      setBat(p=>Math.max(20,p-.05));
    }, 1500);
    return () => clearInterval(t);
  }, [demoMode]);

  if (!demoMode) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <Radio className="h-12 w-12 text-green-800" />
        <div className="text-green-700 text-sm font-bold tracking-wider">DRONE FEED OFFLINE</div>
        <p className="text-gray-600 text-xs">Enable Demo Mode to simulate drone telemetry</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 p-2">
      <div className="col-span-2 aspect-video rounded-xl overflow-hidden relative"
        style={{ background:'#0a1a0a', border:'1px solid rgba(0,255,100,.2)' }}>
        <div className="scanline" />
        <div className="absolute inset-0"
          style={{ background:'radial-gradient(ellipse at 40% 60%,rgba(0,100,50,.3) 0%,transparent 70%),repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,255,100,.02) 3px,rgba(0,255,100,.02) 6px)' }} />
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="50" y1="35" x2="50" y2="65" stroke="rgba(0,255,100,.4)" strokeWidth=".5" strokeDasharray="2 2"/>
          <line x1="35" y1="50" x2="65" y2="50" stroke="rgba(0,255,100,.4)" strokeWidth=".5" strokeDasharray="2 2"/>
          <circle cx="50" cy="50" r="8" fill="none" stroke="rgba(0,255,100,.5)" strokeWidth=".8"/>
          <rect x="15" y="10" width="30" height="5" fill="rgba(0,0,0,.6)"/>
          <text x="17" y="14" fontSize="4" fill="#00ff64" fontFamily="monospace">DRONE-01 ACTIVE</text>
        </svg>
        <div className="absolute top-3 right-3 text-[9px] text-green-400 font-bold">LIVE DRONE FEED</div>
        <div className="absolute bottom-3 left-3 flex gap-4">
          {[{l:'ALT',v:`${alt}m`},{l:'SPD',v:`${spd}km/h`},{l:'HDG',v:`${hdg}°`}].map(d=>(
            <div key={d.l}><div className="text-[8px] text-green-600">{d.l}</div><div className="text-[10px] font-bold text-green-300">{d.v}</div></div>
          ))}
        </div>
      </div>
      {[{label:'BATTERY',value:`${bat.toFixed(0)}%`,color:bat>50?'#22c55e':'#ef4444'},{label:'SIGNAL',value:'98%',color:'#22c55e'},{label:'COVERAGE',value:'2.4 km²',color:'#00c8ff'},{label:'TARGETS',value:'3 TRACKED',color:'#f59e0b'}].map(t=>(
        <div key={t.label} className="rounded-lg p-3 text-center" style={{ background:'#0D1821', border:'1px solid rgba(0,255,100,.1)' }}>
          <div className="text-[9px] text-gray-500 tracking-wider">{t.label}</div>
          <div className="text-lg font-bold mt-1" style={{ color:t.color }}>{t.value}</div>
        </div>
      ))}
    </div>
  );
}

// ── Sensor Grid ───────────────────────────────────────────────────────────────
function SensorGrid({ demoMode }: { demoMode: boolean }) {
  const INITIAL = [
    { id:'SNS-01', name:'Motion Sensor Alpha', zone:'Zone A', value:72, unit:'PIR', status:'active', triggered:true  },
    { id:'SNS-02', name:'Acoustic Sensor East', zone:'Zone B', value:48, unit:'dB', status:'active', triggered:false },
    { id:'SNS-03', name:'IR Tripwire South', zone:'Zone D', value:99, unit:'IR', status:'active', triggered:true    },
    { id:'SNS-04', name:'Vibration Fence NW', zone:'Zone C', value:34, unit:'Hz', status:'active', triggered:false  },
    { id:'SNS-05', name:'Radar Pod Alpha', zone:'Zone A', value:85, unit:'rpm', status:'active', triggered:true     },
    { id:'SNS-06', name:'Thermal Scope B2', zone:'Zone B', value:61, unit:'°C', status:'active', triggered:false    },
    { id:'SNS-07', name:'Ground Pressure Mat', zone:'Zone D', value:22, unit:'kg', status:'offline', triggered:false },
    { id:'SNS-08', name:'EM Spectrum Scan', zone:'Zone C', value:55, unit:'MHz', status:'active', triggered:false   },
  ];
  const [readings, setReadings] = useState(INITIAL);

  useEffect(() => {
    if (!demoMode) return;
    const t = setInterval(() => {
      setReadings(prev => prev.map(s => ({
        ...s,
        value:     s.status==='active' ? Math.max(10,Math.min(99,s.value+Math.floor(Math.random()*7)-3)) : s.value,
        triggered: s.status==='active' ? Math.random()<.2 : false,
      })));
    }, 2000);
    return () => clearInterval(t);
  }, [demoMode]);

  if (!demoMode) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <Activity className="h-12 w-12 text-green-800" />
        <div className="text-green-700 text-sm font-bold tracking-wider">SENSOR GRID OFFLINE</div>
        <p className="text-gray-600 text-xs">Enable Demo Mode to simulate sensor readings</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-2">
      {readings.map(s => (
        <motion.div key={s.id} className="rounded-lg p-3"
          style={{ background:s.triggered?'rgba(239,68,68,.08)':'#0D1821', border:`1px solid ${s.triggered?'rgba(239,68,68,.4)':'rgba(0,255,100,.12)'}` }}
          animate={{ borderColor: s.triggered ? ['rgba(239,68,68,.4)','rgba(239,68,68,.8)','rgba(239,68,68,.4)'] : 'rgba(0,255,100,.12)' }}
          transition={{ duration:1, repeat: s.triggered ? Infinity : 0 }}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[9px] font-bold text-green-400 tracking-wider">{s.id}</span>
            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${s.triggered?'bg-red-500/20 text-red-400':s.status==='offline'?'bg-gray-700 text-gray-500':'bg-green-500/10 text-green-500'}`}>
              {s.triggered?'TRIGGERED':s.status==='offline'?'OFFLINE':'NOMINAL'}
            </span>
          </div>
          <div className="text-[10px] text-gray-400 mb-2">{s.name}</div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full overflow-hidden" style={{ background:'rgba(255,255,255,.06)' }}>
              <motion.div className="h-full rounded-full" style={{ background:s.triggered?'#ef4444':'#22c55e' }}
                animate={{ width:`${s.value}%` }} transition={{ duration:.5 }} />
            </div>
            <span className="text-[9px] font-bold text-white w-12 text-right">{s.value} {s.unit}</span>
          </div>
          <div className="text-[8px] text-gray-600 mt-1">{s.zone}</div>
        </motion.div>
      ))}
    </div>
  );
}


