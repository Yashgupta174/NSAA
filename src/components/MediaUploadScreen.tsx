import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowLeft, Play, Upload, X, Shield, FileVideo, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface MediaUploadScreenProps {
  targetImages: File[];
  onBack: () => void;
  onComplete: (videos: File[]) => void;
}

export function MediaUploadScreen({ targetImages, onBack, onComplete }: MediaUploadScreenProps) {
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validVideos = files.filter(f => f.type.startsWith('video/'));
    
    if (validVideos.length > 0) {
      setVideoFiles((prev) => [...prev, ...validVideos]);
      toast.success(`${validVideos.length} tactical video(s) added to analysis queue`);
    } else if (files.length > 0) {
      toast.error('Invalid file format. Please upload video files only.');
    }
  };

  const removeVideo = (index: number) => {
    setVideoFiles((prev) => prev.filter((_, i) => i !== index));
    toast.info('Video removed from queue');
  };

  const handleProceed = async () => {
    if (videoFiles.length === 0) {
      toast.error('Please upload at least one recorded operational video');
      return;
    }

    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    onComplete(videoFiles);
  };

  return (
    <div className="min-h-screen bg-[#050B14] relative overflow-hidden p-6 font-mono text-white">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(0,200,255,0.05),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-white/10 text-white transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/30 backdrop-blur-md">
                <FileVideo className="h-7 w-7 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-widest text-cyan-100 italic uppercase">Forensic Evidence Upload</h1>
                <p className="text-gray-500 text-xs tracking-wider">ARCHIVED OPERATIONAL FOOTAGE SCAN</p>
              </div>
            </div>
          </div>
          <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold px-4 py-1.5 rounded-md">
            OPERATIONAL PHASE 3
          </Badge>
        </motion.div>

        {/* Intelligence Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-md p-4 flex items-center gap-4">
                <div className="p-3 bg-red-500/10 rounded-lg">
                    <Shield className="h-5 w-5 text-red-500" />
                </div>
                <div>
                    <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Target Profiles</p>
                    <p className="text-sm font-bold text-white">{targetImages.length} Vectors Loaded</p>
                </div>
            </Card>
            <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-md p-4 flex items-center gap-4">
                <div className="p-3 bg-cyan-500/10 rounded-lg">
                    <FileVideo className="h-5 w-5 text-cyan-400" />
                </div>
                <div>
                    <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Analysis Queue</p>
                    <p className="text-sm font-bold text-white">{videoFiles.length} Records</p>
                </div>
            </Card>
            <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-md p-4 flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                    <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Engine Ready</p>
                    <p className="text-sm font-bold text-white">Neural Scan v4.1</p>
                </div>
            </Card>
        </div>

        {/* Upload Logic */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-4">
                <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-xs text-gray-400 font-bold tracking-widest uppercase">Instruction Matrix</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-3 bg-cyan-500/5 rounded-lg border border-cyan-500/10 text-[11px] leading-relaxed text-gray-400">
                            Upload recorded surveillance or drone footage. The AI will perform multi-pass analysis to identify the suspect profiles uploaded in the previous step.
                        </div>
                        <ul className="space-y-2 text-[10px] text-gray-500 font-bold tracking-tighter uppercase">
                            <li className="flex items-center gap-2"><div className="w-1 h-1 bg-cyan-500" /> MAX FILE SIZE: 2GB</li>
                            <li className="flex items-center gap-2"><div className="w-1 h-1 bg-cyan-500" /> RECOMMENDED RESOLUTION: 1080P</li>
                            <li className="flex items-center gap-2"><div className="w-1 h-1 bg-cyan-500" /> FORMATS: MP4, AVI, MKV</li>
                        </ul>
                    </CardContent>
                </Card>

                <div className="p-6 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20 hover:bg-slate-800/30 transition-all cursor-pointer group text-center" onClick={() => (document.getElementById('video-upload') as HTMLInputElement).click()}>
                    <Upload className="h-10 w-10 text-cyan-800 mx-auto mb-3 group-hover:scale-110 group-hover:text-cyan-500 transition-all" />
                    <p className="text-[11px] font-bold text-gray-500 tracking-widest mb-1 group-hover:text-cyan-400">DRAG OPERATIONAL DATA</p>
                    <p className="text-[9px] text-slate-700">CLICK TO BROWSE FILESYSTEM</p>
                    <input id="video-upload" type="file" multiple accept="video/*" onChange={handleVideoUpload} className="hidden" />
                </div>
            </div>

            <div className="lg:col-span-8">
                <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-xl flex flex-col min-h-[450px]">
                    <CardHeader className="border-b border-slate-800/50 flex flex-row items-center justify-between">
                        <CardTitle className="text-xs text-cyan-400 font-bold tracking-widest uppercase">Current Analysis Cache</CardTitle>
                        <span className="text-[9px] text-slate-500">MEMORY_ALLOC: 4.2GB</span>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-4 max-h-[500px]">
                        <div className="space-y-3">
                            <AnimatePresence>
                                {videoFiles.map((file, idx) => (
                                    <motion.div
                                        key={`${file.name}-${idx}`}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-700 group hover:border-cyan-500/30 transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                                                <Play className="h-4 w-4 text-cyan-400 group-hover:scale-125 transition-transform" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white tracking-widest truncate max-w-[200px] mb-0.5">{file.name}</p>
                                                <p className="text-[9px] text-gray-500 uppercase">ARCHIVE_{idx.toString().padStart(3, '0')} • {(file.size / 1024 / 1024).toFixed(1)} MB</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-[10px] text-cyan-700 font-bold hidden group-hover:block animate-pulse">PENDING_SCAN...</div>
                                            <button 
                                                onClick={() => removeVideo(idx)}
                                                className="p-2 hover:bg-red-500/10 text-slate-600 hover:text-red-500 transition-colors"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {videoFiles.length === 0 && (
                                <div className="h-60 flex flex-col items-center justify-center text-slate-800 space-y-3">
                                    <FileVideo className="h-12 w-12 opacity-10" />
                                    <p className="text-[10px] font-bold tracking-[0.3em] uppercase opacity-20 text-center">No Data Streams<br/>Available in Cache</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                    {videoFiles.length > 0 && (
                        <div className="p-4 bg-slate-900/80 border-t border-slate-800">
                             <Button 
                                onClick={handleProceed}
                                disabled={isProcessing}
                                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold tracking-[0.2em] text-xs h-14 shadow-[0_0_30px_rgba(0,200,255,0.2)] transition-all rounded-xl"
                            >
                                {isProcessing ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        INJECTING DATA TO AI ENGINE...
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4" />
                                        INITIATE FORENSIC SCAN
                                    </div>
                                )}
                            </Button>
                        </div>
                    )}
                </Card>
            </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex justify-between items-center text-[10px] text-slate-700 uppercase font-bold border-t border-slate-800 pt-4">
            <div className="flex gap-4">
                <span>PARALLEL_CORE: 128</span>
                <span>LATENCY: 40MS</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-900">
                <AlertCircle className="h-3 w-3" /> PRE-ALPHA BIOMETRIC SCANNER v4.1
            </div>
        </div>
      </div>
    </div>
  );
}
