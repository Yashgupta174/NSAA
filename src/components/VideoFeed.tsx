import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AlertTriangle, Eye, Users, Shield, Play, Pause } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Detection {
  id: string;
  type: 'person' | 'weapon' | 'suspicious' | 'vehicle';
  confidence: number;
  location: { x: number; y: number; width: number; height: number };
  timestamp: Date;
}

interface VideoFeedProps {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'inactive' | 'alert';
  imageUrl: string;
  detections?: Detection[];
}

export function VideoFeed({ id, name, location, status, imageUrl, detections = [] }: VideoFeedProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentDetections, setCurrentDetections] = useState<Detection[]>(detections);

  // Simulate real-time detections
  useEffect(() => {
    if (status === 'active') {
      const interval = setInterval(() => {
        if (Math.random() > 0.7) {
          const newDetection: Detection = {
            id: Math.random().toString(36),
            type: Math.random() > 0.8 ? 'suspicious' : 'person',
            confidence: 0.7 + Math.random() * 0.3,
            location: {
              x: Math.random() * 200,
              y: Math.random() * 150,
              width: 40 + Math.random() * 60,
              height: 60 + Math.random() * 80
            },
            timestamp: new Date()
          };
          setCurrentDetections(prev => [...prev.slice(-2), newDetection]);
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [status]);

  const getStatusColor = () => {
    switch (status) {
      case 'alert': return 'bg-red-500';
      case 'active': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getDetectionColor = (type: string) => {
    switch (type) {
      case 'weapon': return 'border-red-500 bg-red-500/20';
      case 'suspicious': return 'border-orange-500 bg-orange-500/20';
      case 'person': return 'border-blue-500 bg-blue-500/20';
      default: return 'border-gray-500 bg-gray-500/20';
    }
  };

  return (
    <Card className="relative overflow-hidden shadow-lg border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
      <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden">
        <ImageWithFallback
          src={imageUrl}
          alt={`${name} feed`}
          className="w-full h-full object-cover"
        />
        
        {/* Status indicator */}
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${getStatusColor()} shadow-lg`} />
          <Badge 
            className={
              status === 'alert' 
                ? 'bg-red-500/80 text-white border-red-400 backdrop-blur-sm' 
                : 'bg-gray-700/80 text-gray-200 border-gray-600 backdrop-blur-sm'
            }
          >
            {status.toUpperCase()}
          </Badge>
        </div>

        {/* Play/Pause button */}
        <Button
          size="sm"
          variant="secondary"
          className="absolute top-2 right-2 bg-gray-700/80 text-white border-gray-600 hover:bg-gray-600/80 backdrop-blur-sm"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>

        {/* Detection overlays */}
        {currentDetections.map((detection) => (
          <div
            key={detection.id}
            className={`absolute border-2 ${getDetectionColor(detection.type)} animate-pulse`}
            style={{
              left: `${(detection.location.x / 300) * 100}%`,
              top: `${(detection.location.y / 200) * 100}%`,
              width: `${(detection.location.width / 300) * 100}%`,
              height: `${(detection.location.height / 200) * 100}%`,
            }}
          >
            <div className="absolute -top-6 left-0 text-xs bg-gray-900/90 text-white px-2 py-1 rounded border border-gray-600 backdrop-blur-sm">
              {detection.type} ({Math.round(detection.confidence * 100)}%)
            </div>
          </div>
        ))}

        {/* Alert overlay */}
        {status === 'alert' && (
          <div className="absolute inset-0 bg-red-500/30 border-2 border-red-400 animate-pulse backdrop-blur-sm">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <AlertTriangle className="h-12 w-12 text-red-400 drop-shadow-lg" />
            </div>
          </div>
        )}

        {/* Recording indicator */}
        {isPlaying && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-white bg-black/50 px-1 rounded">REC</span>
          </div>
        )}
      </div>

      <div className="p-3 bg-gray-800/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-white">{name}</h3>
            <p className="text-sm text-gray-400">{location}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Eye className="h-4 w-4" />
            <span>{currentDetections.length}</span>
            <Shield className="h-4 w-4 ml-1" />
          </div>
        </div>
      </div>
    </Card>
  );
}