import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowLeft, Target, Upload, X, CheckCircle, ImageIcon, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface TargetUploadScreenProps {
  onBack: () => void;
  onComplete: (images: File[]) => void;
}

export function TargetUploadScreen({ onBack, onComplete }: TargetUploadScreenProps) {
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setTargetImages((prev) => [...prev, ...files]);
      toast.success(`${files.length} suspect profile(s) added`);
    }
  };

  const removeImage = (index: number) => {
    setTargetImages((prev) => prev.filter((_, i) => i !== index));
    toast.info('Profile removed');
  };

  const handleProceed = async () => {
    if (targetImages.length === 0) {
      toast.error('Please upload at least one target suspect image');
      return;
    }

    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    onComplete(targetImages);
  };

  return (
    <div className="min-h-screen bg-[#050B14] relative overflow-hidden p-6 font-mono text-white">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(239,68,68,0.1),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.03] bg-[size:40px_40px]" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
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
              <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/30 backdrop-blur-md">
                <Target className="h-7 w-7 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-widest text-red-100 italic uppercase">Target Dataset Injection</h1>
                <p className="text-gray-500 text-xs tracking-wider">IDENTIFY TARGETS FOR NEURAL SCANNING</p>
              </div>
            </div>
          </div>
          <Badge className="bg-red-500/20 text-red-300 border border-red-500/30 font-bold px-4 py-1.5 rounded-md">
            OPERATIONAL PHASE 2
          </Badge>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8"
        >
          <Card className="bg-red-900/10 border border-red-500/20 backdrop-blur-xl">
            <CardContent className="p-6 flex items-start gap-4">
              <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
                <Search className="h-5 w-5 text-red-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-red-200 font-bold text-sm tracking-widest uppercase">Target Specifications</h3>
                <p className="text-gray-400 text-xs leading-relaxed">
                  Upload high-resolution facial or full-body profiles of the suspects. The AI Engine will cross-reference 
                  these vectors against all active surveillance nodes or recorded media streams. 
                  Multiple angles increase detection probability to &gt;94%.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Upload Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 bg-slate-900/50 border-slate-700/50 backdrop-blur-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-gray-400 font-bold tracking-widest uppercase">Source Media</CardTitle>
            </CardHeader>
            <CardContent>
              <label 
                className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 rounded-xl hover:border-red-500/50 transition-all cursor-pointer bg-slate-800/20 group h-48"
              >
                <div className="p-4 bg-slate-800 rounded-full mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="h-6 w-6 text-red-500" />
                </div>
                <span className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Upload Vectors</span>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />
              </label>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 bg-slate-900/50 border-slate-700/50 backdrop-blur-md min-h-[400px] flex flex-col">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-xs text-gray-400 font-bold tracking-widest uppercase">Subject Profiles ({targetImages.length})</CardTitle>
              {targetImages.length > 0 && (
                <button 
                  onClick={() => { setTargetImages([]); toast.info('System purged'); }}
                  className="text-[10px] text-red-500 hover:text-red-400 font-bold tracking-widest uppercase"
                >
                  Purge Data
                </button>
              )}
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto max-h-[450px]">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                <AnimatePresence>
                  {targetImages.map((file, idx) => (
                    <motion.div
                      key={`${file.name}-${idx}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative aspect-square rounded-lg border border-slate-700 overflow-hidden group bg-slate-800"
                    >
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt="Target Suspect" 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-red-900/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <button 
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 p-1 bg-black/60 rounded text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-1 left-1 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-bold text-red-400">
                        PTRN_{idx+1}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {targetImages.length === 0 && (
                  <div className="col-span-full h-40 flex flex-col items-center justify-center text-slate-700 border border-slate-800/50 border-dashed rounded-xl mt-4">
                    <ImageIcon className="h-10 w-10 mb-2 opacity-20" />
                    <p className="text-[10px] tracking-widest font-bold uppercase">No Suspect Profiles Loaded</p>
                  </div>
                )}
              </div>
            </CardContent>
            {targetImages.length > 0 && (
              <div className="p-4 border-t border-slate-700/50">
                <Button 
                  onClick={handleProceed}
                  disabled={isProcessing}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold tracking-widest text-xs h-12 shadow-[0_0_20px_rgba(239,68,68,0.25)] transition-all rounded-lg"
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      CALIBRATING NEURAL VECTORS...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      COMMIT TARGET DATASET
                    </div>
                  )}
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Tactical Footer */}
        <div className="mt-8 flex justify-between items-center text-[9px] text-slate-600 tracking-widest uppercase font-bold border-t border-slate-800 pt-4">
          <div className="flex gap-6">
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> BIT-DEPTH: 256-AES</span>
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> ENGINE: NSG-AI v4.1</span>
          </div>
          <div className="text-red-900/60 animate-pulse">
            CLASSIFIED - TACTICAL CLEARANCE REQUIRED
          </div>
        </div>
      </div>
    </div>
  );
}
