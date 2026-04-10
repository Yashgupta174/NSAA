import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import {
  Shield, Users, Camera, AlertTriangle, Activity,
  ShieldCheck, CheckCircle, Ban, Unlock, Plus, Trash2,
  RefreshCw, Eye, Zap, Bell, LogOut, Settings, ClipboardList,
  TrendingUp, UserCheck, UserX, Video, MapPin, Wifi, WifiOff, Focus, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { adminAPI, cameraAPI, alertAPI, targetAPI } from '../lib/api';

interface AdminDashboardProps {
  onBack: () => void;
}

type TabId = 'overview' | 'users' | 'cameras' | 'alerts' | 'ai-control' | 'logs';

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'ai-control', label: 'AI Control', icon: Zap },
  { id: 'logs', label: 'Logs', icon: ClipboardList },
];

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [cameras, setCameras] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [targets, setTargets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiSettings, setAiSettings] = useState({
    faceDetection: true,
    weaponDetection: true,
    motionDetection: true,
  });
  const [newCamera, setNewCamera] = useState({ name: '', location: '', type: 'ip', streamUrl: '' });
  const [alertFilter, setAlertFilter] = useState<'all' | 'active' | 'resolved'>('active');

  const fetchStats = useCallback(async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data.stats);
    } catch { /* suppress log on offline */ }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data.users || []);
    } catch { toast.error('Failed to load users'); setUsers([]); }
  }, []);

  const fetchCameras = useCallback(async () => {
    try {
      const res = await cameraAPI.getCameras();
      setCameras(res.data.cameras || []);
    } catch { toast.error('Failed to load cameras'); setCameras([]); }
  }, []);

  const fetchAlerts = useCallback(async () => {
    try {
      const params = alertFilter !== 'all' ? { status: alertFilter } : {};
      const res = await alertAPI.getAlerts(params);
      setAlerts(res.data.alerts || []);
    } catch { toast.error('Failed to load alerts'); setAlerts([]); }
  }, [alertFilter]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await adminAPI.getLogs();
      setLogs(res.data.logs || []);
    } catch { setLogs([]); }
  }, []);

  const fetchTargets = useCallback(async () => {
    try {
      const res = await targetAPI.getTargets();
      setTargets(res.data.targets || []);
    } catch { setTargets([]); }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'cameras') fetchCameras();
    if (activeTab === 'alerts') fetchAlerts();
    if (activeTab === 'logs') fetchLogs();
    if (activeTab === 'ai-control') fetchTargets();
  }, [activeTab, fetchUsers, fetchCameras, fetchAlerts, fetchLogs, fetchTargets]);
  useEffect(() => { if (activeTab === 'alerts') fetchAlerts(); }, [alertFilter, fetchAlerts]);

  // Poll alerts every 10s if active
  useEffect(() => {
    let id: NodeJS.Timeout;
    if (activeTab === 'alerts') {
      id = setInterval(fetchAlerts, 10000);
    }
    return () => clearInterval(id);
  }, [activeTab, fetchAlerts]);

  const handleUserAction = async (userId: string, action: string, name: string) => {
    setIsLoading(true);
    try {
      if (action === 'approve') await adminAPI.approveUser(userId);
      else if (action === 'reject') await adminAPI.rejectUser(userId);
      else if (action === 'block') await adminAPI.blockUser(userId);
      else if (action === 'unblock') await adminAPI.unblockUser(userId);
      toast.success(`${name} ${action} successful`);
      fetchUsers();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
    setIsLoading(false);
  };

  const handleAddCamera = async () => {
    if (!newCamera.name || !newCamera.location) { toast.error('Name and location are required'); return; }
    setIsLoading(true);
    try {
      await cameraAPI.addCamera(newCamera);
      toast.success('Camera added successfully');
      setNewCamera({ name: '', location: '', type: 'ip', streamUrl: '' });
      fetchCameras();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add camera');
    }
    setIsLoading(false);
  };

  const handleDeleteCamera = async (id: string, name: string) => {
    try {
      await cameraAPI.deleteCamera(id);
      toast.success(`Camera "${name}" deleted`);
      fetchCameras();
      fetchStats();
    } catch { toast.error('Failed to delete camera'); }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      await alertAPI.resolveAlert(id);
      toast.success('Alert marked as resolved');
      fetchAlerts();
      fetchStats();
    } catch { toast.error('Failed to resolve alert'); }
  };

  const getStatusColor = (status: string) => {
    if (status === 'active' || status === 'approved') return 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30';
    if (status === 'pending') return 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30';
    if (status === 'blocked') return 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30';
    return 'bg-[#9CA3AF]/10 text-[#9CA3AF] border-[#9CA3AF]/30';
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] relative overflow-hidden font-sans flex flex-col">
      {/* Background Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
        <div className="w-full h-full" style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '50px 50px' }} />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex flex-shrink-0 items-center justify-between px-6 py-4 border-b border-[#22C55E]/10 bg-[#0B0F14]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#22C55E]/10 rounded-lg flex items-center justify-center border border-[#22C55E]/30">
            <ShieldCheck className="h-5 w-5 text-[#22C55E]" />
          </div>
          <div>
            <h1 className="font-military text-lg font-bold text-[#E5E7EB] tracking-widest">ADMIN COMMAND CENTER</h1>
            <p className="text-[#9CA3AF] text-xs font-semibold tracking-wider uppercase">NSG Surveillance System • Full Control</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse mr-1.5" /> SYSTEM ONLINE
          </Badge>
          <Button variant="outline" size="sm" className="border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10 hover:text-[#EF4444] bg-transparent rounded-sm h-9 px-3 transition-colors" onClick={onBack}>
            <LogOut className="h-4 w-4 mr-1.5" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        
        {/* Sidebar Tabs */}
        <div className="w-60 border-r border-[#22C55E]/10 bg-[#0B0F14] p-3 flex flex-col gap-1.5 flex-shrink-0">
          <div className="text-[10px] text-[#9CA3AF] font-bold tracking-widest px-2 py-2 mb-2 uppercase">Core Modules</div>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-semibold tracking-wide transition-all duration-200 w-full text-left
                  ${isActive ? 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30' : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#111827] border border-transparent'}`}>
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#22C55E]' : 'text-[#9CA3AF]'}`} />
                {tab.label}
                {tab.id === 'alerts' && stats?.activeAlerts > 0 && (
                  <span className="ml-auto bg-[#EF4444] text-[#E5E7EB] text-[10px] font-bold rounded-sm px-1.5 py-0.5">
                    {stats.activeAlerts > 9 ? '9+' : stats.activeAlerts}
                  </span>
                )}
                {tab.id === 'users' && stats?.pendingUsers > 0 && (
                  <span className="ml-auto bg-[#F59E0B] text-white text-[10px] font-bold rounded-sm px-1.5 py-0.5">
                    {stats.pendingUsers}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main View Area */}
        <ScrollArea className="flex-1 bg-[#0B0F14] p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }}>

              {/* ── OVERVIEW ─────────────────────────────────────────── */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">System Overview</h2>
                    <Button size="sm" variant="outline" className="border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/10 hover:text-[#22C55E] bg-transparent rounded-sm" onClick={fetchStats}>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users, color: '#3B82F6', sub: `${stats?.pendingUsers ?? 0} pending` },
                      { label: 'Active Cameras', value: stats?.activeCameras ?? '—', icon: Camera, color: '#22C55E', sub: 'Operational' },
                      { label: 'Active Alerts', value: stats?.activeAlerts ?? '—', icon: AlertTriangle, color: '#EF4444', sub: `${stats?.totalAlerts ?? 0} total` },
                      { label: 'System Status', value: stats?.systemStatus ?? 'checking', icon: Activity, color: '#A855F7', sub: 'All services up' },
                    ].map((card) => {
                      const Icon = card.icon;
                      return (
                        <Card key={card.label} className="bg-[#111827] border border-[#22C55E]/10 rounded-sm">
                          <CardContent className="p-5 flex flex-col items-center text-center">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: `${card.color}20`, color: card.color }}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <p className="font-military text-3xl font-bold text-[#E5E7EB] tracking-widest">{card.value}</p>
                            <p className="text-[#E5E7EB] text-sm font-semibold tracking-wide uppercase mt-1">{card.label}</p>
                            <p className="text-[#9CA3AF] text-xs mt-1">{card.sub}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="bg-[#111827] border-[#22C55E]/10 rounded-sm">
                      <CardHeader className="border-b border-[#22C55E]/10 py-3">
                        <CardTitle className="text-[#E5E7EB] text-sm font-bold uppercase flex items-center gap-2"><Shield className="h-4 w-4 text-[#22C55E]" /> Quick Actions</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 space-y-3">
                        <Button className="w-full bg-[#111827] hover:bg-[#22C55E]/5 text-[#E5E7EB] border border-[#22C55E]/20 rounded-sm h-12 flex justify-start px-4 transition-colors" onClick={() => setActiveTab('users')}>
                          <UserCheck className="h-4 w-4 mr-3 text-[#3B82F6]" /> Review Pending Approvals
                          {stats?.pendingUsers > 0 && <Badge className="ml-auto bg-[#F59E0B] text-white rounded-sm text-xs border-0">{stats.pendingUsers}</Badge>}
                        </Button>
                        <Button className="w-full bg-[#111827] hover:bg-[#22C55E]/5 text-[#E5E7EB] border border-[#22C55E]/20 rounded-sm h-12 flex justify-start px-4 transition-colors" onClick={() => setActiveTab('alerts')}>
                          <Bell className="h-4 w-4 mr-3 text-[#EF4444]" /> View Active Alerts
                          {stats?.activeAlerts > 0 && <Badge className="ml-auto bg-[#EF4444] text-white rounded-sm text-xs border-0">{stats.activeAlerts}</Badge>}
                        </Button>
                        <Button className="w-full bg-[#111827] hover:bg-[#22C55E]/5 text-[#E5E7EB] border border-[#22C55E]/20 rounded-sm h-12 flex justify-start px-4 transition-colors" onClick={() => setActiveTab('cameras')}>
                          <Video className="h-4 w-4 mr-3 text-[#22C55E]" /> Manage Camera Feeds
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="bg-[#111827] border-[#22C55E]/10 rounded-sm">
                      <CardHeader className="border-b border-[#22C55E]/10 py-3">
                        <CardTitle className="text-[#E5E7EB] text-sm font-bold uppercase flex items-center gap-2"><Zap className="h-4 w-4 text-[#F59E0B]" /> AI Analytics Engine</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 space-y-4">
                        {[
                          { label: 'Face Recognition', key: 'faceDetection' },
                          { label: 'Weapon Detection', key: 'weaponDetection' },
                          { label: 'Motion Tracking', key: 'motionDetection' },
                        ].map(item => (
                          <div key={item.key} className="flex items-center justify-between p-2 rounded-sm bg-[#0B0F14] border border-[#22C55E]/5">
                            <span className="text-[#E5E7EB] text-xs font-semibold uppercase">{item.label}</span>
                            <Badge className={`rounded-sm text-[10px] font-bold tracking-widest ${aiSettings[item.key as keyof typeof aiSettings]
                              ? 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30'
                              : 'bg-[#9CA3AF]/10 text-[#9CA3AF] border border-[#9CA3AF]/20'}`}>
                              {aiSettings[item.key as keyof typeof aiSettings] ? 'ACTIVE' : 'OFFLINE'}
                            </Badge>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* ── USERS ─────────────────────────────────────────────── */}
              {activeTab === 'users' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">User Directory</h2>
                    <Button size="sm" variant="outline" className="border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/10 bg-transparent rounded-sm" onClick={fetchUsers}>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
                    </Button>
                  </div>
                  <div className="flex flex-col gap-3">
                    {users.length === 0 ? (
                      <div className="flex flex-col items-center justify-center p-12 text-[#9CA3AF] border border-[#22C55E]/10 bg-[#111827] rounded-sm">
                        <Users className="h-10 w-10 mb-3 opacity-50" />
                        <h3 className="font-bold tracking-widest uppercase text-[#E5E7EB]">SYSTEM EMPTY</h3>
                        <p className="text-xs mt-1">No users are currently registered in the system.</p>
                      </div>
                    ) : users.map(user => (
                      <motion.div key={user._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className="bg-[#111827] border border-[#22C55E]/10 hover:border-[#22C55E]/30 transition-colors rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`w-10 h-10 rounded-sm flex items-center justify-center text-sm font-bold border flex-shrink-0
                            ${user.role === 'army' ? 'bg-[#EF4444]/10 border-[#EF4444]/20 text-[#EF4444]' : 'bg-[#3B82F6]/10 border-[#3B82F6]/20 text-[#3B82F6]'}`}>
                            {user.name[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[#E5E7EB] font-bold text-sm truncate tracking-wide">{user.name}</p>
                            <p className="text-[#9CA3AF] text-xs truncate mb-1.5">{user.email}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={`text-[9px] uppercase font-bold tracking-widest rounded-sm ${user.role === 'army' ? 'bg-[#EF4444]/10 text-[#EF4444] border-0' : 'bg-[#3B82F6]/10 text-[#3B82F6] border-0'}`}>
                                {user.role}
                              </Badge>
                              <Badge className={`text-[9px] uppercase font-bold tracking-widest rounded-sm border ${getStatusColor(user.status)}`}>{user.status}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {user.status === 'pending' && (
                            <>
                              <Button size="sm" onClick={() => handleUserAction(user._id, 'approve', user.name)} disabled={isLoading}
                                className="bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30 h-8 px-3 rounded-sm font-bold">
                                <UserCheck className="h-3.5 w-3.5 mr-1" /> Approve
                              </Button>
                              <Button size="sm" onClick={() => handleUserAction(user._id, 'reject', user.name)} disabled={isLoading}
                                className="bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 h-8 px-3 rounded-sm font-bold">
                                <UserX className="h-3.5 w-3.5 mr-1" /> Reject
                              </Button>
                            </>
                          )}
                          {(user.status === 'active' || user.status === 'approved') && (
                            <Button size="sm" onClick={() => handleUserAction(user._id, 'block', user.name)} disabled={isLoading}
                              className="bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 h-8 px-3 rounded-sm font-bold">
                              <Ban className="h-3.5 w-3.5 mr-1" /> Block
                            </Button>
                          )}
                          {user.status === 'blocked' && (
                            <Button size="sm" onClick={() => handleUserAction(user._id, 'unblock', user.name)} disabled={isLoading}
                              className="bg-[#3B82F6]/10 hover:bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/30 h-8 px-3 rounded-sm font-bold">
                              <Unlock className="h-3.5 w-3.5 mr-1" /> Unblock
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── CAMERAS ───────────────────────────────────────────── */}
              {activeTab === 'cameras' && (
                <div className="space-y-4">
                  <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">Camera Operations</h2>

                  <Card className="bg-[#111827] border-[#22C55E]/20 rounded-sm">
                    <CardHeader className="py-3 border-b border-[#22C55E]/20">
                      <CardTitle className="text-[#E5E7EB] text-xs font-bold uppercase tracking-widest flex items-center gap-2"><Plus className="h-4 w-4 text-[#22C55E]" /> Register Node</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <Label className="text-[#E5E7EB] text-xs uppercase font-bold tracking-wider mb-2 block">Node Identifier</Label>
                          <Input placeholder="E.g. CAM-ALPHA" value={newCamera.name} onChange={e => setNewCamera(p => ({ ...p, name: e.target.value }))}
                            className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-[#9CA3AF] h-10 rounded-sm focus-visible:ring-[#22C55E]" />
                        </div>
                        <div>
                          <Label className="text-[#E5E7EB] text-xs uppercase font-bold tracking-wider mb-2 block">Sector / Location</Label>
                          <Input placeholder="E.g. Sector 4 Gate" value={newCamera.location} onChange={e => setNewCamera(p => ({ ...p, location: e.target.value }))}
                            className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-[#9CA3AF] h-10 rounded-sm focus-visible:ring-[#22C55E]" />
                        </div>
                        <div>
                          <Label className="text-[#E5E7EB] text-xs uppercase font-bold tracking-wider mb-2 block">Protocol</Label>
                          <select value={newCamera.type} onChange={e => setNewCamera(p => ({ ...p, type: e.target.value }))}
                            className="w-full bg-[#0B0F14] border border-[#22C55E]/20 text-[#E5E7EB] rounded-sm h-10 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#22C55E]">
                            {['ip', 'rtsp', 'webcam', 'drone', 'fixed', 'phone'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                          </select>
                        </div>
                        <div>
                          <Label className="text-[#E5E7EB] text-xs uppercase font-bold tracking-wider mb-2 block">Stream URL (Optional)</Label>
                          <Input placeholder="E.g. https://demo.mp4" value={newCamera.streamUrl} onChange={e => setNewCamera(p => ({ ...p, streamUrl: e.target.value }))}
                            className="bg-[#0B0F14] border-[#22C55E]/20 text-[#E5E7EB] placeholder:text-[#9CA3AF] h-10 rounded-sm focus-visible:ring-[#22C55E]" />
                        </div>
                      </div>
                      <Button onClick={handleAddCamera} disabled={isLoading} className="bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30 rounded-sm font-bold tracking-widest uppercase">
                        <Plus className="h-4 w-4 mr-1.5" /> Initialize
                      </Button>
                    </CardContent>
                  </Card>

                  <div className="flex flex-col gap-3 mt-4">
                    {cameras.map(cam => (
                      <motion.div key={cam._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="bg-[#111827] border border-[#22C55E]/10 rounded-sm p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-sm flex items-center justify-center border ${cam.isActive ? 'bg-[#22C55E]/10 border-[#22C55E]/30' : 'bg-[#EF4444]/10 border-[#EF4444]/30'}`}>
                            {cam.isActive ? <Wifi className="h-4 w-4 text-[#22C55E]" /> : <WifiOff className="h-4 w-4 text-[#EF4444]" />}
                          </div>
                          <div>
                            <p className="text-[#E5E7EB] font-bold text-sm tracking-wide uppercase">{cam.name}</p>
                            <p className="text-[#9CA3AF] text-xs font-semibold flex items-center gap-1.5 mt-0.5 uppercase tracking-wider"><MapPin className="h-3 w-3" />{cam.location}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className="text-[9px] uppercase font-bold tracking-widest bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 rounded-sm px-1.5">{cam.type}</Badge>
                          <Badge className={`text-[9px] uppercase font-bold tracking-widest rounded-sm border px-1.5 ${
                            cam.threatLevel === 'high' || cam.threatLevel === 'critical' ? 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30'
                            : cam.threatLevel === 'medium' ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
                            : 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'}`}>
                            {cam.threatLevel || 'low'}
                          </Badge>
                          <Button size="sm" onClick={() => handleDeleteCamera(cam._id, cam.name)}
                            className="bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 h-8 w-8 p-0 rounded-sm shrink-0">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                    {cameras.length === 0 && (
                      <div className="flex flex-col items-center justify-center p-12 text-[#9CA3AF] border border-[#22C55E]/10 bg-[#111827] rounded-sm">
                        <Camera className="h-10 w-10 mb-3 opacity-50" />
                        <h3 className="font-bold tracking-widest uppercase text-[#E5E7EB]">NO CAMERAS LINKED</h3>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── ALERTS ────────────────────────────────────────────── */}
              {activeTab === 'alerts' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">Threat Intelligence</h2>
                    <div className="flex items-center gap-2">
                      {(['active', 'resolved', 'all'] as const).map(f => (
                        <Button key={f} size="sm" onClick={() => setAlertFilter(f)}
                          className={`h-8 px-3 rounded-sm font-bold text-xs uppercase tracking-wider ${alertFilter === f
                            ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30'
                            : 'bg-[#111827] text-[#9CA3AF] hover:text-[#E5E7EB] border border-[#22C55E]/10'}`}>
                          {f}
                        </Button>
                      ))}
                      <Button size="sm" variant="outline" className="border-[#22C55E]/30 text-[#22C55E] h-8 bg-transparent hover:bg-[#22C55E]/10 rounded-sm" onClick={fetchAlerts}>
                        <RefreshCw className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {alerts.map(alert => (
                      <motion.div key={alert._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className={`rounded-sm p-4 border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                          alert.severity === 'critical' ? 'bg-[#EF4444]/5 border-[#EF4444]/30'
                          : alert.severity === 'warning' ? 'bg-[#F59E0B]/5 border-[#F59E0B]/30'
                          : 'bg-[#111827] border-[#22C55E]/10'
                        }`}>
                        <div className="flex items-start gap-4 min-w-0">
                          <AlertTriangle className={`h-5 w-5 flex-shrink-0 mt-0.5 ${alert.severity === 'critical' ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <Badge className={`text-[9px] uppercase font-bold tracking-widest rounded-sm border px-1.5
                                ${alert.severity === 'critical' ? 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30' : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'}`}>
                                {alert.severity}
                              </Badge>
                              <Badge className="text-[9px] uppercase font-bold tracking-widest rounded-sm border bg-[#111827] text-[#E5E7EB] border-[#9CA3AF]/30">
                                {alert.type?.replace('_', ' ')}
                              </Badge>
                              {alert.cameraName && <span className="text-[#22C55E] text-[10px] font-bold tracking-wide flex items-center gap-1">📍 {alert.cameraName}</span>}
                            </div>
                            <p className="text-[#E5E7EB] text-sm font-medium">{alert.message}</p>
                            <p className="text-[#9CA3AF] text-xs font-semibold mt-1.5">{new Date(alert.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <Badge className={`text-[9px] uppercase font-bold tracking-widest rounded-sm px-2 py-1 flex items-center gap-1.5 
                            ${alert.status === 'active' ? 'bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30' : 'bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30'}`}>
                            {alert.status === 'active' && <span className="w-1.5 h-1.5 bg-[#EF4444] rounded-full animate-pulse" />}
                            {alert.status}
                          </Badge>
                          {alert.status === 'active' && (
                            <Button size="sm" onClick={() => handleResolveAlert(alert._id)}
                              className="bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30 h-8 px-3 rounded-sm font-bold tracking-wider uppercase text-[10px]">
                              <CheckCircle className="h-3.5 w-3.5 mr-1" /> Clear Node
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {alerts.length === 0 && (
                      <div className="flex flex-col items-center justify-center p-12 text-[#9CA3AF] border border-[#22C55E]/10 bg-[#111827] rounded-sm">
                        <CheckCircle className="h-10 w-10 mb-3 text-[#22C55E] opacity-50" />
                        <h3 className="font-bold tracking-widest uppercase text-[#E5E7EB]">SYSTEM CLEAR</h3>
                        <p className="text-xs mt-1">No intel to display for {alertFilter} filter.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── AI CONTROL ────────────────────────────────────────── */}
              {activeTab === 'ai-control' && (
                <div className="space-y-6">
                  <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">Neural Engine Protocol</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { key: 'faceDetection', label: 'Facial Recon', desc: 'Identify/track personnel across grids', icon: Eye, color: '#3B82F6' },
                      { key: 'weaponDetection', label: 'Threat Scan', desc: 'Detect firearms and explosives', icon: Shield, color: '#EF4444' },
                      { key: 'motionDetection', label: 'Kinetic Tracking', desc: 'Identify unauthorized movement', icon: Activity, color: '#A855F7' },
                    ].map(item => {
                      const Icon = item.icon;
                      const isOn = aiSettings[item.key as keyof typeof aiSettings];
                      return (
                        <Card key={item.key} className="bg-[#111827] border border-[#22C55E]/10 rounded-sm overflow-hidden relative">
                          {isOn && <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#22C55E] animate-pulse" />}
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-5">
                              <div className={`w-12 h-12 rounded-sm flex items-center justify-center border ${isOn ? 'bg-[#22C55E]/10 border-[#22C55E]/30' : 'bg-[#0B0F14] border-[#9CA3AF]/20'}`}>
                                <Icon className={`h-6 w-6 ${isOn ? 'text-[#22C55E]' : 'text-[#9CA3AF]'}`} />
                              </div>
                              <button
                                onClick={() => {
                                  setAiSettings(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }));
                                  toast.success(`${item.label} ${isOn ? 'disabled' : 'enabled'}`);
                                }}
                                className={`relative w-12 h-6 rounded-sm transition-all duration-300 focus:outline-none border ${isOn ? 'bg-[#22C55E]/20 border-[#22C55E]' : 'bg-[#0B0F14] border-[#9CA3AF]/40'}`}>
                                <div className={`absolute top-1 w-4 h-4 rounded-sm transition-all duration-300 ${isOn ? 'bg-[#22C55E] left-7' : 'bg-[#9CA3AF] left-1'}`} />
                              </button>
                            </div>
                            <h3 className="font-military text-[#E5E7EB] font-bold tracking-wider mb-1.5 uppercase">{item.label}</h3>
                            <p className="text-[#9CA3AF] text-xs font-semibold leading-relaxed">{item.desc}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Card className="bg-[#111827] border border-[#22C55E]/10 rounded-sm">
                      <CardHeader className="py-4 border-b border-[#22C55E]/10 flex flex-row items-center justify-between">
                        <CardTitle className="text-[#E5E7EB] text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                          <Settings className="h-4 w-4 text-[#22C55E]" /> Engine Diagnostics & Tuning
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        {['Biometric Confidence Threshold', 'Weapon Classification Strictness', 'Perimeter Sensitivity Multiplier'].map(label => (
                          <div key={label} className="mb-5 last:mb-0">
                            <div className="flex justify-between text-[10px] font-bold text-[#E5E7EB] uppercase tracking-widest mb-2">
                              <span>{label}</span><span className="text-[#22C55E]">85%</span>
                            </div>
                            <div className="h-1.5 bg-[#0B0F14] rounded-full overflow-hidden border border-[#22C55E]/10 relative">
                              <div className="absolute inset-y-0 left-0 w-[85%] bg-[#22C55E] rounded-full" />
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="bg-[#111827] border border-[#EF4444]/20 rounded-sm overflow-hidden">
                      <CardHeader className="py-4 border-b border-[#EF4444]/20 bg-[#EF4444]/5">
                        <CardTitle className="text-[#EF4444] text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                          <Focus className="h-4 w-4 text-[#EF4444]" /> Global Target Database
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <p className="text-[11px] text-[#9CA3AF] mb-4 tracking-wide font-medium">Inject suspect facial profiles or vehicle plates. Once synchronized, AI nodes cross-checking live feeds deployed by Army or General operatives will be actively hunting this dataset.</p>
                        
                        <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#EF4444]/30 bg-[#0B0F14] hover:bg-[#EF4444]/5 text-[#EF4444] rounded-sm cursor-pointer transition-colors w-full group">
                          <Upload className="h-8 w-8 mb-2 opacity-60 group-hover:opacity-100 transition-opacity" />
                          <span className="text-xs font-bold uppercase tracking-widest mb-1">Upload Suspect Dataset</span>
                          <span className="text-[9px] text-[#9CA3AF]">Supports .ZIP, .JPG arrays (Max 50MB)</span>
                          <input type="file" hidden multiple accept="image/*" onChange={async (e) => {
                             if(e.target.files && e.target.files.length > 0) {
                               const file = e.target.files[0];
                               try {
                                 const fd = new FormData();
                                 fd.append('dataset', file);
                                 fd.append('name', file.name.split('.')[0]); // Strip extension for clean suspect name

                                 toast.loading(`Uploading "${file.name}" to neural network...`, { id: 'upload' });
                                 await targetAPI.uploadTarget(fd);
                                 toast.success(`Dataset "${file.name}" synchronized to Node Engine`, { id: 'upload' });
                                 fetchTargets();
                                 
                               } catch (err: any) {
                                 toast.error(err.response?.data?.message || 'Failed to sync dataset', { id: 'upload' });
                               }
                             }
                          }} />
                        </label>

                        {/* List Active Targets Database */}
                        {targets.length > 0 && (
                          <div className="mt-6">
                            <h4 className="text-xs font-bold text-[#E5E7EB] uppercase tracking-widest mb-3">Active Network Subroutines</h4>
                            <div className="space-y-2">
                              {targets.map(tgt => (
                                <div key={tgt._id} className="flex items-center justify-between p-3 rounded-sm bg-[#0B0F14] border border-[#EF4444]/20">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-sm bg-[#EF4444]/10 border border-[#EF4444]/30 flex items-center justify-center">
                                      <UserCheck className="h-4 w-4 text-[#EF4444]" />
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold text-[#E5E7EB] tracking-wide uppercase">{tgt.name}</p>
                                      <p className="text-[10px] text-[#9CA3AF]">Added: {new Date(tgt.createdAt).toLocaleDateString()}</p>
                                    </div>
                                  </div>
                                  <Button size="sm" onClick={async () => {
                                      try {
                                        await targetAPI.deleteTarget(tgt._id);
                                        toast.success('Apprehended target purged from system');
                                        fetchTargets();
                                      } catch { toast.error('Failed to purge target'); }
                                    }}
                                    className="bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30 h-8 px-3 rounded-sm">
                                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Purge
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* ── LOGS ──────────────────────────────────────────────── */}
              {activeTab === 'logs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-military text-xl font-bold text-[#E5E7EB] tracking-wider uppercase">System Audit Trails</h2>
                    <Button size="sm" variant="outline" className="border-[#22C55E]/30 text-[#22C55E] h-8 bg-transparent hover:bg-[#22C55E]/10 rounded-sm" onClick={fetchLogs}>
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
                    </Button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {logs.map((log, i) => (
                      <div key={log.id || i} className="flex items-start gap-4 p-4 bg-[#111827] border border-[#22C55E]/10 rounded-sm">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${log.severity === 'critical' ? 'bg-[#EF4444] shadow-[0_0_8px_#ef4444]' : log.severity === 'warning' ? 'bg-[#F59E0B]' : 'bg-[#22C55E]'}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-[#E5E7EB] text-sm font-bold uppercase tracking-wider">{log.action}</p>
                          <p className="text-[#9CA3AF] text-xs font-semibold mt-1">{log.details}</p>
                        </div>
                        <span className="text-[#9CA3AF] text-[10px] font-bold tracking-widest bg-[#0B0F14] px-2 py-1 rounded-sm border border-[#22C55E]/10 flex-shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                    {logs.length === 0 && (
                      <div className="flex flex-col items-center justify-center p-12 text-[#9CA3AF] border border-[#22C55E]/10 bg-[#111827] rounded-sm">
                        <ClipboardList className="h-10 w-10 mb-3 opacity-50" />
                        <h3 className="font-bold tracking-widest uppercase text-[#E5E7EB]">BLANK REGISTRY</h3>
                        <p className="text-xs mt-1">No logs available on this server node.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </ScrollArea>
      </div>
    </div>
  );
}
