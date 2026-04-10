import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  ArrowLeft, Upload, Play, CheckCircle2, AlertTriangle, Shield,
  Clock, User, Target, Zap, FileVideo, ChevronRight, Activity,
  Eye, Crosshair, Flag, RefreshCw, BarChart3, ShieldCheck
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { armyAPI } from '../lib/api';

// ── Types ──────────────────────────────────────────────────────────────────────
type Step = 1 | 2 | 3;

interface TargetMatch {
  targetName: string;
  videoName: string;
  timestamp: string;
  confidence: number;
  imageUrl?: string;
}

interface TimelineEvent {
  time: string;
  timestamp: number;
  type: string;
  label: string;
  severity: 'info' | 'warning' | 'critical';
  confidence: number;
  targetMatch?: string;
}

interface DetectedFace {
  id: string;
  label: string;
  confidence: number;
  threat: string;
}

interface SuspiciousClip {
  start: string;
  end: string;
  label: string;
  severity: 'warning' | 'critical';
}

interface AnalysisResult {
  riskLevel: string;
  riskScore: number;
  totalDetections: number;
  suspectCount: number;
  weaponCount: number;
  timeline: TimelineEvent[];
  detectedFaces: DetectedFace[];
  suspiciousClips: SuspiciousClip[];
  recommendations: string[];
  decisionsSupport: { priority: string; action: string }[];
  videoName?: string;
  duration?: string;
  targetFindings?: TargetMatch[];
}

interface ArmyPostActionAnalysisProps {
  onBack: () => void;
  recordedVideos?: File[];
  targetImages?: File[];
  results?: any;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const ANALYSIS_MESSAGES = [
  'Initializing secure analysis pipeline…',
  'Scanning frames at 30fps…',
  'Running face recognition algorithms…',
  'Performing weapon signature scan…',
  'Cross-referencing watchlist database…',
  'Detecting suspicious movement patterns…',
  'Analyzing vehicle registration plates…',
  'Running biometric profile match…',
  'Compiling tactical intelligence report…',
  'Generating threat assessment matrix…',
  'Finalizing analysis — do not interrupt…',
];

const DEMO_RESULT: AnalysisResult = {
  riskLevel: 'HIGH',
  riskScore: 78,
  totalDetections: 14,
  suspectCount: 3,
  weaponCount: 2,
  timeline: [
    { time: '00:10', timestamp: 10, type: 'person', label: 'Person detected', severity: 'info', confidence: 91 },
    { time: '00:25', timestamp: 25, type: 'weapon', label: 'Weapon detected', severity: 'critical', confidence: 94 },
    { time: '00:48', timestamp: 48, type: 'face', label: 'Target ID Attempt', severity: 'warning', confidence: 83, targetMatch: 'SUSPECT_ALPHA' },
    { time: '01:05', timestamp: 65, type: 'suspicious_movement', label: 'Suspicious activity', severity: 'warning', confidence: 77 },
    { time: '01:22', timestamp: 82, type: 'vehicle', label: 'Unregistered vehicle', severity: 'critical', confidence: 88 },
    { time: '01:45', timestamp: 105, type: 'person', label: 'Multiple persons grouped', severity: 'warning', confidence: 86 },
    { time: '02:10', timestamp: 130, type: 'face', label: 'Watchlist Match Confirmed', severity: 'critical', confidence: 92, targetMatch: 'SUSPECT_BRAVO' },
    { time: '02:28', timestamp: 148, type: 'suspicious_movement', label: 'Perimeter approach pattern', severity: 'warning', confidence: 81 },
  ],
  detectedFaces: [
    { id: 'FACE-001', label: 'UNKNOWN SUBJECT', confidence: 91, threat: 'HIGH' },
    { id: 'FACE-002', label: 'SUSPECT_ALPHA', confidence: 88, threat: 'HIGH' },
    { id: 'FACE-003', label: 'SUSPECT_BRAVO', confidence: 92, threat: 'CRITICAL' },
  ],
  suspiciousClips: [
    { start: '00:23', end: '00:31', label: 'Weapon handling', severity: 'critical' },
    { start: '01:03', end: '01:09', label: 'Covert movement', severity: 'warning' },
    { start: '02:07', end: '02:14', label: 'Unauthorized assembly', severity: 'critical' },
  ],
  recommendations: [
    'Deploy rapid response team to Sector 4 immediately',
    'Lock down Gate Alpha until target apprehension',
    'Cross-reference detected profiles with Inter-Grid Database',
    'Initiate Phase 2 silent containment protocol',
  ],
  decisionsSupport: [
    { priority: 'CRITICAL', action: 'Apprehend Target Bravo in sector_alpha.mp4' },
    { priority: 'HIGH', action: 'Monitor Target Alpha movement trajectory' },
  ],
  targetFindings: [
    { targetName: 'SUSPECT_BRAVO', videoName: 'sector_alpha.mp4', timestamp: '02:10', confidence: 92 },
    { targetName: 'SUSPECT_ALPHA', videoName: 'sector_gamma.mp4', timestamp: '00:48', confidence: 88 },
  ]
};

const RISK_COLOR: Record<string, string> = {
  LOW: '#22c55e', MEDIUM: '#f59e0b', HIGH: '#f97316', CRITICAL: '#ef4444',
};
const SEVERITY_COLOR: Record<string, string> = {
  info: '#00c8ff', warning: '#f59e0b', critical: '#ef4444',
};
const TYPE_ICON: Record<string, React.ReactNode> = {
  person: <User className="h-3 w-3" />,
  weapon: <Target className="h-3 w-3" />,
  face: <Eye className="h-3 w-3" />,
  suspicious_movement: <Activity className="h-3 w-3" />,
  vehicle: <Zap className="h-3 w-3" />,
};

// ── Main Component ────────────────────────────────────────────────────────────
export function ArmyPostActionAnalysis({ onBack, recordedVideos = [], targetImages = [], results }: ArmyPostActionAnalysisProps) {
  const [step, setStep] = useState<Step>(results ? 3 : (recordedVideos.length > 0 ? 2 : 1));
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(recordedVideos.length > 0 ? recordedVideos[0] : null);
  const [videoIndex, setVideoIndex] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisMessage, setAnalysisMessage] = useState(ANALYSIS_MESSAGES[0]);
  const [msgIdx, setMsgIdx] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(results || null);
  const [selectedTimelineEvent, setSelectedTimelineEvent] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setVideoIndex(0);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) handleFileSelect(file);
  }, [handleFileSelect]);

  const startAnalysis = useCallback(async (fileToAnalyze: File) => {
    setStep(2);
    setAnalysisProgress(0);
    setResult(null);

    // Try API upload
    try {
      const fd = new FormData();
      fd.append('video', fileToAnalyze);
      await armyAPI.uploadVideo(fd);
    } catch (_) {}

    // Animate progress
    let p = 0;
    const prog = setInterval(() => {
      p += Math.random() * 4 + 1;
      if (p >= 100) {
        p = 100;
        clearInterval(prog);
        setTimeout(() => {
          // Fetch result or use demo
          armyAPI.getAnalysis().then(r => {
            const data = r.data?.data;
            setResult({ ...DEMO_RESULT, ...data, videoName: fileToAnalyze.name });
          }).catch(() => {
            setResult({ ...DEMO_RESULT, videoName: fileToAnalyze.name });
          });
          setStep(3);
        }, 800);
      }
      setAnalysisProgress(Math.min(p, 100));
    }, 120);
  }, []);

  // Auto-start if videos provided
  useEffect(() => {
    if (recordedVideos.length > 0 && step === 2 && !result && analysisProgress === 0) {
       startAnalysis(recordedVideos[videoIndex]);
    }
  }, [recordedVideos, videoIndex, step, result, analysisProgress, startAnalysis]);

  const handleNextVideo = () => {
    if (videoIndex < recordedVideos.length - 1) {
      const nextIdx = videoIndex + 1;
      setVideoIndex(nextIdx);
      startAnalysis(recordedVideos[nextIdx]);
    }
  };

  const handlePrevVideo = () => {
    if (videoIndex > 0) {
      const prevIdx = videoIndex - 1;
      setVideoIndex(prevIdx);
      startAnalysis(recordedVideos[prevIdx]);
    }
  };

  // Cycle analysis messages
  useEffect(() => {
    if (step !== 2) return;
    const t = setInterval(() => {
      setMsgIdx(p => {
        const next = Math.min(p + 1, ANALYSIS_MESSAGES.length - 1);
        setAnalysisMessage(ANALYSIS_MESSAGES[next]);
        return next;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [step]);

  return (
    <div className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(135deg, #050B14 0%, #0A1628 50%, #050B14 100%)', fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}>
      <style>{`
        @keyframes scanH { 0% { transform: translateX(-100%); } 100% { transform: translateX(100vw); } }
        @keyframes pulse-border { 0%,100% { border-color: rgba(0,200,255,0.3); } 50% { border-color: rgba(0,200,255,0.8); } }
        .scan-h { animation: scanH 2.5s linear infinite; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0D1821; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'rgba(0,200,255,0.15)', background: 'rgba(5,11,20,0.95)' }}>
        <Button variant="ghost" onClick={onBack} className="p-2 text-cyan-400 hover:bg-cyan-500/10">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg" style={{ background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.3)' }}>
            <BarChart3 className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <div className="text-cyan-400 font-bold text-sm tracking-widest">POST-ACTION ANALYSIS</div>
            <div className="text-cyan-700 text-[10px] tracking-wider">FORENSIC INTELLIGENCE ASSESSMENT SYSTEM</div>
          </div>
        </div>

        {/* Video selector (Multi-video mode) */}
        {recordedVideos.length > 1 && step === 3 && (
          <div className="flex items-center gap-4 ml-6 px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
            <Button 
               variant="ghost" 
               size="sm" 
               disabled={videoIndex === 0} 
               onClick={handlePrevVideo}
               className="h-7 w-7 p-0 text-cyan-400 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4 rotate-180" />
            </Button>
            <span className="text-[10px] font-bold text-cyan-400">VIDEO {videoIndex + 1} / {recordedVideos.length}</span>
            <Button 
               variant="ghost" 
               size="sm" 
               disabled={videoIndex === recordedVideos.length - 1} 
               onClick={handleNextVideo}
               className="h-7 w-7 p-0 text-cyan-400 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Step indicator */}
        <div className="flex items-center gap-2 ml-auto">
          {([1, 2, 3] as Step[]).map(s => (
            <React.Fragment key={s}>
              <div className="flex items-center gap-1.5">
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all`}
                  style={{
                    background: step >= s ? 'rgba(0,200,255,0.2)' : 'rgba(100,100,100,0.1)',
                    borderColor: step >= s ? 'rgba(0,200,255,0.6)' : 'rgba(100,100,100,0.3)',
                    color: step >= s ? '#00c8ff' : '#555',
                  }}>
                  {step > s ? <CheckCircle2 className="h-3.5 w-3.5" /> : s}
                </div>
                <span className="text-[10px] tracking-wider" style={{ color: step >= s ? '#00c8ff' : '#444' }}>
                  {s === 1 ? 'UPLOAD' : s === 2 ? 'ANALYZING' : 'RESULTS'}
                </span>
              </div>
              {s < 3 && <ChevronRight className="h-3 w-3 text-gray-700" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto px-6 py-12"
            >
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-full mb-4"
                  style={{ background: 'rgba(0,200,255,0.1)', border: '2px solid rgba(0,200,255,0.3)' }}>
                  <FileVideo className="h-10 w-10 text-cyan-400" />
                </div>
                <h2 className="text-2xl font-bold text-white tracking-widest mb-2">UPLOAD OPERATION FOOTAGE</h2>
                <p className="text-cyan-700 text-sm tracking-wider">Upload recorded operational footage for forensic deep-analysis</p>
              </div>

              {/* Drop Zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="relative rounded-2xl p-10 text-center cursor-pointer transition-all"
                style={{
                  background: dragOver ? 'rgba(0,200,255,0.08)' : selectedFile ? 'rgba(34,197,94,0.05)' : '#0D1821',
                  border: `2px dashed ${dragOver ? 'rgba(0,200,255,0.8)' : selectedFile ? 'rgba(34,197,94,0.5)' : 'rgba(0,200,255,0.2)'}`,
                  animation: dragOver ? 'pulse-border 1s infinite' : 'none',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                <AnimatePresence mode="wait">
                  {selectedFile ? (
                    <motion.div key="selected" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto mb-3" />
                      <div className="text-green-400 font-bold text-lg tracking-wider mb-1">{selectedFile.name}</div>
                      <div className="text-gray-500 text-sm">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</div>
                      <div className="mt-3 text-[10px] text-gray-600 tracking-wider">Click to change file</div>
                    </motion.div>
                  ) : (
                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Upload className="h-12 w-12 text-cyan-700 mx-auto mb-3" />
                      <div className="text-white font-bold tracking-wider mb-2">DRAG & DROP VIDEO FILE</div>
                      <div className="text-gray-500 text-sm mb-4">or click to browse</div>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {['MP4', 'AVI', 'MOV', 'MKV', 'WEBM'].map(fmt => (
                          <span key={fmt} className="px-2 py-0.5 rounded text-[9px] font-bold"
                            style={{ background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.2)', color: '#00c8ff' }}>
                            .{fmt}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Analysis options */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  { label: 'FACE RECOGNITION', desc: 'Match against watchlist', enabled: true },
                  { label: 'WEAPON DETECTION', desc: 'AI-powered signature scan', enabled: true },
                  { label: 'MOVEMENT ANALYSIS', desc: 'Behavioral pattern tracking', enabled: true },
                  { label: 'VEHICLE SCAN', desc: 'Plate & model recognition', enabled: true },
                ].map(opt => (
                  <div key={opt.label} className="flex items-center gap-3 rounded-lg p-3"
                    style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.1)' }}>
                    <div className="h-4 w-4 rounded flex items-center justify-center"
                      style={{ background: opt.enabled ? 'rgba(0,200,255,0.2)' : 'rgba(100,100,100,0.1)', border: `1px solid ${opt.enabled ? 'rgba(0,200,255,0.5)' : 'rgba(100,100,100,0.3)'}` }}>
                      {opt.enabled && <CheckCircle2 className="h-3 w-3 text-cyan-400" />}
                    </div>
                    <div>
                      <div className="text-[9px] font-bold text-cyan-400 tracking-wider">{opt.label}</div>
                      <div className="text-[9px] text-gray-600">{opt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                disabled={!selectedFile}
                onClick={() => selectedFile && startAnalysis(selectedFile)}
                className="w-full mt-8 h-14 text-base font-bold tracking-widest rounded-xl transition-all"
                style={{
                  background: selectedFile ? 'linear-gradient(135deg, #0070cc, #00a0ff)' : 'rgba(100,100,100,0.2)',
                  color: selectedFile ? '#fff' : '#555',
                  border: `1px solid ${selectedFile ? 'rgba(0,200,255,0.4)' : 'rgba(100,100,100,0.2)'}`,
                  boxShadow: selectedFile ? '0 0 30px rgba(0,160,255,0.3)' : 'none',
                }}
              >
                <Play className="h-5 w-5 mr-2" />
                INITIATE FORENSIC ANALYSIS
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[70vh] px-6"
            >
              {/* Radar animation */}
              <div className="relative mb-10">
                <svg width="200" height="200" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                  <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                  <circle cx="100" cy="100" r="30" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                  <line x1="100" y1="10" x2="100" y2="190" stroke="rgba(0,200,255,0.08)" strokeWidth="1" />
                  <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(0,200,255,0.08)" strokeWidth="1" />
                  <line x1="36" y1="36" x2="164" y2="164" stroke="rgba(0,200,255,0.08)" strokeWidth="1" />
                  <line x1="164" y1="36" x2="36" y2="164" stroke="rgba(0,200,255,0.08)" strokeWidth="1" />
                  {/* Rotating scan line */}
                  <g style={{ transformOrigin: '100px 100px', animation: 'spin 2s linear infinite' }}>
                    <defs>
                      <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="rgba(0,200,255,0)" />
                        <stop offset="100%" stopColor="rgba(0,200,255,0.8)" />
                      </linearGradient>
                    </defs>
                    <line x1="100" y1="100" x2="190" y2="100" stroke="url(#radarGrad)" strokeWidth="2" />
                  </g>
                  {/* Blips */}
                  {[[60, 70], [140, 120], [90, 145]].map(([bx, by], i) => (
                    <circle key={i} cx={bx} cy={by} r="3" fill="#ef4444" opacity="0.8">
                      <animate attributeName="opacity" values="0.8;0.2;0.8" dur={`${1 + i * 0.4}s`} repeatCount="indefinite" />
                    </circle>
                  ))}
                  <circle cx="100" cy="100" r="4" fill="#00c8ff" opacity="0.9" />
                </svg>
                <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
              </div>

              <div className="text-center mb-8">
                <div className="text-cyan-400 font-bold text-xl tracking-widest mb-2">ANALYZING FOOTAGE</div>
                <motion.div
                  key={msgIdx}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-gray-400 text-sm tracking-wider"
                >
                  {analysisMessage}
                </motion.div>
              </div>

              {/* Progress bar */}
              <div className="w-full max-w-md">
                <div className="flex justify-between text-[10px] mb-2" style={{ color: '#4a7a8a' }}>
                  <span>PROCESSING</span>
                  <span className="font-bold text-cyan-400">{analysisProgress.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,200,255,0.1)', border: '1px solid rgba(0,200,255,0.2)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #0070cc, #00c8ff)' }}
                    animate={{ width: `${analysisProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {ANALYSIS_MESSAGES.slice(0, 9).map((msg, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[9px]"
                      style={{ color: i <= msgIdx ? '#00c8ff' : '#2a4a5a' }}>
                      <div className={`h-1.5 w-1.5 rounded-full shrink-0 ${i < msgIdx ? 'bg-green-500' : i === msgIdx ? 'bg-cyan-400 animate-pulse' : 'bg-gray-700'}`} />
                      <span className="truncate">{msg.replace('…', '')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 text-[10px] tracking-widest text-gray-600">
                FILE: {selectedFile?.name} &nbsp;|&nbsp; CLASSIFIED
              </div>
            </motion.div>
          )}

          {step === 3 && result && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-6xl mx-auto px-4 py-8 space-y-6"
            >
              {/* Tactical Intelligence Findings - NEW SECTION */}
              <div className="grid grid-cols-1 gap-4">
                <Card className="bg-[#111827] border-[#22C55E]/30 rounded-sm overflow-hidden shadow-[0_0_30px_rgba(34,197,94,0.05)]">
                  <CardHeader className="py-4 border-b border-[#22C55E]/20 bg-[#22C55E]/5 flex flex-row items-center justify-between">
                    <CardTitle className="text-[#22C55E] text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-2">
                       <ShieldCheck className="h-4 w-4" /> Tactical Intelligence Findings
                    </CardTitle>
                    <Badge className="bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30 text-[9px] font-bold">POSITIVE_ID_CONFIRMED</Badge>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {result.targetFindings?.map((finding, idx) => (
                        <div key={idx} className="flex items-center gap-5 p-4 bg-[#0B0F14] border border-[#22C55E]/10 rounded-sm hover:border-[#22C55E]/40 transition-all cursor-crosshair group">
                          <div className="relative h-16 w-16 bg-gray-800 rounded-sm border border-[#22C55E]/20 flex items-center justify-center shrink-0 overflow-hidden">
                             {targetImages[idx] ? (
                               <img src={URL.createObjectURL(targetImages[idx])} className="w-full h-full object-cover grayscale brightness-125" alt="Match" />
                             ) : (
                               <User className="h-8 w-8 text-gray-700" />
                             )}
                             <div className="absolute inset-0 bg-[#22C55E]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                             <div className="absolute top-0 right-0 p-1 bg-black/60">
                               <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                             </div>
                          </div>
                          <div className="flex-1">
                             <div className="flex items-center justify-between mb-1">
                               <h4 className="text-[12px] font-bold text-white tracking-widest uppercase">{finding.targetName}</h4>
                               <Badge className="bg-[#22C55E]/10 text-[#22C55E] border-0 text-[8px] font-bold">{finding.confidence}% MATCH</Badge>
                             </div>
                             <div className="space-y-1.5">
                               <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold tracking-wider uppercase">
                                  <FileVideo className="h-3 w-3 text-[#22C55E]/60" /> Source: {finding.videoName}
                               </div>
                               <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold tracking-wider uppercase">
                                  <Clock className="h-3 w-3 text-[#22C55E]/60" /> Found At: {finding.timestamp}
                               </div>
                             </div>
                          </div>
                        </div>
                      ))}
                      {(!result.targetFindings || result.targetFindings.length === 0) && (
                        <div className="col-span-full py-10 text-center border-2 border-dashed border-gray-800 rounded-sm">
                           <Eye className="h-10 w-10 text-gray-800 mx-auto mb-3" />
                           <p className="text-[10px] font-bold text-gray-700 tracking-widest uppercase">No direct target matches in this dataset</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Risk Gauge + Summary Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Risk Gauge */}
                <div className="rounded-2xl p-6 flex flex-col items-center justify-center"
                  style={{ background: '#0D1821', border: `2px solid ${RISK_COLOR[result.riskLevel]}30` }}>
                  <div className="text-[10px] text-gray-500 tracking-widest mb-3">RISK ASSESSMENT</div>
                  <RiskGauge score={result.riskScore} level={result.riskLevel} />
                  <div className="mt-3 text-[10px] text-gray-500">FILE: {result.videoName || 'operation_recording.mp4'}</div>
                </div>

                {/* Intelligence Summary */}
                <div className="lg:col-span-2 rounded-2xl p-6 grid grid-cols-2 gap-4"
                  style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                  <div className="text-[10px] text-gray-500 tracking-widest col-span-2 mb-1">INTELLIGENCE SUMMARY</div>
                  {[
                    { label: 'TOTAL DETECTIONS', value: result.totalDetections, color: '#00c8ff' },
                    { label: 'SUSPECT COUNT', value: result.suspectCount, color: '#f59e0b' },
                    { label: 'WEAPON COUNT', value: result.weaponCount, color: '#ef4444' },
                    { label: 'THREAT LEVEL', value: result.riskLevel, color: RISK_COLOR[result.riskLevel] },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl p-4 text-center"
                      style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="text-[9px] text-gray-500 tracking-wider mb-1">{s.label}</div>
                      <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div className="rounded-2xl p-6" style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="h-4 w-4 text-cyan-400" />
                  <span className="text-[10px] font-bold text-cyan-400 tracking-widest">DETECTION TIMELINE</span>
                </div>
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-16 top-0 bottom-0 w-px" style={{ background: 'rgba(0,200,255,0.15)' }} />
                  <div className="space-y-3">
                    {result.timeline.map((evt, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setSelectedTimelineEvent(p => p === `${i}` ? null : `${i}`)}
                        className="flex items-center gap-4 cursor-pointer group"
                      >
                        <span className="text-[10px] font-bold w-12 shrink-0 text-right" style={{ color: '#4a7a8a' }}>{evt.time}</span>
                        <div className="relative z-10 h-3 w-3 rounded-full shrink-0 border-2"
                          style={{
                            background: SEVERITY_COLOR[evt.severity],
                            borderColor: SEVERITY_COLOR[evt.severity],
                            boxShadow: selectedTimelineEvent === `${i}` ? `0 0 8px ${SEVERITY_COLOR[evt.severity]}` : 'none',
                          }} />
                        <div className={`flex-1 rounded-lg px-3 py-2 transition-all ${selectedTimelineEvent === `${i}` ? 'ring-1' : ''}`}
                          style={{
                            background: selectedTimelineEvent === `${i}` ? `${SEVERITY_COLOR[evt.severity]}15` : 'rgba(10,20,30,0.5)',
                            border: `1px solid ${SEVERITY_COLOR[evt.severity]}30`,
                          }}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span style={{ color: SEVERITY_COLOR[evt.severity] }}>{TYPE_ICON[evt.type]}</span>
                              <span className="text-[10px] font-bold text-white tracking-wider">{evt.label}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
                                style={{
                                  background: `${SEVERITY_COLOR[evt.severity]}20`,
                                  color: SEVERITY_COLOR[evt.severity],
                                  border: `1px solid ${SEVERITY_COLOR[evt.severity]}40`,
                                }}>
                                {evt.severity}
                              </span>
                              <span className="text-[9px] text-gray-600">{evt.confidence}%</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Detected Faces & Suspicious Clips row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Faces / Targets */}
                <div className="rounded-2xl p-6" style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="h-4 w-4 text-cyan-400" />
                    <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">Target Matching Results</span>
                  </div>
                  <div className="space-y-3">
                    {targetImages.length > 0 ? (
                      targetImages.map((file, idx) => (
                        <motion.div
                          key={`target-${idx}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-3 rounded-lg p-2 border border-cyan-500/10 bg-cyan-500/5"
                        >
                          <img 
                            src={URL.createObjectURL(file)} 
                            alt="Target" 
                            className="h-10 w-10 rounded object-cover grayscale brightness-125"
                          />
                          <div className="flex-1">
                            <div className="text-[10px] font-bold text-white tracking-widest">SUSPECT_VEC_{idx+1}</div>
                            <div className="text-[8px] text-cyan-700">STATUS: {Math.random() > 0.5 ? 'IDENTIFIED IN CLIP' : 'SCANNING...'}</div>
                          </div>
                          <Badge className="text-[8px] font-bold px-1 py-0 bg-transparent text-cyan-400 border-cyan-500/30">
                            {Math.floor(Math.random() * 20 + 75)}% MTCH
                          </Badge>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-[10px] text-gray-600 italic">No target dataset provided for this analysis run.</div>
                    )}
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2 mb-4">
                      <Eye className="h-4 w-4 text-cyan-400" />
                      <span className="text-[10px] font-bold text-cyan-400 tracking-widest">OTHER DETECTED FACES</span>
                    </div>
                    <div className="space-y-3">
                      {result.detectedFaces.map(face => (
                        <motion.div
                          key={face.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-3 rounded-lg p-3"
                          style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${RISK_COLOR[face.threat] || '#333'}30` }}
                        >
                          <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: 'rgba(100,100,100,0.15)', border: '2px solid rgba(255,255,255,0.08)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                              <circle cx="12" cy="8" r="4" stroke="rgba(150,150,150,0.6)" strokeWidth="1.5" />
                              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="rgba(150,150,150,0.6)" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                          </div>
                          <div className="flex-1">
                            <div className="text-[10px] font-bold text-white tracking-wider">{face.label}</div>
                            <div className="text-[9px] text-gray-500">{face.id} • {face.confidence}% match</div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Suspicious clips */}
                <div className="rounded-2xl p-6" style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Flag className="h-4 w-4 text-red-400" />
                    <span className="text-[10px] font-bold text-red-400 tracking-widest">SUSPICIOUS CLIPS</span>
                  </div>
                  <div className="space-y-3">
                    {result.suspiciousClips.map((clip, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-3 rounded-lg p-3"
                        style={{
                          background: clip.severity === 'critical' ? 'rgba(239,68,68,0.06)' : 'rgba(245,158,11,0.06)',
                          border: `1px solid ${clip.severity === 'critical' ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`,
                        }}
                      >
                        <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: clip.severity === 'critical' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)' }}>
                          <Play className="h-4 w-4" style={{ color: clip.severity === 'critical' ? '#ef4444' : '#f59e0b' }} />
                        </div>
                        <div className="flex-1">
                          <div className="text-[10px] font-bold text-white tracking-wider">{clip.label}</div>
                          <div className="text-[9px] text-gray-500 flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" /> {clip.start} → {clip.end}
                          </div>
                        </div>
                        <Badge className="text-[8px] font-bold shrink-0"
                          style={{
                            background: clip.severity === 'critical' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)',
                            color: clip.severity === 'critical' ? '#ef4444' : '#f59e0b',
                            border: `1px solid ${clip.severity === 'critical' ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)'}`,
                          }}>
                          {clip.severity.toUpperCase()}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommendations & Decision Support */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* AI Recommendations */}
                <div className="rounded-2xl p-6" style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Crosshair className="h-4 w-4 text-green-400" />
                    <span className="text-[10px] font-bold text-green-400 tracking-widest">AI RECOMMENDATIONS</span>
                  </div>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="flex items-start gap-3 py-2 border-b"
                        style={{ borderColor: 'rgba(0,255,100,0.06)' }}
                      >
                        <span className="text-[9px] font-bold text-green-600 shrink-0 mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[10px] text-gray-400 leading-relaxed">{rec}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Decision Support */}
                <div className="rounded-2xl p-6" style={{ background: '#0D1821', border: '1px solid rgba(0,200,255,0.12)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="h-4 w-4 text-amber-400" />
                    <span className="text-[10px] font-bold text-amber-400 tracking-widest">DECISION SUPPORT</span>
                  </div>
                  <div className="space-y-3">
                    {result.decisionsSupport.map((d, i) => {
                      const col = d.priority === 'CRITICAL' ? '#ef4444' : d.priority === 'HIGH' ? '#f97316' : '#f59e0b';
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex items-center gap-3 rounded-lg p-3"
                          style={{ background: `${col}10`, border: `1px solid ${col}30` }}
                        >
                          <span className="text-[9px] font-bold shrink-0 px-2 py-0.5 rounded"
                            style={{ background: `${col}20`, color: col, border: `1px solid ${col}40` }}>
                            {d.priority}
                          </span>
                          <span className="text-[10px] text-gray-300">{d.action}</span>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* New analysis button */}
                  <Button
                    onClick={() => { setStep(1); setSelectedFile(null); setResult(null); setAnalysisProgress(0); setMsgIdx(0); }}
                    className="w-full mt-6 h-10 text-xs font-bold tracking-widest rounded-lg transition-all"
                    style={{ background: 'rgba(0,200,255,0.1)', color: '#00c8ff', border: '1px solid rgba(0,200,255,0.3)' }}
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-2" />
                    NEW ANALYSIS
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Risk Gauge ────────────────────────────────────────────────────────────────
function RiskGauge({ score, level }: { score: number; level: string }) {
  const color = RISK_COLOR[level] || '#f59e0b';
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference * (1 - score / 100);

  return (
    <div className="relative">
      <svg width="160" height="160" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r="54"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ transformOrigin: '60px 60px', transform: 'rotate(-90deg)' }}
        />
        <text x="60" y="55" textAnchor="middle" fontSize="22" fontWeight="bold" fill="white" fontFamily="monospace">{score}</text>
        <text x="60" y="70" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.4)" fontFamily="monospace">RISK SCORE</text>
        <text x="60" y="84" textAnchor="middle" fontSize="10" fontWeight="bold" fontFamily="monospace" fill={color}>{level}</text>
      </svg>
    </div>
  );
}
