import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Camera, MonitorPlay, Radio, Plane, HelpCircle, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

interface CameraSelectionScreenProps {
  onBack: () => void;
  onCameraTypeSelect: (type: 'webcam' | 'ip' | 'rtsp' | 'drone' | 'phone') => void;
}

const cameraTypes = [
  {
    id: 'webcam' as const,
    title: 'Webcam',
    subtitle: 'Built in or USB camera',
    icon: Camera,
    color: 'blue',
    features: ['Plug & Play', 'Local Access', 'High Quality'],
  },
  {
    id: 'ip' as const,
    title: 'IP Camera',
    subtitle: 'Network surveillance camera',
    icon: MonitorPlay,
    color: 'purple',
    features: ['Remote Access', 'HD Resolution', 'High Speed'],
  },
  {
    id: 'rtsp' as const,
    title: 'RTSP Stream',
    subtitle: 'Real-time streaming protocol',
    icon: Radio,
    color: 'cyan',
    features: ['Live Streaming', 'Low Latency', 'Multiple Formats'],
  },
  {
    id: 'drone' as const,
    title: 'Drone Camera',
    subtitle: 'Aerial surveillance system',
    icon: Plane,
    color: 'green',
    features: ['Aerial View', 'GPS Tracking', 'Mobile Control'],
  },
  {
    id: 'phone' as const,
    title: 'Phone Camera',
    subtitle: 'Use smartphone as camera',
    icon: Smartphone,
    color: 'orange',
    features: ['Wireless', 'High Quality', 'Easy Setup'],
  },
];

const getColorClasses = (color: string) => {
  const colors = {
    blue: {
      bg: 'from-blue-500/20 to-blue-600/20',
      border: 'border-blue-400/30',
      icon: 'text-blue-400',
      button: 'bg-blue-600 hover:bg-blue-700',
      hover: 'hover:border-blue-400',
    },
    purple: {
      bg: 'from-purple-500/20 to-purple-600/20',
      border: 'border-purple-400/30',
      icon: 'text-purple-400',
      button: 'bg-purple-600 hover:bg-purple-700',
      hover: 'hover:border-purple-400',
    },
    cyan: {
      bg: 'from-cyan-500/20 to-cyan-600/20',
      border: 'border-cyan-400/30',
      icon: 'text-cyan-400',
      button: 'bg-cyan-600 hover:bg-cyan-700',
      hover: 'hover:border-cyan-400',
    },
    green: {
      bg: 'from-green-500/20 to-green-600/20',
      border: 'border-green-400/30',
      icon: 'text-green-400',
      button: 'bg-green-600 hover:bg-green-700',
      hover: 'hover:border-green-400',
    },
    orange: {
      bg: 'from-orange-500/20 to-orange-600/20',
      border: 'border-orange-400/30',
      icon: 'text-orange-400',
      button: 'bg-orange-600 hover:bg-orange-700',
      hover: 'hover:border-orange-400',
    },
  };
  return colors[color as keyof typeof colors] || colors.blue;
};

export function CameraSelectionScreen({ onBack, onCameraTypeSelect }: CameraSelectionScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden p-6">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="p-2 hover:bg-white/10 text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-400/30 backdrop-blur-sm">
                <Camera className="h-7 w-7 text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CAMERA SELECTION</h1>
                <p className="text-blue-200">Choose your surveillance source</p>
              </div>
            </div>
          </div>
          <Badge className="bg-green-500/20 text-green-300 border border-green-400/30 shadow-sm">
            SYSTEM READY
          </Badge>
        </motion.div>

        {/* Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-blue-900/30 backdrop-blur-sm border border-blue-500/30">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-white mb-2">Select Camera Type</h2>
              <p className="text-blue-200">
                Choose the type of camera source you want to add to your surveillance network. Each option
                provides different capabilities for your security monitoring needs.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Camera Type Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {cameraTypes.map((camera, index) => {
            const Icon = camera.icon;
            const colors = getColorClasses(camera.color);
            
            return (
              <motion.div
                key={camera.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card className={`bg-gray-800/50 backdrop-blur-sm border-2 ${colors.border} ${colors.hover} transition-all duration-300 group cursor-pointer h-full`}>
                  <CardContent className="p-6">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${colors.bg} flex items-center justify-center border ${colors.border} group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`h-8 w-8 ${colors.icon}`} />
                    </div>
                    
                    <h3 className="text-xl font-semibold text-white text-center mb-1">
                      {camera.title}
                    </h3>
                    <p className="text-blue-300 text-center text-sm mb-6">{camera.subtitle}</p>

                    <div className="space-y-2 mb-6">
                      {camera.features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-sm text-gray-300 p-2 rounded-lg bg-gray-700/30"
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${colors.icon.replace('text-', 'bg-')}`} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      onClick={() => onCameraTypeSelect(camera.id)}
                      className={`w-full ${colors.button} text-white shadow-lg`}
                    >
                      Connect {camera.title}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="bg-gray-800/30 backdrop-blur-sm border border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-400/30">
                  <HelpCircle className="h-6 w-6 text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-white mb-2">Need Help?</h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Not sure which camera type to choose? Each option supports different use cases and
                    hardware configurations. Contact your system administrator for assistance with camera
                    setup and configuration.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
