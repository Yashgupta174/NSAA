import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { ArrowLeft, Play, Pause, Square, Users, Target, Plane, Camera, Activity, AlertTriangle, CheckCircle, Monitor, Shield, Zap } from 'lucide-react';
import { VideoFeed } from './VideoFeed';
import { motion } from 'motion/react';

interface ProcessingScreenProps {
  category: 'general' | 'army' | 'target' | 'drone' | 'webcam';
  mode: 'live' | 'recorded';
  onBack: () => void;
  onComplete: (results: any) => void;
}

const categoryConfig = {
  general: {
    title: 'General Screening',
    icon: Users,
    color: 'blue'
  },
  army: {
    title: 'Army Operations',
    icon: Shield,
    color: 'red'
  },
  target: {
    title: 'Target Finding',
    icon: Target,
    color: 'red'
  },
  drone: {
    title: 'Drone / Robot Cams',
    icon: Plane,
    color: 'green'
  },
  webcam: {
    title: 'Webcam Screening',
    icon: Camera,
    color: 'purple'
  }
};

export function ProcessingScreen({ category, mode, onBack, onComplete }: ProcessingScreenProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [detections, setDetections] = useState(0);
  const [alerts, setAlerts] = useState(0);
  const [processingTime, setProcessingTime] = useState(0);
  const [status, setStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [activeFeeds, setActiveFeeds] = useState(0);

  const config = categoryConfig[category];
  const IconComponent = config.icon;

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return {
          bg: 'from-blue-500/20 to-blue-600/30',
          border: 'border-blue-400',
          icon: 'text-blue-400',
          badge: 'bg-blue-500/20 text-blue-300 border-blue-400'
        };
      case 'red':
        return {
          bg: 'from-red-500/20 to-red-600/30',
          border: 'border-red-400',
          icon: 'text-red-400',
          badge: 'bg-red-500/20 text-red-300 border-red-400'
        };
      case 'green':
        return {
          bg: 'from-green-500/20 to-green-600/30',
          border: 'border-green-400',
          icon: 'text-green-400',
          badge: 'bg-green-500/20 text-green-300 border-green-400'
        };
      case 'purple':
        return {
          bg: 'from-purple-500/20 to-purple-600/30',
          border: 'border-purple-400',
          icon: 'text-purple-400',
          badge: 'bg-purple-500/20 text-purple-300 border-purple-400'
        };
      default:
        return {
          bg: 'from-gray-500/20 to-gray-600/30',
          border: 'border-gray-400',
          icon: 'text-gray-400',
          badge: 'bg-gray-500/20 text-gray-300 border-gray-400'
        };
    }
  };

  const colors = getColorClasses(config.color);

  // Mock video feeds based on category
  const getVideoFeeds = () => {
    switch (category) {
      case 'general':
        return [
          { id: '1', name: 'Main Entrance', location: 'Building A', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: '2', name: 'Lobby Area', location: 'Building A', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1692133211836-52846376d66f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNvbnRyb2wlMjByb29tJTIwbW9uaXRvcnN8ZW58MXx8fHwxNzU5MjU5ODg0fDA&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: '7', name: 'Parking Gate', location: 'Building A', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' }
        ];
      case 'target':
        return [
          { id: '3', name: 'Security Checkpoint', location: 'Building B', status: 'alert' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: '4', name: 'VIP Zone', location: 'Restricted Area', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1692133211836-52846376d66f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNvbnRyb2wlMjByb29tJTIwbW9uaXRvcnN8ZW58MXx8fHwxNzU5MjU5ODg0fDA&ixlib=rb-4.1.0&q=80&w=1080' }
        ];
      case 'drone':
        return [
          { id: '5', name: 'Drone Alpha', location: 'Aerial Patrol', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1731579884331-95c1da04e988?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWxpdGFyeSUyMGRyb25lJTIwc3VydmVpbGxhbmNlfGVufDF8fHx8MTc1OTI1OTg4MXww&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: '6', name: 'Robot Unit #1', location: 'Mobile Patrol', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' }
        ];
      case 'webcam':
        return [
          { id: '8', name: 'Primary Webcam', location: 'Local Device', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' }
        ];
      case 'army':
        return [
          { id: 'a1', name: 'Tactical Zone Alpha', location: 'Sector 1', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1665848383782-1ea74efde68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXJ2ZWlsbGFuY2UlMjBzZWN1cml0eSUyMGNhbWVyYXxlbnwxfHx8fDE3NTkyNTk4Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: 'a2', name: 'Perimeter Checkpoint', location: 'Sector 2', status: 'alert' as const, imageUrl: 'https://images.unsplash.com/photo-1692133211836-52846376d66f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZWN1cml0eSUyMGNvbnRyb2wlMjByb29tJTIwbW9uaXRvcnN8ZW58MXx8fHwxNzU5MjU5ODg0fDA&ixlib=rb-4.1.0&q=80&w=1080' },
          { id: 'a3', name: 'Aerial Surveillance', location: 'Drone Alpha', status: 'active' as const, imageUrl: 'https://images.unsplash.com/photo-1731579884331-95c1da04e988?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWxpdGFyeSUyMGRyb25lJTIwc3VydmVpbGxhbmNlfGVufDF8fHx8MTc1OTI1OTg4MXww&ixlib=rb-4.1.0&q=80&w=1080' }
        ];
      default:
        return [];
    }
  };

  const videoFeeds = getVideoFeeds();

  // Simulate processing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    let detectionInterval: NodeJS.Timeout;
    let timeInterval: NodeJS.Timeout;

    if (isProcessing) {
      setActiveFeeds(videoFeeds.length);
      
      // Progress simulation
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setStatus('completed');
            setIsProcessing(false);
            return 100;
          }
          return prev + Math.random() * 5;
        });
      }, 500);

      // Detection simulation
      detectionInterval = setInterval(() => {
        setDetections(prev => prev + Math.floor(Math.random() * 3));
        if (Math.random() > 0.7) {
          setAlerts(prev => prev + 1);
        }
      }, 1000);

      // Time tracking
      timeInterval = setInterval(() => {
        setProcessingTime(prev => prev + 1);
      }, 1000);
    }

    return () => {
      clearInterval(interval);
      clearInterval(detectionInterval);
      clearInterval(timeInterval);
    };
  }, [isProcessing, videoFeeds.length]);

  const handleStart = () => {
    setIsProcessing(true);
    setStatus('processing');
    setProgress(0);
    setDetections(0);
    setAlerts(0);
    setProcessingTime(0);
  };

  const handleStop = () => {
    setIsProcessing(false);
    setStatus('idle');
  };

  const handleViewResults = () => {
    const results = {
      category,
      mode,
      detections,
      alerts,
      processingTime,
      feeds: videoFeeds.length
    };
    onComplete(results);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 relative overflow-hidden">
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
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-white/10 text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <motion.div 
                className={`p-3 bg-gradient-to-br ${colors.bg} rounded-xl shadow-sm border ${colors.border}`}
                whileHover={{ scale: 1.05 }}
              >
                <IconComponent className={`h-6 w-6 ${colors.icon}`} />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-white">{config.title}</h1>
                <p className="text-sm text-blue-200">
                  {mode === 'live' ? 'Live Processing' : 'Recorded Analysis'} • AI Analysis Engine
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge className={`${colors.badge} shadow-sm border ${
              status === 'processing' ? 'animate-pulse' : ''
            }`}>
              {status === 'processing' ? 'Processing' : status === 'completed' ? 'Completed' : 'Ready'}
            </Badge>
            {status === 'processing' && <Activity className="h-4 w-4 animate-spin text-blue-400" />}
          </div>
        </motion.div>

        {/* Control Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-6 shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <Shield className={`h-5 w-5 ${colors.icon}`} />
                  <span>NSG AI Processing Control</span>
                </div>
                {status === 'completed' && (
                  <Button 
                    onClick={handleViewResults} 
                    className="bg-green-600 hover:bg-green-700 text-white shadow-lg"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    View Results
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <motion.div 
                  className="text-center p-4 bg-blue-500/20 rounded-lg border border-blue-400/30"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl font-bold text-blue-400">{detections}</div>
                  <div className="text-sm text-gray-300">Total Detections</div>
                </motion.div>
                <motion.div 
                  className="text-center p-4 bg-red-500/20 rounded-lg border border-red-400/30"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl font-bold text-red-400">{alerts}</div>
                  <div className="text-sm text-gray-300">Security Alerts</div>
                </motion.div>
                <motion.div 
                  className="text-center p-4 bg-green-500/20 rounded-lg border border-green-400/30"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl font-bold text-green-400">{activeFeeds}</div>
                  <div className="text-sm text-gray-300">Active Feeds</div>
                </motion.div>
                <motion.div 
                  className="text-center p-4 bg-purple-500/20 rounded-lg border border-purple-400/30"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl font-bold text-purple-400">{formatTime(processingTime)}</div>
                  <div className="text-sm text-gray-300">Processing Time</div>
                </motion.div>
              </div>

              {status === 'processing' && (
                <motion.div 
                  className="mb-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-300">Analysis Progress</span>
                    <span className="text-sm text-gray-400">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full h-2" />
                </motion.div>
              )}

              <div className="flex gap-2">
                {status === 'idle' && (
                  <Button 
                    onClick={handleStart} 
                    className={`flex items-center gap-2 bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}
                  >
                    <Play className="h-4 w-4" />
                    Start Analysis
                  </Button>
                )}
                {status === 'processing' && (
                  <Button 
                    onClick={handleStop} 
                    variant="destructive" 
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
                  >
                    <Square className="h-4 w-4" />
                    Stop Processing
                  </Button>
                )}
                {status === 'completed' && (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Analysis Complete - Ready for Review</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Video Feeds */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-6 shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Monitor className={`h-5 w-5 ${colors.icon}`} />
                Active Video Feeds ({videoFeeds.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videoFeeds.map((feed, index) => (
                  <motion.div
                    key={feed.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <VideoFeed
                      id={feed.id}
                      name={feed.name}
                      location={feed.location}
                      status={feed.status}
                      imageUrl={feed.imageUrl}
                    />
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Processing Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className={`h-5 w-5 ${colors.icon}`} />
                AI Engine Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div 
                  className="flex items-center gap-3"
                  whileHover={{ x: 5 }}
                >
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'processing' ? 'bg-green-400 animate-pulse' : 'bg-gray-500'
                  }`} />
                  <div>
                    <div className="font-medium text-white">Object Detection</div>
                    <div className="text-sm text-gray-400">
                      {status === 'processing' ? 'Neural network active' : 'Standby mode'}
                    </div>
                  </div>
                </motion.div>
                <motion.div 
                  className="flex items-center gap-3"
                  whileHover={{ x: 5 }}
                >
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'processing' ? 'bg-blue-400 animate-pulse' : 'bg-gray-500'
                  }`} />
                  <div>
                    <div className="font-medium text-white">Behavior Analysis</div>
                    <div className="text-sm text-gray-400">
                      {status === 'processing' ? 'Pattern recognition active' : 'Standby mode'}
                    </div>
                  </div>
                </motion.div>
                <motion.div 
                  className="flex items-center gap-3"
                  whileHover={{ x: 5 }}
                >
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'processing' ? 'bg-red-400 animate-pulse' : 'bg-gray-500'
                  }`} />
                  <div>
                    <div className="font-medium text-white">Threat Assessment</div>
                    <div className="text-sm text-gray-400">
                      {status === 'processing' ? 'Risk evaluation active' : 'Standby mode'}
                    </div>
                  </div>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}