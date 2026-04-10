import React, { useState, useEffect, useCallback } from 'react';
import { cameraAPI } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { LiveCameraMonitoring } from './LiveCameraMonitoring';
import { motion } from 'motion/react';
import { Shield, Camera, LogOut, Play, Wifi, WifiOff, ChevronRight, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface GeneralDashboardProps {
  onBack: () => void;
}

export function GeneralDashboard({ onBack }: GeneralDashboardProps) {
  const { user } = useAuth();
  const [cameras, setCameras] = useState<any[]>([]);
  const [isLoadingCams, setIsLoadingCams] = useState(true);
  const [launching, setLaunching] = useState(false);

  const fetchCameras = useCallback(async () => {
    setIsLoadingCams(true);
    try {
      const res = await cameraAPI.getCameras();
      setCameras(res.data.cameras || []);
    } catch {
      // Backend unreachable — gracefully show empty state
      setCameras([]);
    }
    setIsLoadingCams(false);
  }, []);

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  const handleDeleteCamera = async (id: string, name: string) => {
    if (id === 'default-1') return;
    try {
      await cameraAPI.deleteCamera(id);
      toast.success(`Node "${name}" removed successfully`);
      fetchCameras();
    } catch {
      toast.error('Failed to remove camera node');
    }
  };

  const liveCameras = cameras.length > 0
    ? cameras.map(c => ({ id: c._id, name: c.name, type: c.type || 'ip', url: c.streamUrl }))
    : [{ id: 'default-1', name: 'General Surveillance Node', type: 'ip', url: '' }];

  if (launching) {
    return (
      <LiveCameraMonitoring
        cameraType="ip"
        cameras={liveCameras}
        onBack={() => setLaunching(false)}
        onComplete={() => setLaunching(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050B14] font-mono text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-emerald-900/40 bg-[#080F1A] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-emerald-400" />
          <div>
            <h1 className="text-emerald-400 font-bold tracking-widest text-sm uppercase">NSG General Surveillance</h1>
            <p className="text-gray-500 text-xs tracking-wider">Welcome, {user?.name || 'Operator'}</p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-gray-500 hover:text-red-400 transition-colors border border-gray-700 hover:border-red-800 px-3 py-1.5 rounded"
        >
          <LogOut className="h-3.5 w-3.5" /> LOGOUT
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 p-6 flex flex-col gap-6">
        {/* Status banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-800/40 bg-emerald-900/10 p-4 flex items-center gap-4"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <p className="text-emerald-400 text-xs font-bold tracking-widest uppercase">System Online</p>
            <p className="text-gray-500 text-xs mt-0.5">
              {cameras.length} camera node{cameras.length !== 1 ? 's' : ''} registered
              {isLoadingCams ? ' — loading…' : ''}
            </p>
          </div>
        </motion.div>

        {/* Camera list */}
        <div>
          <p className="text-xs text-gray-500 tracking-widest uppercase mb-3">Available Camera Nodes</p>
          {isLoadingCams ? (
            <div className="flex items-center gap-3 text-gray-600 text-xs py-6">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-800" />
              Scanning network…
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {liveCameras.map((cam, i) => (
                <motion.div
                  key={cam.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-lg border border-emerald-900/30 bg-[#0A1120] p-4 flex items-center gap-3"
                >
                  <div className="p-2 rounded-lg bg-emerald-900/20 border border-emerald-800/30">
                    <Camera className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{cam.name}</p>
                    <p className="text-gray-500 text-xs uppercase tracking-wider">{cam.type}</p>
                  </div>
                  {cam.url ? (
                    <Wifi className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <WifiOff className="h-3.5 w-3.5 text-gray-600 shrink-0" />
                  )}
                  {cam.id !== 'default-1' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCamera(cam.id, cam.name);
                      }}
                      className="p-1.5 rounded-md hover:bg-red-900/20 text-gray-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Launch button */}
        <div className="flex justify-center pt-4">
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setLaunching(true)}
            className="flex items-center gap-3 px-8 py-4 rounded-xl font-bold tracking-widest text-sm uppercase transition-all"
            style={{
              background: 'linear-gradient(135deg, #065f46, #047857)',
              border: '1px solid rgba(52,211,153,0.3)',
              color: '#6ee7b7',
              boxShadow: '0 0 30px rgba(16,185,129,0.15)',
            }}
          >
            <Play className="h-4 w-4" />
            Launch Live Screening
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
