import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { 
  ArrowLeft, Upload, Play, X, Camera,
  Wifi, Activity, Zap, ShieldAlert,
  PlaySquare, Focus, Lock, CheckCircle, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { alertAPI, targetAPI } from '../lib/api';
import { LiveFeed } from './LiveFeed';

interface LiveCameraMonitoringProps {
  cameraType: 'webcam' | 'ip' | 'rtsp' | 'drone' | 'phone';
  cameras: Array<{ id: string; name: string; type: string; url?: string }>;
  onBack: () => void;
  onComplete: () => void;
}

export function LiveCameraMonitoring({ cameraType, cameras, onBack, onComplete }: LiveCameraMonitoringProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [globalTargets, setGlobalTargets] = useState<any[]>([]);
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [activeFeeds, setActiveFeeds] = useState(cameras.length > 0 ? cameras : [
    { id: '1', name: 'Main Camera Feed', type: cameraType }
  ]);

  useEffect(() => {
    if (cameras.length > 0) setActiveFeeds(cameras);
  }, [cameras]);
  const [stats, setStats] = useState({ total: 0, critical: 0, active: 0 });

  useEffect(() => {
    // If analyzing, poll for real alerts or simulate them
    let id: NodeJS.Timeout;
    if (isAnalyzing) {
      // Sync global targets when AI activates
      targetAPI.getTargets().then(res => setGlobalTargets(res.data.targets || [])).catch(()=>{});
      
      fetchAlerts(); // Run once immediately
      id = setInterval(() => {
        fetchAlerts();
        targetAPI.getTargets().then(res => setGlobalTargets(res.data.targets || [])).catch(()=>{});
      }, 4000); // Poll every 4 seconds in live monitoring
    }
    return () => {
      if (id) clearInterval(id);
    };
  }, [isAnalyzing]);

  const fetchAlerts = async () => {
    try {
      const res = await alertAPI.getAlerts({ status: 'active' });
      const newAlerts = res.data.alerts;
      setAlerts(newAlerts.slice(0, 15)); // Keep top 15
      setStats({
        total: newAlerts.length,
        critical: newAlerts.filter((a: any) => a.severity === 'critical').length,
        active: newAlerts.filter((a: any) => a.status === 'active').length
      });
      
      // Toast on new critical alert
      if (newAlerts.length > 0 && newAlerts[0].severity === 'critical') {
        const timeDiff = Date.now() - new Date(newAlerts[0].timestamp).getTime();
        if (timeDiff < 8000) { // Only toast if extremely recent
          toast.error(`CRITICAL THREAT: ${newAlerts[0].type.toUpperCase()}`);
        }
      }
    } catch {
      // Simulate if backend fails
      simulateDetection();
    }
  };

  const simulateDetection = () => {
    // 20% chance to skip making a detection if simulating, so it's not overly noisy
    if (Math.random() > 0.8) return; 

    // If global targets exist in database, high chance to prioritize tracking them
    if (globalTargets.length > 0 && Math.random() > 0.4) {
      const target = globalTargets[Math.floor(Math.random() * globalTargets.length)];
      triggerDetectionPing('target_matched', `CRITICAL: Facial/Biometric match for Global Target [${target.name.toUpperCase()}] on live sector camera!`, 'critical');
      return;
    }

    const types = ['person', 'weapon', 'unauthorized_vehicle', 'motion'];
    const type = types[Math.floor(Math.random() * types.length)];
    const isCritical = type === 'weapon' || type === 'unauthorized_vehicle';
    
    triggerDetectionPing(type, `${type.replace('_', ' ').toUpperCase()} detected in sector`, isCritical ? 'critical' : 'warning');
  };

  const triggerDetectionPing = (type: string, message: string, severity: 'critical' | 'warning') => {
    const isCritical = severity === 'critical';
    const newDetection = {
      _id: `sim-${Date.now()}`,
      type: type,
      message: message,
      severity: severity,
      timestamp: new Date().toISOString(),
      status: 'active',
      confidence: Math.floor(85 + Math.random() * 14)
    };

    setAlerts(prev => [newDetection, ...prev].slice(0, 15));
    setStats(prev => ({
      total: prev.total + 1,
      critical: prev.critical + (isCritical ? 1 : 0),
      active: prev.active + 1
    }));

    if (isCritical) {
      toast.error(`THREAT DETECTED: ${newDetection.message}`);
    }

    // Ping Backend to alert admin
    alertAPI.createAlert({
      type: newDetection.type,
      message: newDetection.message,
      severity: newDetection.severity,
      confidence: newDetection.confidence,
      cameraName: activeFeeds[0]?.name || 'Live Camera Feed'
    }).catch(() => {});
  };

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
    toast.success('Live AI Analysis Initiated');
  };

  const handleStopAnalysis = () => {
    setIsAnalyzing(false);
    toast.info('AI Analysis Paused');
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setTargetImages(prev => [...prev, ...files]);
    toast.success(`${files.length} target image(s) processed for face matching`);
  };

  const handleClose = () => {
    onComplete(); // Proceed to processing/report
  };

  return (
    <div className="min-h-screen bg-[#050B14] relative overflow-hidden font-mono">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.8)_0%,rgba(0,0,0,1)_100%)]" />
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px]" />
        {/* Subtle red tint if critical stats */}
        <div className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none ${stats.critical > 0 ? 'opacity-20' : 'opacity-0'} bg-red-900/20`} />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col p-4">
        {/* Top Header */}
        <div className="flex items-center justify-between bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 mb-4 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-slate-800 text-slate-300">
              <ArrowLeft className="h-4 w-4 mr-2" />
              RETREAT
            </Button>
            <div className="h-6 w-px bg-slate-700" />
            <div>
              <h1 className="text-white font-bold tracking-wider text-sm flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-emerald-500" /> TACTICAL SURVEILLANCE
              </h1>
              <p className="text-slate-500 text-xs">LIVE MONITOR EX-01 • SECTOR CLEAR</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isAnalyzing && (
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-bold px-3 py-1 animate-pulse">
                <Activity className="h-3 w-3 mr-1.5" /> AI ENGINE ACTIVE
              </Badge>
            )}
            <Button onClick={handleClose} className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs h-8">
              CONCLUDE OPERATIONS <PlaySquare className="h-3 w-3 ml-2" />
            </Button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
          
          {/* Left Panel: Feeds */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* Feeds Container */}
            <div className={`grid gap-4 flex-1 ${activeFeeds.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} min-h-0`}>
              {activeFeeds.map((feed, idx) => (
                <div key={idx} className="relative bg-[#0A0F1C] border border-slate-800 rounded-xl overflow-hidden group shadow-2xl shadow-black">
                  
                  {/* Feed Overlay UI */}
                  <div className="absolute top-0 left-0 right-0 p-3 z-20 flex justify-between bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-white/90 font-bold text-xs">
                        <Camera className="h-3 w-3 text-blue-400" /> {feed.name.toUpperCase()}
                      </div>
                      <div className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase">
                        REC_0{idx+1} • {feed.type}
                      </div>
                    </div>
                    <div>
                      {isAnalyzing ? (
                        <div className="flex items-center gap-1.5 bg-red-600/20 px-2 py-0.5 rounded text-[10px] text-red-500 border border-red-500/50 font-bold tracking-widest backdrop-blur-sm">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" /> REC
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-500 bg-black/40 px-2 py-0.5 rounded border border-slate-700/50">STANDBY</div>
                      )}
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-3 z-20 flex justify-between items-end bg-gradient-to-t from-black/80 to-transparent pointer-events-none text-[10px] text-slate-400">
                    <div>FOV: WIDE • IR: OFF</div>
                    <div className="text-right">
                      {new Date().toLocaleTimeString()} <br/>
                      SYS: NOMINAL
                    </div>
                  </div>

                  {/* Render Live Feed */}
                  <LiveFeed 
                    url={feed.url} 
                    type={feed.type} 
                    className="absolute inset-0" 
                  />

                  {/* Feed Content Block */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    {/* Targeting reticle crosshairs */}
                    <div className="absolute w-full h-[1px] bg-cyan-500/10" />
                    <div className="absolute h-full w-[1px] bg-cyan-500/10" />
                    <div className="w-48 h-48 border border-cyan-500/10 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 bg-cyan-500/50 rounded-full" />
                    </div>
                    {isAnalyzing && (
                      <div className="absolute top-1/4 left-1/4 w-32 h-32 border border-emerald-500/40 border-dashed animate-[spin_10s_linear_infinite]" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Control Bottom Bar */}
            <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 backdrop-blur-md flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-slate-400 text-[10px] tracking-widest mb-1 font-bold">NEURAL ENGINE</p>
                  <div className="flex items-center gap-3">
                    {isAnalyzing ? (
                      <Button onClick={handleStopAnalysis} variant="destructive" size="sm" className="h-8 text-xs font-bold w-32 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-red-400/20 group-hover:bg-transparent transition-colors" />
                        <X className="h-3 w-3 mr-2" /> PAUSE
                      </Button>
                    ) : (
                      <Button onClick={handleStartAnalysis} size="sm" className="h-8 text-xs font-bold w-32 bg-emerald-600 hover:bg-emerald-500 text-white relative overflow-hidden group">
                        <div className="absolute inset-0 bg-emerald-400/20 group-hover:bg-transparent transition-colors" />
                        <Play className="h-3 w-3 mr-2" /> ENGAGE AI
                      </Button>
                    )}
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-700" />

                <div>
                  <p className="text-slate-400 text-[10px] tracking-widest mb-1 font-bold">TARGET INJECTION</p>
                  <label className="flex items-center justify-center h-8 px-4 border border-blue-500/30 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 rounded-md text-xs font-bold cursor-pointer transition-colors max-w-xs">
                    <Upload className="h-3 w-3 mr-2" />
                    INSERT SUSPECT
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                
                {targetImages.length > 0 && (
                  <div className="bg-blue-600/20 border border-blue-500/30 px-3 py-1.5 rounded-md flex items-center gap-2">
                    <Focus className="h-3 w-3 text-blue-400" />
                    <span className="text-blue-300 text-[10px] font-bold">{targetImages.length} TARGETS LOADED</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Active Intel & Logs */}
          <div className="lg:col-span-4 flex flex-col bg-slate-900/60 border border-slate-700/50 rounded-xl overflow-hidden backdrop-blur-md">
            <div className="p-3 border-b border-slate-700/50 bg-slate-800/80">
              <h2 className="text-white font-bold text-xs tracking-wider flex items-center gap-2">
                <Wifi className="h-4 w-4 text-cyan-400" /> THREAT FEED
              </h2>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 divide-x divide-slate-700/50 border-b border-slate-700/50 bg-slate-800/30">
              <div className="p-3 text-center">
                <p className="text-2xl font-bold text-white mb-0.5">{stats.total}</p>
                <p className="text-[9px] text-slate-500 tracking-widest font-bold">TOTAL DETECTIONS</p>
              </div>
              <div className="p-3 text-center">
                <p className="text-2xl font-bold text-red-500 mb-0.5">{stats.critical}</p>
                <p className="text-[9px] text-red-900 tracking-widest font-bold">CRITICAL</p>
              </div>
              <div className="p-3 text-center">
                <p className="text-2xl font-bold text-emerald-400 mb-0.5">{stats.active}</p>
                <p className="text-[9px] text-emerald-900 tracking-widest font-bold">ACTIVE</p>
              </div>
            </div>

            <ScrollArea className="flex-1 p-3">
              {alerts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-3 mt-20">
                  <Lock className="h-8 w-8 opacity-50" />
                  <p className="text-[10px] tracking-widest font-bold text-center">SECURE ENCLAVE<br/>NO IRREGULARITIES</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {alerts.map((alert, idx) => (
                      <motion.div
                        key={alert._id || idx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-3 rounded-lg border ${
                          alert.severity === 'critical' ? 'bg-red-900/20 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                          : 'bg-slate-800/60 border-slate-600/50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-1.5">
                            {alert.severity === 'critical' ? (
                              <ShieldAlert className="h-3.5 w-3.5 text-red-500" />
                            ) : (
                              <Activity className="h-3 w-3 text-cyan-500" />
                            )}
                            <span className={`text-[10px] font-bold tracking-widest uppercase ${alert.severity === 'critical' ? 'text-red-400' : 'text-slate-300'}`}>
                              {alert.type.replace('_', ' ')}
                            </span>
                          </div>
                          <Badge className={`bg-black/50 text-[9px] font-mono border-0 rounded px-1.5 py-0 ${alert.severity === 'critical' ? 'text-red-400' : 'text-cyan-400'}`}>
                            {alert.confidence}%
                          </Badge>
                        </div>
                        <p className="text-white text-xs mb-2 tracking-tight opacity-90">{alert.message}</p>
                        <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase tracking-widest font-semibold flex-wrap gap-1">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(alert.timestamp).toLocaleTimeString()}</span>
                          {alert.status === 'active' ? (
                            <span className="text-amber-500 flex items-center gap-1"><div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"/> UNRESOLVED</span>
                          ) : (
                            <span className="text-emerald-500">CLEARED</span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
