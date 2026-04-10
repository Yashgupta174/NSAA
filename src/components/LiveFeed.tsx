import React, { useState, useEffect, useRef } from 'react';
import { Camera, CameraOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveFeedProps {
  url?: string;
  type: string;
  className?: string;
  onStreamStarted?: (stream: MediaStream) => void;
  onStreamError?: (err: any) => void;
}

/**
 * Tactical Live Feed Component
 * Handles local hardware cameras (Phone/Webcam) using MediaDevices API
 * and remote network streams as fallback.
 */
export function LiveFeed({ url, type, className = '', onStreamStarted, onStreamError }: LiveFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Determine if this node should use local hardware capture
  // Only use local capture if it's a phone/webcam AND no external URL is provided
  const isLocalDevice = (type === 'phone' || type === 'webcam') && (!url || url === 'DEVICE_INTERNAL');

  useEffect(() => {
    if (isLocalDevice) {
      startLocalCamera();
    } else {
      stopLocalCamera();
    }

    return () => {
      stopLocalCamera();
    };
  }, [url, type, isLocalDevice]);

  const startLocalCamera = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Release existing stream if any
      stopLocalCamera();

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          // Use 'environment' for phone-based surveillance, 'user' for webcam
          facingMode: type === 'phone' ? 'environment' : 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      onStreamStarted?.(mediaStream);
    } catch (err: any) {
      console.error('Camera access error:', err);
      let errorMsg = 'HARDWARE_FAULT';
      if (err.name === 'NotAllowedError') errorMsg = 'PERMISSION_DENIED';
      if (err.name === 'NotFoundError') errorMsg = 'NO_HARDWARE_FOUND';
      
      setError(errorMsg);
      onStreamError?.(err);
    } finally {
      setIsLoading(false);
    }
  };

  const stopLocalCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  return (
    <div className={`relative w-full h-full bg-black overflow-hidden ${className}`}>
      {isLocalDevice ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover opacity-80"
          />
          
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md z-30 p-6 text-center"
              >
                <div className="p-3 bg-red-500/10 rounded-full mb-4 border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                  <AlertTriangle className="h-8 w-8 text-red-500" />
                </div>
                <h3 className="text-red-500 font-bold tracking-[0.3em] uppercase text-xs mb-2">Node Sync Failure</h3>
                <p className="text-red-400/70 font-mono text-[10px] uppercase mb-6 tracking-widest">{error}</p>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    startLocalCamera();
                  }}
                  className="px-6 py-2.5 bg-red-500/10 border border-red-500/40 text-red-500 text-[10px] font-black tracking-[0.2em] uppercase hover:bg-red-500 hover:text-white transition-all rounded-sm"
                >
                  <RefreshCw className="h-3 w-3 mr-2 inline" /> Initialise Uplink
                </button>
              </motion.div>
            )}

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 z-20"
              >
                <div className="relative">
                  <div className="h-10 w-10 border-2 border-emerald-500/20 rounded-full" />
                  <div className="absolute inset-0 h-10 w-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <p className="mt-4 text-[9px] text-emerald-500 font-bold tracking-[0.4em] uppercase animate-pulse">Syncing Sensor...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tactical Overlays */}
          {!error && !isLoading && (
            <div className="absolute inset-0 pointer-events-none border border-emerald-500/10 z-10">
               <div className="absolute top-4 left-4 w-4 h-[1px] bg-emerald-500/40" />
               <div className="absolute top-4 left-4 h-4 w-[1px] bg-emerald-500/40" />
               <div className="absolute top-4 right-4 w-4 h-[1px] bg-emerald-500/40" />
               <div className="absolute top-4 right-4 h-4 w-[1px] bg-emerald-500/40" />
               <div className="absolute bottom-4 left-4 w-4 h-[1px] bg-emerald-500/40" />
               <div className="absolute bottom-4 left-4 h-4 w-[1px] bg-emerald-500/40" />
               <div className="absolute bottom-4 right-4 w-4 h-[1px] bg-emerald-500/40" />
               <div className="absolute bottom-4 right-4 h-4 w-[1px] bg-emerald-500/40" />
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full">
          {url ? (
            type === 'ip' || type === 'rtsp' || type === 'drone' ? (
              <video 
                src={url} 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover opacity-80" 
              />
            ) : (
              <img 
                src={url} 
                className="w-full h-full object-cover opacity-80" 
                alt="Camera Feed" 
              />
            )
          ) : (
             <div className="w-full h-full flex flex-col items-center justify-center bg-[#050B14]">
               <div className="p-4 rounded-full bg-slate-900/50 border border-slate-800 mb-4 opacity-20">
                 <CameraOff className="h-10 w-10 text-slate-500" />
               </div>
               <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-slate-600">No Signal Detected</p>
               <p className="text-[8px] uppercase tracking-widest text-slate-800 mt-1">Tactical node uplink inactive</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}
