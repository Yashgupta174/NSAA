import React from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from './ui/alert-dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AlertTriangle, Shield, MapPin, Clock, Camera, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ThreatAlertDialogProps {
  open: boolean;
  onClose: () => void;
  threat: {
    type: string;
    confidence: number;
    time: string;
    camera: string;
  };
}

export function ThreatAlertDialog({ open, onClose, threat }: ThreatAlertDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md bg-gradient-to-br from-red-950 via-red-900 to-red-950 border-2 border-red-500 shadow-2xl">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.2 }}
        >
          {/* Close Button - Top Right */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute top-3 right-3 text-red-300 hover:text-white hover:bg-red-500/20 z-50 rounded-full p-1.5"
          >
            <X className="h-5 w-5" />
          </Button>

          <AlertDialogHeader>
            <div className="flex items-start gap-3 mb-3 pr-8">
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                }}
                className="p-2 bg-red-500/20 rounded-lg border border-red-400"
              >
                <AlertTriangle className="h-6 w-6 text-red-400" />
              </motion.div>
              <div>
                <AlertDialogTitle className="text-xl text-white flex items-center gap-2">
                  THREAT DETECTED
                </AlertDialogTitle>
                <Badge className="bg-red-500 text-white animate-pulse mt-1 text-xs">CRITICAL ALERT</Badge>
              </div>
            </div>

            <AlertDialogDescription asChild>
              <div className="space-y-4">
                {/* Threat Details Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/30 rounded-lg p-3 border border-red-500/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="h-3 w-3 text-red-400" />
                      <span className="text-red-200 text-xs">Threat Type</span>
                    </div>
                    <p className="text-white text-sm font-semibold">{threat.type}</p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-3 border border-red-500/30">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-3 w-3 text-red-400" />
                      <span className="text-red-200 text-xs">Confidence</span>
                    </div>
                    <p className="text-white text-sm font-semibold">{threat.confidence}%</p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-3 border border-red-500/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-3 w-3 text-red-400" />
                      <span className="text-red-200 text-xs">Time</span>
                    </div>
                    <p className="text-white text-sm font-semibold">{threat.time}</p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-3 border border-red-500/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Camera className="h-3 w-3 text-red-400" />
                      <span className="text-red-200 text-xs">Camera</span>
                    </div>
                    <p className="text-white text-sm font-semibold truncate">{threat.camera}</p>
                  </div>
                </div>

                {/* Alert Message */}
                <div className="bg-red-500/20 rounded-lg p-3 border border-red-400">
                  <p className="text-red-100 text-sm font-medium mb-1">⚠️ Security Protocol Activated</p>
                  <p className="text-red-200 text-xs leading-relaxed">
                    Security threat identified. Personnel notified. Review footage and take action per protocol.
                  </p>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-4 gap-2 flex-row">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-red-400 text-red-300 hover:bg-red-500/10 text-sm"
            >
              Acknowledge
            </Button>
            <Button
              onClick={onClose}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm"
            >
              Take Action
            </Button>
          </AlertDialogFooter>
        </motion.div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
