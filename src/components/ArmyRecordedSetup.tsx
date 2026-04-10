import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  ArrowLeft, Target, Upload, FileVideo, X, CheckCircle2, 
  Search, ShieldAlert, Cpu, Zap, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface ArmyRecordedSetupProps {
  onBack: () => void;
  onComplete: (targets: File[], videos: File[]) => void;
}

export function ArmyRecordedSetup({ onBack, onComplete }: ArmyRecordedSetupProps) {
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTargetUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setTargetImages(prev => [...prev, ...files]);
    toast.success(`${files.length} suspect profile(s) logged`);
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const valid = files.filter(f => f.type.startsWith('video/'));
    setVideoFiles(prev => [...prev, ...valid]);
    if (valid.length > 0) toast.success(`${valid.length} video stream(s) uplinked`);
  };

  const removeTarget = (idx: number) => setTargetImages(prev => prev.filter((_, i) => i !== idx));
  const removeVideo = (idx: number) => setVideoFiles(prev => prev.filter((_, i) => i !== idx));

  const handleInitiate = async () => {
    if (targetImages.length === 0 || videoFiles.length === 0) {
      toast.error('Both suspect data and source footage required');
      return;
    }
    setIsProcessing(true);
    // Minimal aesthetic delay for "Neural Sync"
    await new Promise(r => setTimeout(r, 1200));
    onComplete(targetImages, videoFiles);
  };

  return (
    <div className="min-h-screen bg-[#050B14] text-slate-200 font-mono p-4 md:p-8 flex flex-col relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,200,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,200,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="p-2 text-cyan-500 hover:bg-cyan-500/10">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-black tracking-[0.2em] text-white uppercase italic">
                FORENSIC INTEGRATION HUB
              </h1>
              <p className="text-[10px] text-cyan-500/60 font-bold tracking-widest uppercase">
                Synchronized Dataset Injection Area
              </p>
            </div>
          </div>
          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30 px-4 py-1.5 text-[10px] font-bold tracking-widest">
            STAGING_ENVIRONMENT_READY
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0 mb-20">
          {/* Column 1: Target Intel */}
          <div className="flex flex-col min-h-0 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[11px] font-black tracking-[0.3em] text-red-500 uppercase flex items-center gap-2">
                <Target className="h-4 w-4" /> 01. Suspect Dossiers
              </h2>
              <span className="text-[10px] text-slate-500 font-bold">{targetImages.length} VECTORS_LOADED</span>
            </div>
            
            <Card className="bg-[#0A1120] border-slate-800 flex-1 flex flex-col min-h-0 shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-800 bg-slate-900/20">
                <label className="flex items-center justify-center gap-3 w-full py-4 border-2 border-dashed border-red-500/20 rounded-xl hover:bg-red-500/5 hover:border-red-500/40 transition-all cursor-pointer group">
                  <Upload className="h-4 w-4 text-red-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">Add Suspect Intel</span>
                  <input type="file" multiple accept="image/*" onChange={handleTargetUpload} className="hidden" />
                </label>
              </div>
              <CardContent className="p-4 overflow-y-auto custom-scrollbar flex-1">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  <AnimatePresence>
                    {targetImages.map((file, idx) => (
                      <motion.div 
                        key={`${file.name}-${idx}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative aspect-square rounded-lg border border-slate-800 overflow-hidden group bg-slate-950"
                      >
                        <img src={URL.createObjectURL(file)} className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 transition-all" alt="Target" />
                        <button onClick={() => removeTarget(idx)} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="h-3 w-3" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {targetImages.length === 0 && (
                    <div className="col-span-full h-32 flex flex-col items-center justify-center opacity-20 text-slate-500 border border-dashed border-slate-800 rounded-lg">
                      <Search className="h-8 w-8 mb-2" />
                      <p className="text-[8px] font-bold tracking-widest uppercase text-center px-4">Awaiting neural profile injection...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Column 2: Source Media */}
          <div className="flex flex-col min-h-0 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[11px] font-black tracking-[0.3em] text-cyan-400 uppercase flex items-center gap-2">
                <FileVideo className="h-4 w-4" /> 02. Archive Evidence
              </h2>
              <span className="text-[10px] text-slate-500 font-bold">{videoFiles.length} STREAMS_CACHED</span>
            </div>

            <Card className="bg-[#0A1120] border-slate-800 flex-1 flex flex-col min-h-0 shadow-2xl overflow-hidden">
               <div className="p-6 border-b border-slate-800 bg-slate-900/20">
                 <label className="flex items-center justify-center gap-3 w-full py-4 border-2 border-dashed border-cyan-500/20 rounded-xl hover:bg-cyan-500/5 hover:border-cyan-500/40 transition-all cursor-pointer group">
                  <Upload className="h-4 w-4 text-cyan-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">Uplink Source Footage</span>
                  <input type="file" multiple accept="video/*" onChange={handleVideoUpload} className="hidden" />
                </label>
              </div>
              <CardContent className="p-4 overflow-y-auto custom-scrollbar flex-1">
                 <div className="space-y-2">
                  <AnimatePresence>
                    {videoFiles.map((file, idx) => (
                      <motion.div 
                        key={`${file.name}-${idx}`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-slate-800 group hover:border-cyan-500/30"
                      >
                         <div className="flex items-center gap-3">
                           <div className="p-2 bg-cyan-500/10 rounded-md border border-cyan-500/20">
                             <Zap className="h-3 w-3 text-cyan-400" />
                           </div>
                           <p className="text-[10px] font-bold text-white truncate max-w-[180px] tracking-wider uppercase">{file.name}</p>
                         </div>
                         <button onClick={() => removeVideo(idx)} className="p-1 hover:text-red-500">
                           <X className="h-4 w-4" />
                         </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {videoFiles.length === 0 && (
                    <div className="h-32 flex flex-col items-center justify-center opacity-20 text-slate-500 border border-dashed border-slate-800 rounded-lg">
                      <Cpu className="h-8 w-8 mb-2" />
                      <p className="text-[8px] font-bold tracking-widest uppercase text-center px-4">Waiting for Forensic evidence Uplink...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Global Action Footer */}
        <div className="fixed bottom-8 left-0 right-0 p-8 flex justify-center pointer-events-none">
          <Button 
            onClick={handleInitiate}
            disabled={isProcessing || targetImages.length === 0 || videoFiles.length === 0}
            className={`pointer-events-auto w-full max-w-4xl h-16 rounded-full font-black tracking-[0.5em] uppercase shadow-2xl transition-all hover:scale-[1.02] ${
              targetImages.length > 0 && videoFiles.length > 0 
              ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-500/20' 
              : 'bg-slate-800 text-slate-600'
            }`}
          >
            {isProcessing ? (
              <div className="flex items-center gap-4">
                 <div className="h-5 w-5 border-2 border-white/20 border-t-white animate-spin rounded-full" />
                 INITIATING NEURAL GRID SCAN...
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5" />
                INITIATE FORENSIC NEURAL SCREENING
              </div>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
