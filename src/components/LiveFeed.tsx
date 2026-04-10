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
  const normalizedType = type?.toLowerCase().trim();
  const normalizedUrl = url?.trim();
  
  const isLocalDevice = (normalizedType === 'phone' || normalizedType === 'webcam' || normalizedType === 'fixed') && 
    (!normalizedUrl || normalizedUrl === 'DEVICE_INTERNAL' || normalizedUrl === '');

  useEffect(() => {
    console.group(`LiveFeed Diagnosis [Node: ${normalizedType}]`);
    console.log('Type:', normalizedType);
    console.log('URL:', normalizedUrl);
    console.log('IsLocalDevice:', isLocalDevice);
    console.log('Secure Context:', window.isSecureContext);
    console.groupEnd();

    if (isLocalDevice) {
      startLocalCamera();
    } else {
      stopLocalCamera();
    }

    return () => {
      stopLocalCamera();
    };
  }, [url, type, isLocalDevice]);

  // Sync stream to video element
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => console.warn("Auto-play prevented:", e));
    }
  }, [stream]);

  const startLocalCamera = async () => {
    setIsLoading(true);
    setError(null);

    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      console.error('SECURE CONTEXT REQUIRED: Camera access is blocked by the browser on non-HTTPS origins.');
      setError('PROTOCOL_ERROR: HTTPS REQUIRED');
      setIsLoading(false);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('API_UNSUPPORTED');
      setIsLoading(false);
      return;
    }

    try {
      stopLocalCamera();

      const constraints = {
        video: { 
          facingMode: normalizedType === 'phone' ? { ideal: 'environment' } : { ideal: 'user' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: false
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      onStreamStarted?.(mediaStream);
    } catch (err: any) {
      console.error('Handshake Failure:', err);
      let errorMsg = 'UPLINK_FAULT';
      if (err.name === 'NotAllowedError') errorMsg = 'ACCESS_DENIED';
      if (err.name === 'NotFoundError') errorMsg = 'HARDWARE_ABSENT';
      if (err.name === 'NotReadableError') errorMsg = 'HARDWARE_IN_USE';
      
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
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  return (
    <div className={`relative w-full h-full bg-[#0A0F1C] overflow-hidden ${className}`}>
      {isLocalDevice ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover opacity-100 mix-blend-screen"
          />
          
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-xl z-50 p-6 text-center border border-red-500/30"
              >
                <div className="p-4 bg-red-500/10 rounded-full mb-4 border border-red-500/20">
                  <AlertTriangle className="h-10 w-10 text-red-500 animate-pulse" />
                </div>
                <h3 className="text-red-500 font-bold tracking-[0.4em] uppercase text-sm mb-2">Node Encryption Error</h3>
                <p className="text-red-400 font-mono text-[10px] uppercase mb-8 tracking-widest bg-red-950/30 px-4 py-2 rounded">{error}</p>
                
                {error.includes('HTTPS') && (
                  <p className="text-amber-500/70 text-[9px] uppercase tracking-widest mb-6 max-w-xs leading-relaxed">
                    Browser security protocols prevent camera access on non-secure connections. Please switch to HTTPS.
                  </p>
                )}

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    startLocalCamera();
                  }}
                  className="px-8 py-3 bg-red-500 text-white text-[10px] font-black tracking-[0.3em] uppercase hover:bg-red-600 transition-all rounded-sm shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                >
                  <RefreshCw className="h-4 w-4 mr-2 inline" /> Attempt Re-Sync
                </button>
              </motion.div>
            )}

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-[#050B14]/80 backdrop-blur-sm z-40"
              >
                <div className="relative">
                  <div className="h-14 w-14 border-4 border-emerald-500/10 rounded-full" />
                  <div className="absolute inset-0 h-14 w-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <p className="mt-6 text-[10px] text-emerald-500 font-bold tracking-[0.5em] uppercase animate-pulse">Establishing Tactical Link...</p>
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
