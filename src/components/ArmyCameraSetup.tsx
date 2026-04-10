import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { 
  ArrowLeft, Plus, Trash2, Wifi, WifiOff, MapPin, 
  Target, Upload, X, ShieldAlert, Radio, Plane, Camera, MonitorPlay, Smartphone, CheckCircle, Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { cameraAPI, armyAPI } from '../lib/api';
import { LiveFeed } from './LiveFeed';

interface ArmyCameraSetupProps {
  onBack: () => void;
  onComplete: (cameras: any[], targets?: File[]) => void;
}

type SetupStage = 'SYNC_NODES' | 'INJECT_TARGETS';

const protocols = [
  { id: 'ip', label: 'IP', icon: MonitorPlay },
  { id: 'rtsp', label: 'RTSP', icon: Radio },
  { id: 'drone', label: 'DRONE', icon: Plane },
  { id: 'phone', label: 'PHONE', icon: Smartphone },
  { id: 'webcam', label: 'WEBCAM', icon: Camera },
];

export function ArmyCameraSetup({ onBack, onComplete }: ArmyCameraSetupProps) {
  const [stage, setStage] = useState<SetupStage>('SYNC_NODES');
  const [cameras, setCameras] = useState<any[]>([]);
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [newCam, setNewCam] = useState({
    name: '',
    location: '',
    type: 'ip',
    streamUrl: '',
  });

  useEffect(() => {
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    try {
      const res = await armyAPI.getCameras();
      // res.data is the Axios response body { success, data: { cameras, ... } }
      // So we need res.data.data.cameras
      const cameraList = res.data.data?.cameras || res.data.cameras || [];
      setCameras(cameraList);
    } catch (err) {
      console.error('Failed to fetch cameras', err);
    }
  };

  const handleAddCamera = async () => {
    if (!newCam.name || !newCam.location) {
      toast.error('Identity and Sector coordinates required');
      return;
    }

    setIsProcessing(true);
    try {
      const payload = {
        name: newCam.name,
        location: newCam.location,
        type: newCam.type,
        streamUrl: newCam.streamUrl || 'DEVICE_INTERNAL'
      };

      await cameraAPI.addCamera(payload);
      await fetchCameras();
      setNewCam({ name: '', location: '', type: 'ip', streamUrl: '' });
      toast.success('Tactical node synchronized');
    } catch (err) {
      toast.error('Initialization failed');
    }
    setIsProcessing(false);
  };

  const handleRemoveCamera = async (id: string) => {
    try {
      await cameraAPI.deleteCamera(id);
      await fetchCameras();
      toast.info('Node decommissioned');
    } catch {
      toast.error('Decommissioning failed');
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setTargetImages((prev) => [...prev, ...files]);
      toast.success(`${files.length} suspect profile(s) logged`);
    }
  };

  const removeTarget = (index: number) => {
    setTargetImages((prev) => prev.filter((_, i) => i !== index));
    toast.info('Profile purged');
  };

  const handleProceedToTargets = () => {
    if (cameras.length === 0) {
      toast.error('Active grid nodes required');
      return;
    }
    setStage('INJECT_TARGETS');
    toast.success('Nodes locked. Ready for intelligence injection.');
  };

  const handleFinalDeploy = () => {
    if (targetImages.length === 0) {
      toast.error('Target suspect dataset required for deployment');
      return;
    }
    onComplete(cameras, targetImages);
  };

  return (
    <div className="min-h-screen bg-[#050B14] text-slate-200 font-mono p-4 md:p-8 flex flex-col relative overflow-hidden">
      {/* Topology scanline effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={stage === 'SYNC_NODES' ? onBack : () => setStage('SYNC_NODES')} className="p-2 text-emerald-500 hover:bg-emerald-500/10">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-black tracking-[0.2em] text-white uppercase italic">
                {stage === 'SYNC_NODES' ? 'CAMERA OPERATIONS' : 'TARGET INJECTION'}
              </h1>
              <p className="text-[10px] text-emerald-500/60 font-bold tracking-widest uppercase">
                {stage === 'SYNC_NODES' ? 'Node Registry & Synchronization' : 'Neural Suspect Profiling'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              <div className={`w-3 h-1 rounded-full ${stage === 'SYNC_NODES' ? 'bg-emerald-500' : 'bg-emerald-500/30'}`} />
              <div className={`w-3 h-1 rounded-full ${stage === 'INJECT_TARGETS' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`} />
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 px-4 py-1.5 text-[10px] font-bold tracking-widest animate-pulse">
              OP_PHASE: {stage === 'SYNC_NODES' ? '01' : '02'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
          {/* Main Action Area */}
          <div className="lg:col-span-12 flex flex-col min-h-0">
            <AnimatePresence mode="wait">
              {stage === 'SYNC_NODES' ? (
                <motion.div
                  key="sync-form"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8 flex flex-col min-h-0"
                >
                  <Card className="bg-[#0A1120] border-slate-800 shadow-2xl shrink-0">
                    <div className="bg-slate-900/50 px-6 py-3 border-b border-slate-800 flex justify-between items-center">
                       <h2 className="text-[10px] font-black tracking-[0.3em] text-emerald-500 flex items-center gap-2 uppercase">
                          <Plus className="h-3 w-3" /> Register Tactical Node
                       </h2>
                       <Badge variant="outline" className="text-[8px] text-slate-500 border-slate-800 uppercase tracking-widest">Awaiting Input</Badge>
                    </div>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="space-y-2">
                          <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Node Identifier</Label>
                          <Input 
                            placeholder="E.g. CAM-ALPHA"
                            value={newCam.name}
                            onChange={e => setNewCam(p => ({ ...p, name: e.target.value }))}
                            className="bg-[#050B14] border-slate-700 focus-visible:ring-emerald-500 text-sm h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Sector / Location</Label>
                          <Input 
                            placeholder="E.g. Sector 4 Gate"
                            value={newCam.location}
                            onChange={e => setNewCam(p => ({ ...p, location: e.target.value }))}
                            className="bg-[#050B14] border-slate-700 focus-visible:ring-emerald-500 text-sm h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Protocol</Label>
                          <Select value={newCam.type} onValueChange={val => setNewCam(p => ({ ...p, type: val }))}>
                            <SelectTrigger className="bg-[#050B14] border-slate-700 h-11 text-sm focus:ring-emerald-500">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#0A1120] border-slate-700 text-slate-300">
                              {protocols.map(p => (
                                <SelectItem key={p.id} value={p.id} className="focus:bg-emerald-500/20 focus:text-emerald-400 font-mono">
                                  <div className="flex items-center gap-2">
                                    <p.icon className="h-3 w-3" />
                                    <span>{p.label}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-3 space-y-2">
                          <Label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Stream URL (Optional)</Label>
                          <Input 
                            placeholder="E.g. http://192.168.1.100:8080/video"
                            value={newCam.streamUrl}
                            onChange={e => setNewCam(p => ({ ...p, streamUrl: e.target.value }))}
                            className="bg-[#050B14] border-slate-700 focus-visible:ring-emerald-500 text-sm h-11"
                          />
                        </div>
                        <Button 
                          onClick={handleAddCamera}
                          disabled={isProcessing}
                          className="bg-emerald-600 hover:bg-emerald-500 text-black font-black tracking-[0.2em] h-11 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                        >
                          {isProcessing ? (
                            <div className="animate-spin h-4 w-4 border-2 border-black border-t-transparent rounded-full" />
                          ) : (
                            <>+ INITIALIZE</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Node Grid with Live Previews */}
                  <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-4 px-2">
                       <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em]">Active Grid Synchronization</h3>
                       <span className="text-[10px] text-emerald-500/50 font-bold tracking-widest italic">{cameras.length} NODES_BROADCASTING</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
                      <AnimatePresence mode="popLayout">
                        {cameras.map((cam, idx) => (
                          <motion.div 
                            key={cam._id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="group bg-[#0A1120] border border-slate-800 hover:border-emerald-500/30 transition-all rounded-xl overflow-hidden shadow-xl"
                          >
                            <div className="aspect-video relative bg-black">
                               <LiveFeed 
                                 url={cam.url} 
                                 type={cam.type} 
                                 className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity" 
                               />
                               <div className="absolute top-2 left-2 flex gap-2">
                                  <Badge className="bg-black/60 backdrop-blur-md text-[8px] font-bold border-emerald-500/20 text-emerald-500">
                                     LIVE_{cam.type.toUpperCase()}
                                  </Badge>
                               </div>
                               <button 
                                 onClick={() => handleRemoveCamera(cam._id)}
                                 className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-md text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                               >
                                  <Trash2 className="h-3 w-3" />
                               </button>
                            </div>
                            <div className="p-3 border-t border-slate-800 bg-slate-900/10">
                              <div className="flex justify-between items-start mb-1">
                                <h4 className="font-bold text-[11px] text-white tracking-widest uppercase truncate max-w-[150px]">{cam.name}</h4>
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                              </div>
                              <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                                <MapPin className="h-2.5 w-2.5" /> {cam.location}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {cameras.length === 0 && (
                        <div className="col-span-full h-48 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
                           <WifiOff className="h-10 w-10 text-slate-700 mb-3 opacity-20" />
                           <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black">Awaiting Node Connections</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="fixed bottom-8 left-0 right-0 p-8 flex justify-center pointer-events-none z-[100]">
                    {cameras.length > 0 && (
                      <Button 
                        onClick={handleProceedToTargets}
                        className="pointer-events-auto bg-emerald-600 hover:bg-emerald-500 text-black font-black tracking-[0.4em] px-12 h-14 rounded-full shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all hover:scale-105"
                      >
                         LOCK NODES & INJECT INTEL →
                      </Button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="target-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-8 h-full min-h-0"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
                    {/* Left: Upload area */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                       <Card className="bg-[#0A1120] border-emerald-500/20 shadow-2xl overflow-hidden border-2">
                          <div className="bg-emerald-500/10 px-6 py-4 border-b border-emerald-500/20">
                             <h3 className="text-[10px] font-black tracking-[0.4em] text-emerald-400 uppercase flex items-center gap-3">
                                <Upload className="h-4 w-4" /> Vector Database Sync
                             </h3>
                          </div>
                          <CardContent className="p-8">
                             <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-emerald-500/20 rounded-2xl hover:bg-emerald-500/5 hover:border-emerald-500/40 transition-all cursor-pointer group">
                                <Search className="h-10 w-10 text-emerald-500/20 group-hover:text-emerald-500 transition-colors mb-4" />
                                <span className="text-[10px] font-black tracking-[0.2em] text-slate-500 group-hover:text-emerald-400 uppercase text-center max-w-[120px]">
                                   Upload Suspect Vector Files
                                </span>
                                <input 
                                  type="file" 
                                  multiple 
                                  accept="image/*" 
                                  onChange={handleImageUpload} 
                                  className="hidden" 
                                />
                             </label>
                             <div className="mt-8 space-y-4">
                                <div className="flex items-center gap-3 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                   Auto-Correction: Active
                                </div>
                                <div className="flex items-center gap-3 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                   Resolution: &gt;720p Recommended
                                </div>
                             </div>
                          </CardContent>
                       </Card>

                       <Card className="bg-slate-900/20 border-slate-800 p-6">
                          <p className="text-[10px] text-slate-500 leading-relaxed tracking-wider font-bold">
                             INFO: THE AI ENGINE WILL ANALYZE THESE VECTORS TO CREATE A UNIQUE NEURAL FINGERPRINT FOR TRACKING ACROSS ALL ACTIVE HARDWARE NODES.
                          </p>
                       </Card>
                    </div>

                    {/* Right: Preview area */}
                    <div className="lg:col-span-8 flex flex-col min-h-0">
                       <Card className="bg-[#0A1120] border-slate-800 flex-1 flex flex-col min-h-0 shadow-2xl">
                          <div className="bg-slate-900/50 px-6 py-3 border-b border-slate-800 flex justify-between items-center">
                             <h3 className="text-[10px] font-black tracking-[0.4em] text-slate-400 uppercase">Suspect Dossiers ({targetImages.length})</h3>
                             <Badge variant="outline" className="text-[8px] text-emerald-500 border-emerald-500/20 uppercase tracking-widest">Neural Link Active</Badge>
                          </div>
                          <CardContent className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                               <AnimatePresence>
                                  {targetImages.map((file, idx) => (
                                    <motion.div
                                      key={`${file.name}-${idx}`}
                                      initial={{ opacity: 0, scale: 0.8, rotate: -2 }}
                                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                      exit={{ opacity: 0, scale: 0.8 }}
                                      whileHover={{ scale: 1.05, zIndex: 10 }}
                                      className="relative aspect-[3/4] rounded-lg border border-slate-800 overflow-hidden group bg-slate-950 shadow-lg"
                                    >
                                      <img 
                                        src={URL.createObjectURL(file)} 
                                        alt="Target" 
                                        className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" 
                                      />
                                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                                      <button 
                                        onClick={() => removeTarget(idx)}
                                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                      <div className="absolute bottom-2 left-2 flex flex-col gap-0.5">
                                        <span className="text-[9px] font-black text-white italic tracking-tighter">SUSPECT_{idx + 1}</span>
                                        <span className="text-[7px] text-emerald-500 font-bold uppercase tracking-widest">Target Confirmed</span>
                                      </div>
                                    </motion.div>
                                  ))}
                               </AnimatePresence>
                               {targetImages.length === 0 && (
                                 <div className="col-span-full h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-800/50 rounded-2xl mx-12 mt-12">
                                    <ShieldAlert className="h-12 w-12 text-slate-800 mb-4 opacity-30" />
                                    <p className="text-[10px] text-slate-600 font-black tracking-[0.3em] uppercase">No Suspect Profiles Loaded</p>
                                 </div>
                               )}
                            </div>
                          </CardContent>
                       </Card>
                    </div>
                  </div>

                  <div className="fixed bottom-8 left-0 right-0 p-8 flex justify-center pointer-events-none gap-4">
                    <Button 
                      variant="outline"
                      onClick={() => setStage('SYNC_NODES')}
                      className="pointer-events-auto border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10 font-black tracking-[0.3em] px-8 h-14 rounded-full"
                    >
                       ← BACK TO NODES
                    </Button>
                    <Button 
                      onClick={handleFinalDeploy}
                      disabled={targetImages.length === 0}
                      className="pointer-events-auto bg-emerald-600 hover:bg-emerald-500 text-black font-black tracking-[0.5em] px-16 h-14 rounded-full shadow-[0_0_40px_rgba(16,185,129,0.3)] transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                    >
                       DEPLOY SURVEILLANCE OPS →
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      
      {/* Decorative tactical dots */}
      <div className="fixed top-20 right-8 flex flex-col gap-1 opcity-20 pointer-events-none">
         {[...Array(10)].map((_, i) => <div key={i} className="h-1 w-1 bg-emerald-500/30 rounded-full" />)}
      </div>
      <div className="fixed bottom-20 left-8 flex flex-col gap-1 opcity-20 pointer-events-none">
         {[...Array(10)].map((_, i) => <div key={i} className="h-1 w-1 bg-emerald-500/30 rounded-full" />)}
      </div>
    </div>
  );
}
