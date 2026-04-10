import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Shield, Eye, EyeOff, User, Lock, Mail, LockKeyhole,
  Users, Crosshair, CheckCircle2, ChevronRight, UserPlus, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

interface SignupScreenProps {
  onBack: () => void;
  onSuccess: (role: string) => void;
}

const ROLE_OPTIONS = [
  {
    id: 'general' as const,
    label: 'General Screening',
    description: 'Standard surveillance access — instant activation',
    icon: Users,
    gradient: 'from-blue-600 to-cyan-600',
    glow: 'rgba(59,130,246,0.4)',
    border: 'border-blue-500/40',
    bg: 'from-blue-500/10 to-cyan-500/10',
    badge: 'Direct Access • No Approval Required',
    badgeColor: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
    iconColor: 'text-blue-400',
  },
  {
    id: 'army' as const,
    label: 'Army Operations',
    description: 'Tactical access — requires admin clearance',
    icon: Crosshair,
    gradient: 'from-red-600 to-orange-600',
    glow: 'rgba(239,68,68,0.4)',
    border: 'border-red-500/40',
    bg: 'from-red-500/10 to-orange-500/10',
    badge: 'Pending Admin Approval',
    badgeColor: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    iconColor: 'text-red-400',
  },
];

export function SignupScreen({ onBack, onSuccess }: SignupScreenProps) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'general' | 'army' | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (!name.trim()) { toast.error('Please enter your name'); return; }
    if (!email.trim()) { toast.error('Please enter your email'); return; }
    if (!password.trim()) { toast.error('Please enter a password'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (!selectedRole) { toast.error('Please select a role'); return; }

    setIsLoading(true);
    const result = await signup({ name, email, password, role: selectedRole });
    setIsLoading(false);

    if (result.success) {
      toast.success(result.message);
      if (selectedRole === 'army') {
        // Show pending message, don't proceed to dashboard
        toast.info('Your request has been submitted to the admin for clearance.', { duration: 5000 });
        setTimeout(() => onBack(), 2000);
      } else {
        onSuccess(selectedRole);
      }
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 relative overflow-hidden flex items-center justify-center p-4">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_40%,rgba(99,102,241,0.12),transparent_55%)]" />
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '50px 50px' }}
        />
      </div>

      {[...Array(14)].map((_, i) => (
        <motion.div key={i} className="absolute rounded-full pointer-events-none"
          style={{ width: Math.random() * 3 + 1, height: Math.random() * 3 + 1, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, background: i % 2 === 0 ? 'rgba(96,165,250,0.35)' : 'rgba(248,113,113,0.25)' }}
          animate={{ y: [0, -40, 0], opacity: [0.1, 0.6, 0.1] }}
          transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }} />
      ))}

      <div className="w-full max-w-lg relative z-10">
        <motion.div initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-8">
          <motion.div className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-5 border border-blue-400/30 backdrop-blur-sm relative"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(99,102,241,0.2))' }} whileHover={{ scale: 1.05 }}>
            <Shield className="h-10 w-10 text-blue-300" />
            <div className="absolute inset-0 rounded-2xl border border-blue-400/20 animate-pulse" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-widest mb-1">REQUEST CLEARANCE</h1>
          <p className="text-blue-300 text-sm tracking-wide">NSG Surveillance System • New Account Registration</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}>
          <Card className="bg-slate-900/70 backdrop-blur-2xl border border-blue-500/20 shadow-2xl shadow-blue-950/60">
            <CardContent className="p-8 space-y-6">

              {/* Role Selection */}
              <div className="space-y-3">
                <Label className="text-blue-200 text-xs tracking-widest uppercase font-semibold">Select Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  {ROLE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = selectedRole === opt.id;
                    return (
                      <motion.button key={opt.id} type="button" onClick={() => setSelectedRole(opt.id)}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        className={`relative overflow-hidden rounded-xl border-2 p-4 text-left transition-all duration-300 cursor-pointer bg-gradient-to-br ${opt.bg}
                          ${isSelected ? opt.border + ' shadow-lg' : 'border-slate-700/60 hover:border-slate-500/70'}`}
                        style={isSelected ? { boxShadow: `0 0 20px ${opt.glow}` } : {}}>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <div className={`p-2 rounded-lg bg-gradient-to-br ${opt.bg}`}>
                              <Icon className={`h-5 w-5 ${opt.iconColor}`} />
                            </div>
                            <AnimatePresence>
                              {isSelected && (<motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                                <CheckCircle2 className={`h-4 w-4 ${opt.iconColor}`} />
                              </motion.div>)}
                            </AnimatePresence>
                          </div>
                          <div>
                            <p className="text-white text-sm font-semibold">{opt.label}</p>
                            <p className="text-slate-400 text-xs mt-0.5">{opt.description}</p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
                <AnimatePresence mode="wait">
                  {selectedRole && (
                    <motion.div key={selectedRole} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className={`text-xs text-center py-1.5 px-3 rounded-lg border ${ROLE_OPTIONS.find(o => o.id === selectedRole)?.badgeColor}`}>
                      {ROLE_OPTIONS.find(o => o.id === selectedRole)?.badge}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-700/60" />
                <span className="text-slate-500 text-xs tracking-wider uppercase">Personal Details</span>
                <div className="flex-1 h-px bg-slate-700/60" />
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label className="text-blue-200 text-xs tracking-widest uppercase font-semibold">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                  <Input placeholder="Enter full name" value={name} onChange={(e) => setName(e.target.value)}
                    className="pl-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 h-11" />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="text-blue-200 text-xs tracking-widest uppercase font-semibold">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                  <Input type="email" placeholder="Enter email address" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 h-11" />
                </div>
              </div>

              {/* Password */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-blue-200 text-xs tracking-widest uppercase font-semibold">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                    <Input type={showPassword ? 'text' : 'password'} placeholder="Min 6 chars" value={password} onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 h-11" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-300">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-blue-200 text-xs tracking-widest uppercase font-semibold">Confirm</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                    <Input type="password" placeholder="Repeat password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 h-11" />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button id="signup-submit" onClick={handleSignup} disabled={isLoading}
                  className={`w-full h-12 text-white font-semibold tracking-wider shadow-lg rounded-xl text-sm ${
                    selectedRole === 'army'
                      ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500'
                  }`}>
                  {isLoading ? (
                    <span className="flex items-center gap-2"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />Creating Account…</span>
                  ) : (
                    <span className="flex items-center gap-2 justify-center"><UserPlus className="h-4 w-4" />REGISTER ACCOUNT<ChevronRight className="h-4 w-4" /></span>
                  )}
                </Button>
              </motion.div>

              {/* Back to login */}
              <div className="text-center">
                <button onClick={onBack} className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs mx-auto transition-colors">
                  <ArrowLeft className="h-3 w-3" /> Back to Login
                </button>
              </div>

            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="text-center mt-5 flex items-center justify-center gap-2 text-slate-500">
          <LockKeyhole className="h-3.5 w-3.5" />
          <span className="text-xs tracking-wider">256-BIT ENCRYPTED • SECURED CONNECTION</span>
        </motion.div>
      </div>
    </div>
  );
}
