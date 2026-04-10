import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowLeft, Video, Archive, Play, Database, Shield, Upload, Camera, AlertTriangle, Activity, Crosshair } from 'lucide-react';
import { motion } from 'motion/react';
import { armyAPI } from '../lib/api';

interface CategorySelectionProps {
  category: 'general' | 'army';
  onBack: () => void;
  onModeSelect: (mode: 'live' | 'recorded') => void;
}

function useAnimatedCounter(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

export function CategorySelection({ onBack, onModeSelect }: CategorySelectionProps) {
  const [stats, setStats] = useState({ activeCameras: 8, activeAlerts: 4, threatLevel: 'ELEVATED' });
  const [statsLoaded, setStatsLoaded] = useState(false);

  useEffect(() => {
    armyAPI.getDashboard()
      .then(r => {
        const d = r.data?.data;
        if (d) setStats({ activeCameras: d.activeCameras, activeAlerts: d.activeAlerts, threatLevel: d.threatLevel });
      })
      .catch(() => {}) // use defaults on failure
      .finally(() => setStatsLoaded(true));
  }, []);

  const animCameras = useAnimatedCounter(stats.activeCameras);
  const animAlerts = useAnimatedCounter(stats.activeAlerts);

  const threatColor = stats.threatLevel === 'CRITICAL' ? '#ef4444'
    : stats.threatLevel === 'HIGH' ? '#f97316'
    : '#f59e0b';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 relative overflow-hidden flex flex-col justify-center items-center">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(239,68,68,0.2),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(249,115,22,0.2),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10 w-full">

        {/* ── Tactical Status Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 rounded-xl px-5 py-3 flex items-center gap-6 overflow-x-auto"
          style={{
            background: 'rgba(5,11,20,0.85)',
            border: '1px solid rgba(239,68,68,0.25)',
            backdropFilter: 'blur(10px)',
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {/* Threat Level */}
          <div className="flex items-center gap-2 shrink-0">
            <Crosshair className="h-3.5 w-3.5 shrink-0" style={{ color: threatColor }} />
            <span className="text-[10px] text-gray-500 tracking-widest">THREAT</span>
            <motion.span
              key={stats.threatLevel}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-[10px] font-bold px-2 py-0.5 rounded tracking-widest"
              style={{
                background: `${threatColor}20`,
                color: threatColor,
                border: `1px solid ${threatColor}40`,
              }}
            >
              {stats.threatLevel}
            </motion.span>
          </div>

          <div className="h-4 w-px bg-gray-700 shrink-0" />

          {/* Active Cameras */}
          <div className="flex items-center gap-2 shrink-0">
            <Camera className="h-3.5 w-3.5 text-green-400" />
            <span className="text-[10px] text-gray-500 tracking-widest">CAMERAS</span>
            <span className="text-[10px] font-bold text-green-400 tracking-widest">
              {statsLoaded ? animCameras : '—'} ACTIVE
            </span>
          </div>

          <div className="h-4 w-px bg-gray-700 shrink-0" />

          {/* Active Alerts */}
          <div className="flex items-center gap-2 shrink-0">
            <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            <span className="text-[10px] text-gray-500 tracking-widest">ALERTS</span>
            <span className={`text-[10px] font-bold tracking-widest ${stats.activeAlerts > 0 ? 'text-red-400' : 'text-gray-400'}`}>
              {statsLoaded ? animAlerts : '—'} ACTIVE
            </span>
          </div>

          <div className="h-4 w-px bg-gray-700 shrink-0" />

          {/* AI Status */}
          <div className="flex items-center gap-2 shrink-0">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-[10px] text-gray-500 tracking-widest">AI ENGINE</span>
            <span className="text-[10px] font-bold text-cyan-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 inline-block animate-pulse" />
              ONLINE
            </span>
          </div>

          <div className="flex-1" />
          <span className="text-[9px] text-gray-600 tracking-widest shrink-0">
            {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} IST
          </span>
        </motion.div>

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-12"
        >
          <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-red-500/20 text-white transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-4">
            <motion.div 
              className="p-4 bg-gradient-to-br from-red-500/20 to-red-600/30 rounded-2xl shadow-[0_0_20px_rgba(239,68,68,0.3)] border border-red-500/40"
              whileHover={{ scale: 1.05 }}
            >
              <Shield className="h-8 w-8 text-red-400" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-wide">Army Protocols</h1>
              <p className="text-red-200/80">Select operational mode for tactical surveillance</p>
            </div>
          </div>
          <Badge className="ml-auto bg-red-500/20 text-red-300 border border-red-500/30 py-1.5 px-4 text-sm tracking-wider">
            RESTRICTED ACCESS
          </Badge>
        </motion.div>

        {/* Mode Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Live Feed */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ y: -5, scale: 1.02 }}
          >
            <Card className="relative overflow-hidden border-2 border-red-500/30 hover:border-red-400 hover:shadow-[0_0_30px_rgba(239,68,68,0.3)] transition-all duration-500 cursor-pointer group h-full bg-gray-900/60 backdrop-blur-xl py-6">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-orange-500/15 opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
              <motion.div
                className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
              />
              <CardHeader className="text-center relative z-10 pb-4">
                <motion.div 
                  className="mx-auto mb-6 p-6 bg-gray-800/80 rounded-full shadow-lg group-hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all duration-300 border border-red-500/20"
                >
                  <Video className="h-14 w-14 text-red-400" />
                </motion.div>
                <CardTitle className="text-2xl mb-3 text-white font-bold tracking-tight">Live Operation</CardTitle>
                <p className="text-base text-red-200/80 leading-relaxed max-w-xs mx-auto">
                  Connect active camera feeds for real-time tactical screening and alerts.
                </p>
              </CardHeader>
              <CardContent className="relative z-10 px-8">
                <div className="space-y-4 mb-8 bg-gray-900/50 p-6 rounded-2xl border border-gray-700/50">
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-red-100 transition-colors">
                    <div className="bg-red-500/20 p-2 rounded-lg">
                      <Camera className="h-5 w-5 text-red-400" />
                    </div>
                    <span>Multi-camera C2 surveillance grid</span>
                  </motion.div>
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-red-100 transition-colors">
                    <div className="bg-red-500/20 p-2 rounded-lg">
                      <Play className="h-5 w-5 text-red-400" />
                    </div>
                    <span>AI threat detection + real-time alerts</span>
                  </motion.div>
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-red-100 transition-colors">
                    <div className="bg-red-500/20 p-2 rounded-lg">
                      <Activity className="h-5 w-5 text-red-400" />
                    </div>
                    <span>Tactical map + sensor/drone feeds</span>
                  </motion.div>
                </div>
                <Button 
                  className="w-full h-14 text-lg bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all duration-300 rounded-xl"
                  onClick={() => onModeSelect('live')}
                >
                  Initiate Live Feed
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recorded Analysis */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ y: -5, scale: 1.02 }}
          >
            <Card className="relative overflow-hidden border-2 border-orange-500/30 hover:border-orange-400 hover:shadow-[0_0_30px_rgba(249,115,22,0.3)] transition-all duration-500 cursor-pointer group h-full bg-gray-900/60 backdrop-blur-xl py-6">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-yellow-500/15 opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
              <motion.div
                className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-yellow-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
              />
              <CardHeader className="text-center relative z-10 pb-4">
                <motion.div 
                  className="mx-auto mb-6 p-6 bg-gray-800/80 rounded-full shadow-lg group-hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 border border-orange-500/20"
                >
                  <Archive className="h-14 w-14 text-orange-400" />
                </motion.div>
                <CardTitle className="text-2xl mb-3 text-white font-bold tracking-tight">Post-Action Analysis</CardTitle>
                <p className="text-base text-orange-200/80 leading-relaxed max-w-xs mx-auto">
                  Upload recorded operational footage for forensic deep-analysis and screening.
                </p>
              </CardHeader>
              <CardContent className="relative z-10 px-8">
                <div className="space-y-4 mb-8 bg-gray-900/50 p-6 rounded-2xl border border-gray-700/50">
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-orange-100 transition-colors">
                    <div className="bg-orange-500/20 p-2 rounded-lg">
                      <Upload className="h-5 w-5 text-orange-400" />
                    </div>
                    <span>Drag-and-drop video upload</span>
                  </motion.div>
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-orange-100 transition-colors">
                    <div className="bg-orange-500/20 p-2 rounded-lg">
                      <Database className="h-5 w-5 text-orange-400" />
                    </div>
                    <span>Forensic AI — face, weapon, movement</span>
                  </motion.div>
                  <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-orange-100 transition-colors">
                    <div className="bg-orange-500/20 p-2 rounded-lg">
                      <Crosshair className="h-5 w-5 text-orange-400" />
                    </div>
                    <span>Risk gauge + intelligence report</span>
                  </motion.div>
                </div>
                <Button 
                  className="w-full h-14 text-lg bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 rounded-xl"
                  onClick={() => onModeSelect('recorded')}
                >
                  Upload Footage
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}