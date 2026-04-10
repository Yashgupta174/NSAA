import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { ArrowLeft, ShieldCheck, Wifi, WifiOff, MapPin, Plus, Trash2, Video, Globe, Smartphone, Camera, MonitorPlay, Radio, Plane } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { cameraAPI } from '../lib/api';

interface CameraConnectionSetupProps {
  cameraType: 'webcam' | 'ip' | 'rtsp' | 'drone' | 'phone';
  onBack: () => void;
  onComplete: (cameras: ConnectedCamera[]) => void;
}

interface ConnectedCamera {
  id: string;
  name: string;
  type: string;
  ip?: string;
  location: string;
  streamUrl?: string;
  status: 'connected' | 'disconnected' | 'connecting';
  threatLevel?: 'low' | 'medium' | 'high' | 'critical';
}

const cameraTypeConfig = {
  webcam: { title: 'WEBCAM_INIT', icon: Camera, desc: 'Initialize standard USB/Integrated optical sensor' },
  ip: { title: 'IP_NODE_LINK', icon: MonitorPlay, desc: 'Synchronize with network-based surveillance node' },
  rtsp: { title: 'RTSP_PROTOCOL', icon: Radio, desc: 'Establish real-time stream protocol tunnel' },
  drone: { title: 'AERIAL_DRONE_FEED', icon: Plane, desc: 'Link to UAV tactical reconnaissance system' },
  phone: { title: 'MOBILE_OSINT_NODE', icon: Smartphone, desc: 'Convert decrypted mobile stream to surveillance node' },
};

export function CameraConnectionSetup({ cameraType, onBack, onComplete }: CameraConnectionSetupProps) {
  const config = cameraTypeConfig[cameraType];
  const Icon = config.icon;

  const [cameras, setCameras] = useState<ConnectedCamera[]>([]);
  const [newCam, setNewCam] = useState({ name: '', location: '', streamUrl: '' });
  const [isProcessing, setIsProcessing] = useState(false);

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
        type: cameraType,
        streamUrl: newCam.streamUrl || 'DEVICE_INTERNAL'
      };

      const res = await cameraAPI.addCamera(payload);
      const added = res.data.camera;

      setCameras(prev => [...prev, {
        id: added._id,
        name: added.name,
        location: added.location,
        type: added.type,
        status: 'connected',
        threatLevel: added.threatLevel || 'low'
      }]);

      setNewCam({ name: '', location: '', streamUrl: '' });
      toast.success(`Node ${added.name} synchronized to grid`);
    } catch (err) {
      toast.error('Failed to register tactical node');
    }
    setIsProcessing(false);
  };

  const handleRemoveCamera = async (id: string, name: string) => {
    try {
      await cameraAPI.deleteCamera(id);
      setCameras(prev => prev.filter(c => c.id !== id));
      toast.info(`Node ${name} decommissioned`);
    } catch {
      toast.error('Decommissioning failed');
    }
  };

  const handleProceed = async () => {
    if (cameras.length === 0) {
      toast.error('At least one active node required for screening');
      return;
    }
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 1200));
    onComplete(cameras);
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] relative overflow-hidden font-sans flex flex-col text-[#E5E7EB]">
      {/* Topology Background */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="w-full h-full" style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Top Bar - Admin Style */}
      <div className="relative z-10 flex flex-shrink-0 items-center justify-between px-6 py-4 border-b border-[#22C55E]/10 bg-[#0B0F14]">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="p-2 text-[#22C55E] hover:bg-[#22C55E]/10 border border-[#22C55E]/20">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#22C55E]/10 rounded-sm flex items-center justify-center border border-[#22C55E]/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
              <Icon className="h-5 w-5 text-[#22C55E]" />
            </div>
            <div>
              <h1 className="font-military text-lg font-bold tracking-widest text-[#E5E7EB] uppercase">{config.title}</h1>
              <p className="text-[#9CA3AF] text-[10px] font-bold tracking-wider uppercase">{config.desc}</p>
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4">
             <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-[#22C55E] tracking-[0.2em] uppercase">Security Clearance</span>
                <span className="text-[9px] text-[#9CA3AF] uppercase">Level 4 Tactical Operative</span>
             </div>
             <div className="h-8 w-[1px] bg-[#22C55E]/20" />
             <Badge className="bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30 text-[10px] font-bold tracking-widest px-3 py-1 rounded-sm">
                NODE_SETUP_ACTIVE
             </Badge>
        </div>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto p-6 lg:p-10">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Registration Side */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="bg-[#111827] border-[#22C55E]/20 rounded-sm shadow-xl">
                <CardHeader className="py-4 border-b border-[#22C55E]/20 bg-[#22C55E]/5">
                  <CardTitle className="text-[#E5E7EB] text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#22C55E]" /> Register Tactical Node
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-5">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-[#9CA3AF] text-[10px] uppercase font-bold tracking-[0.2em] mb-2 block">Node Identifier</Label>
                      <Input 
                        placeholder="e.g. ALPHA-SEC-1" 
                        value={newCam.name}
                        onChange={e => setNewCam(p => ({ ...p, name: e.target.value }))}
                        className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-gray-700 h-11 rounded-sm focus-visible:ring-[#22C55E] font-mono text-sm" 
                      />
                    </div>
                    <div>
                      <Label className="text-[#9CA3AF] text-[10px] uppercase font-bold tracking-[0.2em] mb-2 block">Sector / Location</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-gray-700" />
                        <Input 
                          placeholder="e.g. North Gate Perimeter" 
                          value={newCam.location}
                          onChange={e => setNewCam(p => ({ ...p, location: e.target.value }))}
                          className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-gray-700 h-11 rounded-sm pl-10 focus-visible:ring-[#22C55E] font-mono text-sm" 
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[#9CA3AF] text-[10px] uppercase font-bold tracking-[0.2em] mb-2 block">Network Stream Source</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3.5 h-4 w-4 text-gray-700" />
                        <Input 
                          placeholder={cameraType === 'phone' || cameraType === 'webcam' ? "Leave empty for LOCAL_HARDWARE" : "e.g. 192.168.1.1 or RTSP URL"} 
                          value={newCam.streamUrl}
                          onChange={e => setNewCam(p => ({ ...p, streamUrl: e.target.value }))}
                          className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-gray-700 h-11 rounded-sm pl-10 focus-visible:ring-[#22C55E] font-mono text-sm" 
                        />
                      </div>
                      <p className="text-[9px] text-gray-500 mt-2 italic uppercase tracking-wider">
                        {cameraType === 'phone' || cameraType === 'webcam' 
                          ? "Using internal device sensor if source is blank" 
                          : "Enter the IP or RTSP address of the tactical drone/IP node"}
                      </p>
                    </div>
                  </div>

                  <Button 
                    onClick={handleAddCamera} 
                    disabled={isProcessing}
                    className="w-full bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30 rounded-sm font-bold tracking-[0.3em] uppercase h-12 transition-all shadow-[0_0_20px_rgba(34,197,94,0.05)]"
                  >
                    {isProcessing ? (
                      <div className="animate-spin h-4 w-4 border-2 border-[#22C55E] border-t-transparent rounded-full" />
                    ) : (
                      <>INITIALIZE LINK</>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <div className="p-4 rounded-sm border border-amber-500/20 bg-amber-500/5">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 bg-amber-500/10 rounded-sm">
                    <ShieldCheck className="h-4 w-4 text-amber-500" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-amber-500 tracking-widest uppercase mb-1">Tactical Directive</h4>
                    <p className="text-[9px] text-gray-500 leading-relaxed uppercase">Verify all encryption handshakes before proceeding. Linked nodes will be accessible to the AI Neural Engine for real-time target identification.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* List Side */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold text-[#E5E7EB] tracking-[0.3em] uppercase flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-[#22C55E] rounded-full animate-pulse" /> Grid Synchronization Status
                </h2>
                <span className="text-[10px] text-gray-500 font-mono">{cameras.length} NODES_ONLINE</span>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence mode="popLayout">
                  {cameras.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 bg-[#111827]/50 border border-[#22C55E]/5 rounded-sm">
                        <div className="p-4 bg-[#0B0F14] rounded-full border border-gray-800 mb-4 opacity-20">
                            <Video className="h-10 w-10 text-gray-500" />
                        </div>
                        <p className="text-[10px] font-bold text-gray-700 tracking-[0.4em] uppercase">No active tactical nodes</p>
                    </motion.div>
                  ) : (
                    cameras.map(cam => (
                      <motion.div 
                        key={cam.id} 
                        initial={{ opacity: 0, x: 20 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-[#111827] border border-[#22C55E]/10 hover:border-[#22C55E]/30 transition-all rounded-sm p-4 flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-sm flex items-center justify-center border transition-colors ${cam.status === 'connected' ? 'bg-[#22C55E]/10 border-[#22C55E]/30' : 'bg-red-500/10 border-red-500/30'}`}>
                            {cam.status === 'connected' ? <Wifi className="h-5 w-5 text-[#22C55E]" /> : <WifiOff className="h-5 w-5 text-red-500" />}
                          </div>
                          <div>
                            <p className="text-[#E5E7EB] font-bold text-sm tracking-widest uppercase mb-1">{cam.name}</p>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] text-gray-500 font-bold tracking-wider flex items-center gap-1.5 uppercase">
                                <MapPin className="h-3 w-3 text-[#22C55E]/60" /> {cam.location}
                              </span>
                              <Badge className="text-[8px] bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30 px-1.5 rounded-sm">PROTO_{cam.type.toUpperCase()}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="text-right hidden sm:block">
                              <div className="text-[8px] font-bold text-[#9CA3AF] tracking-widest uppercase mb-1">Neural Threat Load</div>
                              <Badge className={`text-[8px] font-bold tracking-widest px-2 py-0.5 rounded-sm border ${
                                cam.threatLevel === 'critical' ? 'bg-red-500/20 text-red-500 border-red-500/40' :
                                cam.threatLevel === 'high' ? 'bg-orange-500/20 text-orange-500 border-orange-500/40' :
                                'bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/40'
                              }`}>
                                {cam.threatLevel?.toUpperCase() || 'LOW_YIELD'}
                              </Badge>
                           </div>
                           <Button size="sm" onClick={() => handleRemoveCamera(cam.id, cam.name)} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/30 h-9 w-9 p-0 rounded-sm">
                             <Trash2 className="h-4 w-4" />
                           </Button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>

              {cameras.length > 0 && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-6">
                    <Button 
                      onClick={handleProceed}
                      disabled={isProcessing}
                      className="w-full bg-[#22C55E] hover:bg-[#1DA851] text-black font-black tracking-[0.4em] uppercase h-14 rounded-sm shadow-[0_0_30px_rgba(34,197,94,0.15)] transition-all"
                    >
                      {isProcessing ? (
                        <div className="flex items-center gap-3">
                            <div className="animate-spin h-5 w-5 border-2 border-black border-t-transparent rounded-full" />
                            CALIBRATING GRID...
                        </div>
                      ) : (
                        <>COMMIT NODES & INITIATE SCAN</>
                      )}
                    </Button>
                    <p className="text-center text-[9px] text-gray-600 mt-4 tracking-[0.2em] font-bold uppercase">Clicking commit triggers system-wide biometric synchronization</p>
                 </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid Status Footer */}
      <div className="relative z-10 px-6 py-3 border-t border-[#22C55E]/10 bg-[#0B0F14] flex flex-wrap justify-between items-center gap-4">
        <div className="flex gap-6">
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-[#22C55E] rounded-full" />
              <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">Latency: 12ms</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-[#22C55E] rounded-full" />
              <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">Encryption: AES-256</span>
           </div>
        </div>
        <div className="text-[9px] font-black text-[#22C55E]/40 tracking-[0.5em] uppercase animate-pulse">
            System Node Setup Phase 01 // Grid: 14.12.0
        </div>
      </div>
    </div>
  );
}
