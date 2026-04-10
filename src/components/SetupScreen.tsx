import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { ArrowLeft, Camera, Upload, Database, Users, Target, Plane, Plus, X, CheckCircle, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

interface SetupScreenProps {
  category: 'general' | 'army' | 'target' | 'drone' | 'webcam';
  mode: 'live' | 'recorded';
  onBack: () => void;
  onComplete: (config: any) => void;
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

export function SetupScreen({ category, mode, onBack, onComplete }: SetupScreenProps) {
  const [setupStep, setSetupStep] = useState<'camera' | 'dataset'>(mode === 'recorded' || category === 'webcam' ? 'dataset' : 'camera');
  const [cameras, setCameras] = useState([{
    id: 1,
    name: 'Camera 1',
    ip: '',
    port: '8080',
    username: '',
    password: '',
    protocol: 'rtsp',
    status: 'disconnected' as 'connected' | 'disconnected' | 'connecting'
  }]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);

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

  const addCamera = () => {
    const newCamera = {
      id: cameras.length + 1,
      name: `Camera ${cameras.length + 1}`,
      ip: '',
      port: '8080',
      username: '',
      password: '',
      protocol: 'rtsp',
      status: 'disconnected' as const
    };
    setCameras([...cameras, newCamera]);
  };

  const removeCamera = (id: number) => {
    if (cameras.length > 1) {
      setCameras(cameras.filter(camera => camera.id !== id));
    } else {
      toast.error('At least one camera is required');
    }
  };

  const updateCamera = (id: number, updates: Partial<typeof cameras[0]>) => {
    setCameras(cameras.map(camera => 
      camera.id === id ? { ...camera, ...updates } : camera
    ));
  };

  const handleCameraConnect = async (cameraId: number) => {
    if (category === 'webcam') {
      // For webcam, no IP needed, just proceed to dataset
      setSetupStep('dataset');
      toast.success('Webcam access ready!');
      return;
    }

    const camera = cameras.find(c => c.id === cameraId);
    if (!camera?.ip) {
      toast.error('Please enter camera IP address');
      return;
    }

    updateCamera(cameraId, { status: 'connecting' });
    try {
      // Simulate connection attempt
      await new Promise(resolve => setTimeout(resolve, 2000));
      updateCamera(cameraId, { status: 'connected' });
      toast.success(`${camera.name} connected successfully`);
    } catch (error) {
      updateCamera(cameraId, { status: 'disconnected' });
      toast.error(`Failed to connect to ${camera.name}`);
    }
  };

  const handleAllCamerasConnect = async () => {
    const disconnectedCameras = cameras.filter(c => c.status !== 'connected' && c.ip);
    if (disconnectedCameras.length === 0) {
      setSetupStep('dataset');
      return;
    }

    for (const camera of disconnectedCameras) {
      await handleCameraConnect(camera.id);
    }
    
    setTimeout(() => {
      setSetupStep('dataset');
    }, 1000);
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setVideoFiles(prev => [...prev, ...files]);
      toast.success(`${files.length} video file(s) selected`);
    }
  };

  const removeVideo = (index: number) => {
    setVideoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setTargetImages(prev => [...prev, ...files]);
    toast.success(`${files.length} image(s) added to dataset`);
  };

  const removeImage = (index: number) => {
    setTargetImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleComplete = () => {
    // All categories now require at least one target image
    if (targetImages.length === 0) {
      toast.error('Please upload at least one target image');
      return;
    }

    const setupConfig = {
      mode,
      category,
      ...(mode === 'live' ? 
        (category === 'webcam' ? { webcam: true } : { cameras }) : 
        { videos: videoFiles }
      ),
      targetImages
    };

    onComplete(setupConfig);
  };

  const getSetupTitle = () => {
    if (mode === 'live') {
      if (setupStep === 'camera') return 'Connect Camera Sources';
      return 'Upload Target Dataset';
    } else {
      if (setupStep === 'dataset') return 'Upload Target Dataset';
      return 'Upload Video Files';
    }
  };

  const shouldShowDatasetStep = () => {
    // All categories now require dataset upload
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-white/10 text-white">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <motion.div 
              className={`p-3 bg-gradient-to-br ${colors.bg} rounded-xl shadow-sm border ${colors.border}`}
              whileHover={{ scale: 1.05 }}
            >
              <IconComponent className={`h-8 w-8 ${colors.icon}`} />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold text-white">{config.title} Setup</h1>
              <p className="text-blue-200">
                {mode === 'live' ? 'Live Feed Analysis' : 'Recorded Analysis'} Configuration
              </p>
            </div>
          </div>
          <Badge className={`ml-auto ${colors.badge} shadow-sm border`}>
            {config.title}
          </Badge>
        </motion.div>

        {/* Progress Steps */}
        {shouldShowDatasetStep() && category !== 'webcam' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm ${
                  setupStep === (mode === 'recorded' ? 'dataset' : 'camera') ? 'bg-blue-500/20 text-blue-300 border-blue-400' : 'bg-green-500/20 text-green-300 border-green-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    setupStep === (mode === 'recorded' ? 'dataset' : 'camera') ? 'bg-blue-400' : 'bg-green-400'
                  }`} />
                  <span className="text-sm font-medium">
                    Step 1: {mode === 'live' ? 'Camera Setup' : 'Target Dataset'}
                  </span>
                  {setupStep === (mode === 'recorded' ? 'camera' : 'dataset') && <CheckCircle className="h-4 w-4" />}
                </div>
                <div className="w-8 h-px bg-gray-500" />
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm ${
                  setupStep === (mode === 'recorded' ? 'camera' : 'dataset') ? 'bg-blue-500/20 text-blue-300 border-blue-400' : 'bg-gray-500/20 text-gray-400 border-gray-500'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    setupStep === (mode === 'recorded' ? 'camera' : 'dataset') ? 'bg-blue-400' : 'bg-gray-500'
                  }`} />
                  <span className="text-sm font-medium">
                    Step 2: {mode === 'live' ? 'Target Dataset' : 'Video Upload'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Webcam Progress - Only Dataset Step */}
        {category === 'webcam' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-2 px-6 py-3 rounded-full border backdrop-blur-sm bg-purple-500/20 text-purple-300 border-purple-400">
                <div className="w-3 h-3 rounded-full bg-purple-400" />
                <span className="font-medium">Upload Target Dataset</span>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                {setupStep === 'camera' ? (
                  mode === 'live' ? <Camera className={`h-5 w-5 ${colors.icon}`} /> : <Upload className={`h-5 w-5 ${colors.icon}`} />
                ) : (
                  <Database className={`h-5 w-5 ${colors.icon}`} />
                )}
                {getSetupTitle()}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Camera/Video Setup */}
              {setupStep === 'camera' && (
                <>
                  {mode === 'live' ? (
                    // Live Camera Setup - Multiple Cameras
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium text-white">Camera Configuration</h3>
                        <Button
                          onClick={addCamera}
                          variant="outline"
                          size="sm"
                          className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Camera
                        </Button>
                      </div>

                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {cameras.map((camera, index) => (
                          <motion.div
                            key={camera.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-4 border border-gray-700 rounded-lg bg-gray-800/30"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${
                                  camera.status === 'connected' ? 'bg-green-400' :
                                  camera.status === 'connecting' ? 'bg-yellow-400 animate-pulse' :
                                  'bg-red-400'
                                }`} />
                                <Input
                                  value={camera.name}
                                  onChange={(e) => updateCamera(camera.id, { name: e.target.value })}
                                  className="bg-transparent border-none p-0 text-white font-medium w-32"
                                />
                              </div>
                              {cameras.length > 1 && (
                                <Button
                                  onClick={() => removeCamera(camera.id)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-gray-300 text-sm">IP Address *</Label>
                                <Input
                                  placeholder="192.168.1.100"
                                  value={camera.ip}
                                  onChange={(e) => updateCamera(camera.id, { ip: e.target.value })}
                                  className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-300 text-sm">Port</Label>
                                <Input
                                  placeholder="8080"
                                  value={camera.port}
                                  onChange={(e) => updateCamera(camera.id, { port: e.target.value })}
                                  className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-gray-300 text-sm">Username</Label>
                                <Input
                                  placeholder="admin"
                                  value={camera.username}
                                  onChange={(e) => updateCamera(camera.id, { username: e.target.value })}
                                  className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-300 text-sm">Password</Label>
                                <Input
                                  type="password"
                                  placeholder="••••••••"
                                  value={camera.password}
                                  onChange={(e) => updateCamera(camera.id, { password: e.target.value })}
                                  className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-400"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end">
                              <Button
                                onClick={() => handleCameraConnect(camera.id)}
                                disabled={camera.status === 'connecting'}
                                size="sm"
                                className={`${
                                  camera.status === 'connected' 
                                    ? 'bg-green-600 hover:bg-green-700' 
                                    : `bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`
                                }`}
                              >
                                {camera.status === 'connecting' ? (
                                  <>
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2" />
                                    Connecting...
                                  </>
                                ) : camera.status === 'connected' ? (
                                  <>
                                    <CheckCircle className="h-3 w-3 mr-2" />
                                    Connected
                                  </>
                                ) : (
                                  'Connect'
                                )}
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <div className="flex justify-center pt-4 border-t border-gray-700">
                        <Button 
                          onClick={handleAllCamerasConnect}
                          className={`px-8 bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}
                        >
                          Connect All & Continue
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // Recorded Video Upload - Multiple Videos
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-blue-400 transition-colors bg-gray-700/20">
                        <Upload className={`h-12 w-12 ${colors.icon} mx-auto mb-4`} />
                        <p className="text-lg font-medium mb-2 text-white">Upload Video Files</p>
                        <p className="text-gray-300 mb-4">Select multiple video files for analysis</p>
                        <Button asChild className={`bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}>
                          <label htmlFor="video-upload" className="cursor-pointer">
                            Choose Video Files
                          </label>
                        </Button>
                        <input
                          id="video-upload"
                          type="file"
                          accept="video/*"
                          multiple
                          onChange={handleVideoUpload}
                          className="hidden"
                        />
                      </div>
                      
                      {videoFiles.length > 0 && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-white">Selected Videos ({videoFiles.length})</h4>
                            <Badge variant="outline" className="border-gray-600 text-gray-300">{videoFiles.length} files</Badge>
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {videoFiles.map((video, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <Upload className="h-4 w-4 text-blue-400" />
                                  </div>
                                  <div>
                                    <p className="text-white font-medium truncate max-w-xs">{video.name}</p>
                                    <p className="text-gray-400 text-sm">
                                      {(video.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  onClick={() => removeVideo(index)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex justify-end pt-4 border-t border-gray-700">
                        <Button 
                          onClick={handleComplete} 
                          disabled={videoFiles.length === 0}
                          className={`px-8 bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}
                        >
                          Start Analysis
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Dataset Upload Section */}
              {setupStep === 'dataset' && (
                <div className="space-y-6">
                  <div className="bg-blue-500/20 p-4 rounded-lg border border-blue-400">
                    <h3 className="font-medium text-blue-300 mb-2">Target Dataset Upload</h3>
                    <p className="text-blue-200 text-sm">
                      Upload images of objects, faces, or patterns you want to detect in the video feed. 
                      The AI will use these images to identify similar targets.
                    </p>
                  </div>

                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-blue-400 transition-colors bg-gray-700/20">
                    <Database className={`h-10 w-10 ${colors.icon} mx-auto mb-3`} />
                    <p className="font-medium mb-2 text-white">Upload Target Images</p>
                    <p className="text-gray-300 text-sm mb-4">
                      JPG, PNG, or GIF files (Max 10MB each)
                    </p>
                    <Button asChild variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-700/50">
                      <label htmlFor="image-upload" className="cursor-pointer flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Add Images
                      </label>
                    </Button>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  {targetImages.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-white">Target Images ({targetImages.length})</h4>
                        <Badge variant="outline" className="border-gray-600 text-gray-300">{targetImages.length} images</Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {targetImages.map((image, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className="relative group"
                          >
                            <div className="aspect-square bg-gray-700 rounded-lg overflow-hidden border border-gray-600">
                              <img
                                src={URL.createObjectURL(image)}
                                alt={`Target ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              onClick={() => removeImage(index)}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            <p className="text-xs text-gray-300 mt-1 truncate">{image.name}</p>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    {mode === 'recorded' ? (
                      <Button 
                        onClick={() => {
                          if (targetImages.length === 0) {
                            toast.error('Please upload at least one target image');
                            return;
                          }
                          setSetupStep('camera');
                        }} 
                        className={`px-8 bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}
                      >
                        Continue to Video Upload
                      </Button>
                    ) : (
                      <Button 
                        onClick={handleComplete} 
                        className={`px-8 bg-gradient-to-r ${colors.bg.replace('/20', '').replace('/30', '')} hover:opacity-90 border ${colors.border}`}
                      >
                        Start Analysis
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}