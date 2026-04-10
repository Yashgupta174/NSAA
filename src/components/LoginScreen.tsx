import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Shield, Eye, EyeOff, User, Lock, LockKeyhole, ChevronRight, UserPlus
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

export type LoginDomain = 'general' | 'army' | 'admin';

interface LoginScreenProps {
  onLogin: (domain: LoginDomain) => void;
  onSignup: () => void;
}

export function LoginScreen({ onLogin, onSignup }: LoginScreenProps) {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim())    { toast.error('Please enter your email');    return; }
    if (!password.trim()) { toast.error('Please enter your password'); return; }

    setIsLoading(true);
    const result = await login(email.trim(), password);
    setIsLoading(false);

    if (result.success) {
      const user = JSON.parse(localStorage.getItem('nsa_user') || '{}');
      const role: LoginDomain = user.role || 'general';
      const roleLabel = role === 'admin' ? 'Admin' : role === 'army' ? 'Army Operations' : 'General Screening';
      toast.success(`Access granted — ${roleLabel}`);
      onLogin(role);
    } else {
      if (result.isPending) {
        toast.warning(result.message, { duration: 6000 });
      } else {
        toast.error(result.message);
      }
    }
  };

  const handleKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter') handleLogin(); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 relative overflow-hidden flex items-center justify-center p-4">

      {/* Background layers */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_40%,rgba(99,102,241,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,rgba(0,0,0,0.4))]" />
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '50px 50px' }} />
      </div>

      {/* Floating particles */}
      {[...Array(14)].map((_, i) => (
        <motion.div key={i} className="absolute rounded-full pointer-events-none"
          style={{
            width:  Math.random() * 3 + 1,
            height: Math.random() * 3 + 1,
            left: `${Math.random() * 100}%`,
            top:  `${Math.random() * 100}%`,
            background: i % 2 === 0 ? 'rgba(96,165,250,0.35)' : 'rgba(248,113,113,0.25)',
          }}
          animate={{ y: [0, -40, 0], opacity: [0.1, 0.6, 0.1] }}
          transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
        />
      ))}

      <div className="w-full max-w-md relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <motion.div
            className="mx-auto w-20 h-20 rounded-2xl flex items-center justify-center mb-5 border border-blue-400/30 backdrop-blur-sm relative"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(99,102,241,0.2))' }}
            whileHover={{ scale: 1.05 }}
          >
            <Shield className="h-10 w-10 text-blue-300" />
            <div className="absolute inset-0 rounded-2xl border border-blue-400/20 animate-pulse" />
          </motion.div>
          <h1 className="font-military text-3xl font-bold text-white tracking-widest mb-1">NSG SURVEILLANCE</h1>
          <p className="text-blue-300 text-sm tracking-wide" style={{ fontFamily: 'var(--font-body)' }}>
            Secure Access Terminal · AI-Powered System
          </p>
        </motion.div>

        {/* Card */}
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}>
          <Card className="bg-slate-900/70 backdrop-blur-2xl border border-blue-500/20 shadow-2xl shadow-blue-950/60">
            <CardContent className="p-8 space-y-6">

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-blue-200 text-xs tracking-widest uppercase font-semibold">
                  Email Address
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onKeyDown={handleKey}
                    className="pl-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 h-11"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-blue-200 text-xs tracking-widest uppercase font-semibold">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-400/70" />
                  <Input
                    id="login-password"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={handleKey}
                    className="pl-10 pr-10 bg-slate-800/60 border-slate-600/50 text-white placeholder:text-slate-500 focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 h-11"
                  />
                  <button
                    type="button"
                    id="toggle-password"
                    onClick={() => setShowPwd(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-300 transition-colors"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Hint row */}
              <p className="text-slate-500 text-xs text-center leading-relaxed">
                Your role is auto-detected from your account. Army accounts require admin approval.
              </p>

              {/* Submit */}
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  id="login-submit"
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold tracking-wider shadow-lg shadow-blue-900/40 rounded-xl text-sm transition-all duration-300"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      Authenticating…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 justify-center">
                      ACCESS SYSTEM <ChevronRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </motion.div>

              {/* Signup */}
              <div className="text-center">
                <p className="text-slate-500 text-xs">
                  Don&apos;t have access?{' '}
                  <button
                    onClick={onSignup}
                    className="text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2 inline-flex items-center gap-1"
                  >
                    <UserPlus className="h-3 w-3" /> Request Clearance
                  </button>
                </p>
              </div>

            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-5 flex items-center justify-center gap-2 text-slate-500"
        >
          <LockKeyhole className="h-3.5 w-3.5" />
          <span className="text-xs tracking-wider">256-BIT ENCRYPTED · SECURED CONNECTION</span>
        </motion.div>

      </div>
    </div>
  );
}
