import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Shield, Target, Plane, Users, Eye, Camera, Zap, Brain, Video, Database, Upload } from 'lucide-react';
import { motion } from 'motion/react';

interface EntryScreenProps {
  onCategorySelect: (category: 'general' | 'army') => void;
}

export function EntryScreen({ onCategorySelect }: EntryScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      {/* Floating particles animation */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-60"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 8 + Math.random() * 8,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="max-w-6xl w-full">
          <motion.div 
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl animate-pulse opacity-20 scale-110" />
              </motion.div>
              <div className="text-left">
                <h1 className="text-4xl font-bold text-white">
                  NSG Surveillance
                </h1>
                <p className="text-lg text-blue-200">AI/ML-Powered Video Analysis System</p>
              </div>
            </div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-blue-100 max-w-2xl mx-auto leading-relaxed"
            >
              Select a surveillance category to begin automated video analysis and threat detection with 
              cutting-edge artificial intelligence
            </motion.p>
          </motion.div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* General Screening */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <Card className="relative overflow-hidden border-2 border-gray-700 hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/25 bg-gray-800/50 backdrop-blur-sm transition-all duration-500 cursor-pointer group h-full py-8">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/15 group-hover:from-blue-500/20 group-hover:to-cyan-500/25 transition-all duration-500" />
                <motion.div
                  className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
                />
                <CardHeader className="text-center relative z-10 pb-4">
                  <motion.div 
                    className="mx-auto mb-6 p-6 bg-gradient-to-br from-blue-500/20 to-blue-600/30 rounded-full w-fit group-hover:from-blue-400/30 group-hover:to-blue-500/40 transition-all duration-300 border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.3)] group-hover:shadow-[0_0_50px_rgba(59,130,246,0.5)]"
                  >
                    <Users className="h-16 w-16 text-blue-400" />
                  </motion.div>
                  <CardTitle className="text-3xl mb-3 text-white font-bold tracking-tight">General Screening</CardTitle>
                  <p className="text-base text-blue-200/80 leading-relaxed max-w-xs mx-auto">
                    Standard surveillance monitoring powered by administrative threat databases.
                  </p>
                </CardHeader>
                <CardContent className="relative z-10 px-8">
                  <div className="space-y-4 mb-8 bg-gray-900/40 p-6 rounded-2xl border border-gray-700/50">
                    <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-blue-100 transition-colors">
                      <div className="bg-blue-500/20 p-2 rounded-lg">
                        <Eye className="h-5 w-5 text-blue-400" />
                      </div>
                      <span className="font-medium">Continuous Monitoring</span>
                    </motion.div>
                    <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-blue-100 transition-colors">
                      <div className="bg-blue-500/20 p-2 rounded-lg">
                        <Database className="h-5 w-5 text-blue-400" />
                      </div>
                      <span className="font-medium">Uses Admin Database</span>
                    </motion.div>
                  </div>
                  <Button 
                    className="w-full h-14 text-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] transition-all duration-300 rounded-xl"
                    onClick={() => onCategorySelect('general')}
                  >
                    Initialize General Screening
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Army */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <Card className="relative overflow-hidden border-2 border-gray-700 hover:border-red-400 hover:shadow-2xl hover:shadow-red-500/25 bg-gray-800/50 backdrop-blur-sm transition-all duration-500 cursor-pointer group h-full py-8">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-orange-500/15 group-hover:from-red-500/20 group-hover:to-orange-500/25 transition-all duration-500" />
                <motion.div
                  className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
                />
                <CardHeader className="text-center relative z-10 pb-4">
                  <motion.div 
                    className="mx-auto mb-6 p-6 bg-gradient-to-br from-red-500/20 to-red-600/30 rounded-full w-fit group-hover:from-red-400/30 group-hover:to-red-500/40 transition-all duration-300 border border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.3)] group-hover:shadow-[0_0_50px_rgba(239,68,68,0.5)]"
                  >
                    <Shield className="h-16 w-16 text-red-400" />
                  </motion.div>
                  <CardTitle className="text-3xl mb-3 text-white font-bold tracking-tight">Army Operations</CardTitle>
                  <p className="text-base text-red-200/80 leading-relaxed max-w-xs mx-auto">
                    Tactical surveillance with advanced target injection and live/recorded analysis.
                  </p>
                </CardHeader>
                <CardContent className="relative z-10 px-8">
                  <div className="space-y-4 mb-8 bg-gray-900/40 p-6 rounded-2xl border border-gray-700/50">
                    <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-red-100 transition-colors">
                      <div className="bg-red-500/20 p-2 rounded-lg">
                        <Upload className="h-5 w-5 text-red-400" />
                      </div>
                      <span className="font-medium">Custom Data Upload</span>
                    </motion.div>
                    <motion.div className="flex items-center gap-4 text-sm text-gray-300 group-hover:text-red-100 transition-colors">
                      <div className="bg-red-500/20 p-2 rounded-lg">
                        <Video className="h-5 w-5 text-red-400" />
                      </div>
                      <span className="font-medium">Live & Recorded Modes</span>
                    </motion.div>
                  </div>
                  <Button 
                    className="w-full h-14 text-lg bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)] transition-all duration-300 rounded-xl"
                    onClick={() => onCategorySelect('army')}
                  >
                    Initialize Army Protocols
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="text-center mt-16"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <p className="text-sm text-blue-200">
                Powered by advanced AI/ML algorithms for real-time threat detection and analysis
              </p>
            </div>
            <p className="text-xs text-blue-300">
              NSG (National Security Guard) • Secure • Intelligent • Reliable
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}