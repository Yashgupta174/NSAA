import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { 
  ArrowLeft, 
  Target,
  User,
  Clock,
  Video,
  CheckCircle,
  XCircle,
  Play,
  MapPin,
  Calendar,
  FileVideo,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TargetFindingResultsProps {
  onBack: () => void;
  onNewAnalysis: () => void;
}

interface TargetDetection {
  id: string;
  timestamp: string;
  videoTime: string;
  confidence: number;
  location: string;
  frame: number;
}

export function TargetFindingResults({ onBack, onNewAnalysis }: TargetFindingResultsProps) {
  const [selectedDetection, setSelectedDetection] = useState<TargetDetection | null>(null);

  // Mock data - target person found at specific timestamps
  const targetDetections: TargetDetection[] = [
    {
      id: '1',
      timestamp: '00:02:45',
      videoTime: '8:46:30 PM',
      confidence: 94,
      location: 'Main Entrance - Zone A',
      frame: 4950
    },
    {
      id: '2',
      timestamp: '00:08:12',
      videoTime: '8:52:07 PM',
      confidence: 89,
      location: 'Corridor B - Camera 3',
      frame: 14760
    },
    {
      id: '3',
      timestamp: '00:15:38',
      videoTime: '8:59:33 PM',
      confidence: 96,
      location: 'Exit Gate - Zone C',
      frame: 28140
    },
    {
      id: '4',
      timestamp: '00:22:05',
      videoTime: '9:06:00 PM',
      confidence: 91,
      location: 'Parking Area - Camera 7',
      frame: 39750
    }
  ];

  const videoFile = 'Surveillance_Video_001.mp4';
  const targetFound = true;
  const totalMatches = targetDetections.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(239,68,68,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-4 border-b border-red-500/30 bg-gray-900/50 backdrop-blur-sm"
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
              <div className="p-2 bg-red-500/20 rounded-lg border border-red-400/30">
                <Target className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">TARGET FINDING RESULTS</h1>
                <p className="text-xs text-blue-200">Facial Recognition Analysis Complete</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={`${targetFound ? 'bg-green-500/20 text-green-300 border border-green-400/30' : 'bg-red-500/20 text-red-300 border border-red-400/30'} shadow-sm`}>
              {targetFound ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1.5" />
                  TARGET FOUND
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 mr-1.5" />
                  TARGET NOT FOUND
                </>
              )}
            </Badge>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar - Detection Timeline */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-96 bg-gray-900/50 backdrop-blur-sm border-r border-red-500/30 flex flex-col overflow-hidden"
          >
            <ScrollArea className="flex-1 p-6">
              {/* Summary Card */}
              <Card className="bg-gradient-to-br from-red-900/30 to-red-900/10 border-red-500/30 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-red-500/20 rounded-full">
                      <User className="h-6 w-6 text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Target Person</h3>
                      <p className="text-xs text-gray-400">From uploaded dataset</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Total Matches</span>
                      <span className="text-xl font-bold text-white">{totalMatches}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Avg. Confidence</span>
                      <span className="text-xl font-bold text-green-400">
                        {Math.round(targetDetections.reduce((acc, d) => acc + d.confidence, 0) / totalMatches)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-red-500/30">
                      <FileVideo className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-300">{videoFile}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detection Timeline */}
              <div>
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-red-400" />
                  Detection Timeline ({totalMatches} detections)
                </h3>
                
                <div className="space-y-3">
                  <AnimatePresence>
                    {targetDetections.map((detection, index) => (
                      <motion.div
                        key={detection.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card 
                          className={`cursor-pointer transition-all ${
                            selectedDetection?.id === detection.id 
                              ? 'bg-red-900/40 border-red-500/60 ring-2 ring-red-500' 
                              : 'bg-gray-800/40 border-gray-700 hover:border-red-500/50'
                          }`}
                          onClick={() => setSelectedDetection(detection)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-red-500/20 rounded-lg flex-shrink-0">
                                <Target className="h-4 w-4 text-red-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-semibold text-white">Detection #{index + 1}</span>
                                  <Badge className="bg-green-500/20 text-green-300 border-green-400/30 text-xs">
                                    {detection.confidence}%
                                  </Badge>
                                </div>
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2 text-xs text-gray-400">
                                    <Clock className="h-3 w-3" />
                                    <span>Video: {detection.timestamp}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-gray-400">
                                    <Calendar className="h-3 w-3" />
                                    <span>Time: {detection.videoTime}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-gray-400">
                                    <MapPin className="h-3 w-3" />
                                    <span className="truncate">{detection.location}</span>
                                  </div>
                                </div>
                                <div className="mt-3 flex items-center justify-between">
                                  <span className="text-xs text-gray-500">Frame: {detection.frame}</span>
                                  <ChevronRight className="h-4 w-4 text-red-400" />
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </ScrollArea>
          </motion.div>

          {/* Main Video Display Area */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex-1 p-6 overflow-auto"
          >
            <div className="h-full flex flex-col gap-6">
              {/* Video Feed Card */}
              <Card className="bg-gray-900/50 backdrop-blur-sm border border-red-500/30 flex-1">
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="flex-1 flex items-center justify-center">
                    <div className="relative w-full max-w-5xl aspect-video bg-gray-950 rounded-lg border border-gray-700 overflow-hidden">
                      {/* Simulated video feed */}
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-950">
                        <div className="absolute inset-0 opacity-20">
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.3),transparent_70%)]" />
                        </div>
                      </div>
                      
                      {/* Target Detection Box */}
                      {selectedDetection && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="absolute top-1/4 left-1/3 w-40 h-48 border-3 border-red-500 rounded-lg"
                        >
                          <div className="absolute -top-8 left-0 bg-red-500 text-white text-xs px-3 py-1.5 rounded font-semibold flex items-center gap-2">
                            <Target className="h-3 w-3" />
                            TARGET MATCH {selectedDetection.confidence}%
                          </div>
                        </motion.div>
                      )}
                      
                      {/* Overlay Info */}
                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <Badge className="bg-red-500/80 text-white border-red-400">
                          <Play className="h-2 w-2 mr-1.5" />
                          {selectedDetection ? selectedDetection.timestamp : '00:00:00'}
                        </Badge>
                        <Badge variant="outline" className="bg-black/50 text-white border-gray-600">
                          {selectedDetection ? selectedDetection.videoTime : new Date().toLocaleTimeString()}
                        </Badge>
                      </div>

                      <div className="absolute bottom-4 right-4">
                        <Badge variant="outline" className="bg-black/50 text-white border-gray-600">
                          <FileVideo className="h-3 w-3 mr-1" />
                          {videoFile}
                        </Badge>
                      </div>

                      {/* Center message when no detection selected */}
                      {!selectedDetection && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <AlertCircle className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                            <p className="text-gray-400">Select a detection from the timeline to view details</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex items-center gap-4">
                <Button
                  onClick={onNewAnalysis}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600"
                >
                  <Target className="h-4 w-4 mr-2" />
                  New Target Search
                </Button>
                <Button
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                >
                  <Video className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Right Sidebar - Detection Details */}
          <AnimatePresence>
            {selectedDetection && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-96 bg-gray-900/50 backdrop-blur-sm border-l border-red-500/30 flex flex-col overflow-hidden"
              >
                <ScrollArea className="flex-1 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-red-400" />
                    Detection Details
                  </h3>

                  <div className="space-y-4">
                    {/* Match Confidence */}
                    <Card className="bg-red-900/30 border-red-500/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="h-4 w-4 text-green-400" />
                          <span className="text-xs text-green-300">Match Confidence</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-3xl font-bold text-white">{selectedDetection.confidence}%</span>
                          <Badge className="bg-green-600 text-white">High</Badge>
                        </div>
                        <div className="mt-3 bg-gray-900/50 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all"
                            style={{ width: `${selectedDetection.confidence}%` }}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Timestamp Info */}
                    <Card className="bg-red-900/30 border-red-500/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="h-4 w-4 text-red-400" />
                          <span className="text-xs text-red-300">Timestamp Information</span>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <span className="text-xs text-gray-400">Video Time</span>
                            <p className="text-white font-semibold">{selectedDetection.timestamp}</p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-400">Real Time</span>
                            <p className="text-white font-semibold">{selectedDetection.videoTime}</p>
                          </div>
                          <div>
                            <span className="text-xs text-gray-400">Frame Number</span>
                            <p className="text-white font-semibold">{selectedDetection.frame}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Location Info */}
                    <Card className="bg-red-900/30 border-red-500/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <MapPin className="h-4 w-4 text-red-400" />
                          <span className="text-xs text-red-300">Detection Location</span>
                        </div>
                        <p className="text-white font-semibold mb-2">{selectedDetection.location}</p>
                        <p className="text-xs text-gray-400">Coordinates: 28.6139° N, 77.2090° E</p>
                      </CardContent>
                    </Card>

                    {/* Video Source */}
                    <Card className="bg-red-900/30 border-red-500/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <FileVideo className="h-4 w-4 text-red-400" />
                          <span className="text-xs text-red-300">Video Source</span>
                        </div>
                        <p className="text-white font-semibold mb-1">{videoFile}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs border-red-400/30 text-red-300">
                            PROCESSED
                          </Badge>
                          <Badge variant="outline" className="text-xs border-red-400/30 text-red-300">
                            1920x1080
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Action Required */}
                    <Card className="bg-yellow-900/30 border-yellow-500/50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertCircle className="h-4 w-4 text-yellow-400" />
                          <span className="text-xs text-yellow-300">Recommended Actions</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-start gap-2 text-sm text-gray-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
                            <span>Review all detection timestamps</span>
                          </div>
                          <div className="flex items-start gap-2 text-sm text-gray-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
                            <span>Verify target identity</span>
                          </div>
                          <div className="flex items-start gap-2 text-sm text-gray-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
                            <span>Generate detailed report</span>
                          </div>
                          <div className="flex items-start gap-2 text-sm text-gray-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
                            <span>Notify security personnel</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
