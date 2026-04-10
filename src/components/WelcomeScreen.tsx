import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Shield, Zap, Brain, Eye, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  const [currentFeature, setCurrentFeature] = useState(0);

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning algorithms for real-time threat detection"
    },
    {
      icon: Eye,
      title: "Real-Time Monitoring",
      description: "Continuous surveillance with instant alert generation"
    },
    {
      icon: Shield,
      title: "Advanced Security",
      description: "Military-grade security protocols and data protection"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Process thousands of video frames per second with precision"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Animated background patterns */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      {/* Floating particles animation */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-60"
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main logo and title */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="mb-12"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="relative"
              >
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                  <Shield className="h-10 w-10 text-white" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-pulse opacity-20 scale-125" />
              </motion.div>
              <div className="text-left">
                <motion.h1 
                  className="text-5xl font-bold text-white mb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 1 }}
                >
                  NSG Surveillance
                </motion.h1>
                <motion.p 
                  className="text-xl text-blue-200"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 1 }}
                >
                  AI/ML-Powered Intelligence System
                </motion.p>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="mb-12"
          >
            <h2 className="text-2xl text-white mb-4">
              Advanced Video Analysis & Threat Detection
            </h2>
            <p className="text-lg text-blue-100 leading-relaxed max-w-3xl mx-auto">
              Powered by cutting-edge artificial intelligence and machine learning algorithms, 
              our surveillance system provides real-time threat detection, facial recognition, 
              and behavioral analysis to ensure maximum security and operational efficiency.
            </p>
          </motion.div>

          {/* Feature showcase */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 1 }}
            className="mb-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                const isActive = index === currentFeature;
                
                return (
                  <motion.div
                    key={index}
                    className={`p-6 rounded-xl border transition-all duration-500 ${
                      isActive 
                        ? 'bg-blue-500/20 border-blue-400 shadow-lg shadow-blue-500/25' 
                        : 'bg-white/5 border-white/20 hover:bg-white/10'
                    }`}
                    animate={isActive ? { scale: 1.05 } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto ${
                      isActive ? 'bg-blue-500' : 'bg-white/10'
                    }`}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-white font-medium mb-2">{feature.title}</h3>
                    <p className="text-blue-100 text-sm">{feature.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <Button 
              size="lg"
              onClick={onContinue}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-8 py-4 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 group"
            >
              <span className="flex items-center gap-2">
                Enter Surveillance System
                <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
            <p className="text-blue-200 text-sm">
              Secure • Reliable • Intelligent
            </p>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="mt-16 pt-8 border-t border-white/20"
          >
            <p className="text-blue-300 text-sm">
              © 2024 NSG (National Security Guard) • Classification: Restricted • Version 2.1.0
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}