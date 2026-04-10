import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { 
  ArrowLeft, 
  Upload, 
  Play, 
  X, 
  FileVideo,
  Target,
  Activity,
  User,
  PackageSearch,
  Crosshair,
  Phone,
  Bike,
  Truck,
  Clock,
  Zap,
  ShieldAlert,
  Download,
  CheckCircle,
  Circle,
  Plane,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { ThreatAlertDialog } from './ThreatAlertDialog';
import { cameraAPI } from '../lib/api';
import { LiveFeed } from './LiveFeed';

interface OutputScreenProps {
  results: {
    category: 'general' | 'army' | 'target' | 'drone' | 'webcam';
    mode: 'live' | 'recorded';
    detections: number;
    alerts: number;
    processingTime: number;
    feeds: number;
    videos?: { name: string }[];
  };
  onBack: () => void;
  onNewAnalysis: () => void;
}

interface Detection {
  id: string;
  type: string;
  confidence: number;
  time: string;
  frame: string;
  threat: boolean;
  videoSource?: string;
  camera: string;
}

const categoryConfig = {
  army: { title: 'Army Operations', icon: ShieldAlert, color: 'red' },
  target: { title: 'Target Finding', icon: Target, color: 'red' },
  drone: { title: 'Drone Surveillance', icon: Plane, color: 'green' },
  webcam: { title: 'Webcam Analysis', icon: Camera, color: 'purple' }
};

export function OutputScreen({ results, onBack, onNewAnalysis }: OutputScreenProps) {
  const [uploadedFeeds, setUploadedFeeds] = useState<number>(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [showThreatAlert, setShowThreatAlert] = useState(false);
  const [currentThreat, setCurrentThreat] = useState<Detection | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    avgConf: 0,
    types: 0
  });
  const [cameras, setCameras] = useState<any[]>([]);

  useEffect(() => {
    if (results.mode === 'live') {
      const fetchCameras = async () => {
        try {
          const res = await cameraAPI.getCameras();
          const cams = res.data.cameras || [];
          setCameras(cams);
          setUploadedFeeds(cams.length || 1);
        } catch {
          setCameras([]);
        }
      };
      fetchCameras();
    }
  }, [results.mode]);

  const config = categoryConfig[results.category as keyof typeof categoryConfig] || categoryConfig.target;
  const IconComponent = config.icon;

  const detectionIcons: Record<string, any> = {
    'Laptop': FileVideo,
    'Backpack': PackageSearch,
    'Dog': PackageSearch,
    'Car': Truck,
    'Bird': Activity,
    'Person': User,
    'Phone': Phone,
    'Gun': Crosshair,
    'Weapon': Crosshair,
    'Bicycle': Bike,
    'Face': User,
    'Suspect': User,
  };

  const detectionColors: Record<string, string> = {
    'Laptop': 'amber',
    'Backpack': 'amber',
    'Dog': 'red',
    'Car': 'emerald',
    'Bird': 'emerald',
    'Person': 'blue',
    'Phone': 'blue',
    'Gun': 'red',
    'Weapon': 'red',
    'Bicycle': 'blue',
    'Face': 'blue',
    'Suspect': 'red',
  };

  // No initial detections - only show after AI starts

  useEffect(() => {
    if (isAnalyzing) {
      const interval = setInterval(() => {
        simulateDetection();
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isAnalyzing]);

  const simulateDetection = () => {
    const detectionTypes = [
      { type: 'Person', confidence: 87, threat: false },
      { type: 'Face', confidence: 91, threat: false },
      { type: 'Suspect', confidence: 89, threat: true },
      { type: 'Phone', confidence: 83, threat: false },
      { type: 'Bicycle', confidence: 85, threat: false },
      { type: 'Gun', confidence: 92, threat: true },
    ];

    const detection = detectionTypes[Math.floor(Math.random() * detectionTypes.length)];
    const minutes = Math.floor(Math.random() * 20);
    const seconds = Math.floor(Math.random() * 60);
    const frame = Math.floor(Math.random() * 15000);

    const videoSource = results.videos && results.videos.length > 0 
      ? results.videos[Math.floor(Math.random() * results.videos.length)].name
      : undefined;

    const newDetection: Detection = {
      id: `det-${Date.now()}`,
      type: detection.type,
      confidence: detection.confidence,
      time: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      frame: frame.toLocaleString(),
      threat: detection.threat,
      videoSource,
      camera: `${config.title} Feed`
    };

    setDetections(prev => {
      const updated = [newDetection, ...prev].slice(0, 10);
      
      // Update types count based on unique detection types
      const uniqueTypes = new Set(updated.map(d => d.type)).size;
      
      // Calculate average confidence
      const totalConf = updated.reduce((sum, d) => sum + d.confidence, 0);
      const avgConf = updated.length > 0 ? Math.round(totalConf / updated.length) : 0;
      
      setStats({
        total: prev.length + 1,
        avgConf: avgConf,
        types: uniqueTypes
      });
      
      return updated;
    });

    if (detection.threat) {
      setCurrentThreat({
        ...newDetection,
        camera: `${config.title} Feed`,
      } as any);
      setShowThreatAlert(true);
      toast.error(`THREAT DETECTED: ${detection.type} identified!`);
    }
  };

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
    toast.success('AI Analysis started');
  };

  const handleStopAnalysis = () => {
    setIsAnalyzing(false);
    toast.info('AI Analysis stopped');
  };

  const handleAddFeed = () => {
    setUploadedFeeds(prev => prev + 1);
    toast.success('Feed added successfully');
  };

  const handleClearAll = () => {
    setDetections([]);
    setStats({ total: 0, avgConf: 0, types: 0 });
    toast.info('All detections cleared');
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.3),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.3),transparent_70%)]" />
          <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
        </div>

        <div className="relative z-10 min-h-screen p-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="p-2 hover:bg-white/10 text-white"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </motion.div>

          {/* Title Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="p-3 bg-blue-500/20 rounded-full">
                <Zap className="h-8 w-8 text-blue-400" />
              </div>
              <h1 className="text-4xl font-bold text-white">AI/ML-Powered Video Analysis</h1>
              <div className="p-3 bg-blue-500/20 rounded-full">
                <Zap className="h-8 w-8 text-blue-400" />
              </div>
            </div>
            <p className="text-blue-200 text-lg">
              {config.title} - Real-time surveillance with cutting-edge artificial intelligence
            </p>
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {/* Left Column - Video Feed & Analysis */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video Feed Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-slate-800/50 backdrop-blur-sm border-blue-500/30">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <IconComponent className="h-5 w-5 text-blue-400" />
                      {config.title} Feed
                    </CardTitle>
                    <p className="text-sm text-gray-400">
                      Live video feed analysis
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <Badge variant="outline" className="text-blue-300 border-blue-400/30 mb-3">
                        Active Feeds ({uploadedFeeds})
                      </Badge>
                      
                      {/* Video Display */}
                      <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-950 rounded-lg border border-gray-700 overflow-hidden mb-4">
                        {results.mode === 'live' ? (
                          <LiveFeed 
                            url={cameras[0]?.streamUrl} 
                            type={cameras[0]?.type || 'ip'} 
                            className="absolute inset-0" 
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                              <Play className="h-16 w-16 text-gray-600 mx-auto mb-3" />
                              <p className="text-gray-400 text-sm max-w-md px-4">
                                {config.title} - Recorded analysis active
                              </p>
                              <p className="text-gray-500 text-xs mt-2">Historical data processing in progress</p>
                            </div>
                          </div>
                        )}
                        
                        {/* Live Feed Overlay Badge */}
                        {isAnalyzing && (
                          <div className="absolute top-4 left-4">
                            <Badge className="bg-red-500/80 text-white border-red-400 animate-pulse">
                              <Circle className="h-2 w-2 fill-white mr-1.5" />
                              LIVE
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-3">
                        <Button
                          onClick={handleAddFeed}
                          variant="outline"
                          className="flex-1 border-blue-400/30 text-blue-300 hover:bg-blue-500/10"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Add More Feeds
                        </Button>
                        <Button
                          onClick={handleClearAll}
                          variant="outline"
                          className="border-red-400/30 text-red-300 hover:bg-red-500/10"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Clear All
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Target Detection & AI Model Detection Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Target Detection Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="bg-gradient-to-br from-orange-900/30 to-orange-900/10 border-orange-500/30">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <Target className="h-5 w-5 text-orange-400" />
                        Target Detection
                      </CardTitle>
                      <p className="text-sm text-gray-400">
                        Advanced identification and tracking
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-orange-400" />
                          <span>Facial recognition</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-orange-400" />
                          <span>Weapon detection</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-orange-400" />
                          <span>Suspect identification</span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-4 border-orange-400/30 text-orange-300 hover:bg-orange-500/10"
                        >
                          <Upload className="h-3 w-3 mr-2" />
                          Upload Target Photos
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* AI Model Detection Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="bg-gradient-to-br from-emerald-900/30 to-emerald-900/10 border-emerald-500/30">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white flex items-center gap-2">
                          <ShieldAlert className="h-5 w-5 text-emerald-400" />
                          AI Model Detection
                        </CardTitle>
                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30">
                          READY
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400">
                        Neural network analysis
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                          <span>Real-time object detection</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                          <span>Behavioral analysis</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                          <span>Anomaly detection</span>
                        </div>
                        {!isAnalyzing ? (
                          <Button
                            onClick={handleStartAnalysis}
                            className="w-full mt-4 bg-red-600 hover:bg-red-700"
                          >
                            <Play className="h-4 w-4 mr-2" />
                            Start AI Analysis
                          </Button>
                        ) : (
                          <Button
                            onClick={handleStopAnalysis}
                            variant="destructive"
                            className="w-full mt-4"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Stop Analysis
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Export Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Button
                  variant="outline"
                  className="w-full border-blue-400/30 text-blue-300 hover:bg-blue-500/10"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Analysis Results
                </Button>
              </motion.div>
            </div>

            {/* Right Column - Live AI Detections */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border-purple-500/30 h-full">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-white flex items-center gap-2">
                      <Activity className="h-5 w-5 text-purple-400" />
                      Live AI Detections
                    </CardTitle>
                    <div className={`w-3 h-3 rounded-full ${isAnalyzing ? 'bg-green-400 animate-pulse' : 'bg-gray-600'}`} />
                  </div>
                  <p className="text-sm text-gray-400">
                    Real-time analysis results
                  </p>
                </CardHeader>
                <CardContent>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{stats.total}</p>
                      <p className="text-xs text-gray-400">Total</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{stats.avgConf}%</p>
                      <p className="text-xs text-gray-400">Avg Conf</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-white">{stats.types}</p>
                      <p className="text-xs text-gray-400">Types</p>
                    </div>
                  </div>

                  {/* Detection List */}
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-3">
                      <AnimatePresence>
                        {detections.map((detection, index) => {
                          const Icon = detectionIcons[detection.type] || PackageSearch;
                          const color = detectionColors[detection.type] || 'blue';
                          const colorClasses = {
                            amber: 'bg-amber-900/30 border-amber-500/30',
                            red: 'bg-red-900/30 border-red-500/30',
                            emerald: 'bg-emerald-900/30 border-emerald-500/30',
                            blue: 'bg-blue-900/30 border-blue-500/30',
                          };
                          const badgeColors = {
                            amber: 'text-amber-300',
                            red: 'text-red-300',
                            emerald: 'text-emerald-300',
                            blue: 'text-blue-300',
                          };

                          return (
                            <motion.div
                              key={detection.id}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <Card className={colorClasses[color as keyof typeof colorClasses]}>
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Icon className={`h-4 w-4 ${badgeColors[color as keyof typeof badgeColors]}`} />
                                      <span className="text-white font-semibold">{detection.type}</span>
                                    </div>
                                    <Badge className={`${badgeColors[color as keyof typeof badgeColors]} bg-black/30 border-none`}>
                                      {detection.confidence}%
                                    </Badge>
                                  </div>
                                  <div className="space-y-1">
                                    {detection.videoSource && (
                                      <div className="flex items-center gap-2 text-xs font-medium mb-1 border-b pb-1 border-white/10">
                                        <FileVideo className="h-3 w-3" />
                                        <span className="truncate text-gray-200">Src: {detection.videoSource}</span>
                                      </div>
                                    )}
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                      <Clock className="h-3 w-3" />
                                      <span>Frame: {detection.frame}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                      <Clock className="h-3 w-3" />
                                      <span>{detection.time}</span>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                      
                      {detections.length === 0 && (
                        <div className="text-center py-12">
                          <PackageSearch className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                          <p className="text-gray-400">No detections yet</p>
                          <p className="text-gray-500 text-sm">Start AI analysis to begin</p>
                        </div>
                      )}

                      {detections.length > 0 && (
                        <div className="pt-4">
                          <div className="bg-emerald-900/30 border border-emerald-500/30 rounded-lg p-4">
                            <p className="text-emerald-300 font-semibold mb-1">Analysis Active</p>
                            <p className="text-gray-400 text-sm">
                              Multiple objects detected. Monitoring {config.title.toLowerCase()} for security.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Threat Alert Dialog */}
      {currentThreat && (
        <ThreatAlertDialog
          open={showThreatAlert}
          onClose={() => setShowThreatAlert(false)}
          threat={currentThreat}
        />
      )}
    </>
  );
}