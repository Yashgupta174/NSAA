import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Settings, Camera, Brain, Shield, AlertTriangle, Users, Database } from 'lucide-react';
import { toast } from 'sonner';

export function SystemSettings() {
  const [aiSettings, setAiSettings] = useState({
    detectionThreshold: [85],
    realTimeProcessing: true,
    faceRecognition: true,
    weaponDetection: true,
    behaviorAnalysis: true,
    confidenceLevel: [75]
  });

  const [alertSettings, setAlertSettings] = useState({
    highPriorityAlerts: true,
    emailNotifications: true,
    smsNotifications: false,
    soundAlerts: true,
    alertRetention: '30'
  });

  const [cameraSettings, setCameraSettings] = useState({
    recordingQuality: 'high',
    frameRate: '30',
    nightVision: true,
    motionDetection: true,
    audioRecording: false
  });

  const handleSaveSettings = () => {
    toast.success('Settings saved successfully');
  };

  const handleResetSettings = () => {
    toast.info('Settings reset to defaults');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings className="h-6 w-6" />
          <h2>System Configuration</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleResetSettings}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSaveSettings}>
            Save Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="ai" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="ai">AI/ML Settings</TabsTrigger>
          <TabsTrigger value="alerts">Alert Configuration</TabsTrigger>
          <TabsTrigger value="cameras">Camera Management</TabsTrigger>
          <TabsTrigger value="system">System Status</TabsTrigger>
        </TabsList>

        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI/ML Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Detection Threshold: {aiSettings.detectionThreshold[0]}%</Label>
                <Slider
                  value={aiSettings.detectionThreshold}
                  onValueChange={(value) => setAiSettings({...aiSettings, detectionThreshold: value})}
                  max={100}
                  min={50}
                  step={5}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  Minimum confidence level for object detection
                </p>
              </div>

              <div className="space-y-2">
                <Label>Confidence Level: {aiSettings.confidenceLevel[0]}%</Label>
                <Slider
                  value={aiSettings.confidenceLevel}
                  onValueChange={(value) => setAiSettings({...aiSettings, confidenceLevel: value})}
                  max={100}
                  min={60}
                  step={5}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  Alert generation threshold
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Real-time Processing</Label>
                    <p className="text-sm text-muted-foreground">Enable live video analysis</p>
                  </div>
                  <Switch
                    checked={aiSettings.realTimeProcessing}
                    onCheckedChange={(checked) => setAiSettings({...aiSettings, realTimeProcessing: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Facial Recognition</Label>
                    <p className="text-sm text-muted-foreground">Match faces against watchlist</p>
                  </div>
                  <Switch
                    checked={aiSettings.faceRecognition}
                    onCheckedChange={(checked) => setAiSettings({...aiSettings, faceRecognition: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Weapon Detection</Label>
                    <p className="text-sm text-muted-foreground">Identify weapons and threats</p>
                  </div>
                  <Switch
                    checked={aiSettings.weaponDetection}
                    onCheckedChange={(checked) => setAiSettings({...aiSettings, weaponDetection: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Behavior Analysis</Label>
                    <p className="text-sm text-muted-foreground">Detect suspicious activities</p>
                  </div>
                  <Switch
                    checked={aiSettings.behaviorAnalysis}
                    onCheckedChange={(checked) => setAiSettings({...aiSettings, behaviorAnalysis: checked})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Alert Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>High Priority Alerts</Label>
                    <p className="text-sm text-muted-foreground">Immediate notifications for critical threats</p>
                  </div>
                  <Switch
                    checked={alertSettings.highPriorityAlerts}
                    onCheckedChange={(checked) => setAlertSettings({...alertSettings, highPriorityAlerts: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Send alerts via email</p>
                  </div>
                  <Switch
                    checked={alertSettings.emailNotifications}
                    onCheckedChange={(checked) => setAlertSettings({...alertSettings, emailNotifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-muted-foreground">Send alerts via SMS</p>
                  </div>
                  <Switch
                    checked={alertSettings.smsNotifications}
                    onCheckedChange={(checked) => setAlertSettings({...alertSettings, smsNotifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Sound Alerts</Label>
                    <p className="text-sm text-muted-foreground">Audio notifications in control room</p>
                  </div>
                  <Switch
                    checked={alertSettings.soundAlerts}
                    onCheckedChange={(checked) => setAlertSettings({...alertSettings, soundAlerts: checked})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Alert Retention Period</Label>
                <Select value={alertSettings.alertRetention} onValueChange={(value) => setAlertSettings({...alertSettings, alertRetention: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="365">1 year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cameras">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Camera Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Recording Quality</Label>
                    <Select value={cameraSettings.recordingQuality} onValueChange={(value) => setCameraSettings({...cameraSettings, recordingQuality: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low (720p)</SelectItem>
                        <SelectItem value="medium">Medium (1080p)</SelectItem>
                        <SelectItem value="high">High (4K)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Frame Rate</Label>
                    <Select value={cameraSettings.frameRate} onValueChange={(value) => setCameraSettings({...cameraSettings, frameRate: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 FPS</SelectItem>
                        <SelectItem value="30">30 FPS</SelectItem>
                        <SelectItem value="60">60 FPS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Night Vision</Label>
                      <p className="text-sm text-muted-foreground">IR illumination</p>
                    </div>
                    <Switch
                      checked={cameraSettings.nightVision}
                      onCheckedChange={(checked) => setCameraSettings({...cameraSettings, nightVision: checked})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Camera Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { id: 'CAM-001', name: 'Main Entrance', status: 'online', location: 'Building A' },
                    { id: 'CAM-002', name: 'Parking Area', status: 'online', location: 'Outdoor' },
                    { id: 'CAM-003', name: 'Security Checkpoint', status: 'offline', location: 'Building B' },
                    { id: 'CAM-004', name: 'Side Gate', status: 'online', location: 'Perimeter' },
                    { id: 'CAM-005', name: 'Drone Feed', status: 'online', location: 'Aerial' },
                    { id: 'CAM-006', name: 'Body Cam #1', status: 'online', location: 'Mobile' }
                  ].map((camera) => (
                    <div key={camera.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{camera.name}</p>
                        <p className="text-sm text-muted-foreground">{camera.id} - {camera.location}</p>
                      </div>
                      <Badge variant={camera.status === 'online' ? 'default' : 'destructive'}>
                        {camera.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="system">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { component: 'AI Processing Engine', status: 'Healthy', uptime: '99.8%' },
                  { component: 'Video Streaming', status: 'Healthy', uptime: '99.9%' },
                  { component: 'Database', status: 'Warning', uptime: '98.5%' },
                  { component: 'Alert System', status: 'Healthy', uptime: '100%' },
                  { component: 'Face Recognition', status: 'Healthy', uptime: '99.2%' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.component}</p>
                      <p className="text-sm text-muted-foreground">Uptime: {item.uptime}</p>
                    </div>
                    <Badge variant={item.status === 'Healthy' ? 'default' : 'secondary'}>
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Storage & Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Storage Used</span>
                    <span>1.2TB / 5TB</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 mt-1">
                    <div className="bg-primary h-2 rounded-full" style={{width: '24%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm">
                    <span>CPU Usage</span>
                    <span>45%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 mt-1">
                    <div className="bg-green-500 h-2 rounded-full" style={{width: '45%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm">
                    <span>Memory Usage</span>
                    <span>67%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 mt-1">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{width: '67%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm">
                    <span>Network Bandwidth</span>
                    <span>234 Mbps</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2 mt-1">
                    <div className="bg-blue-500 h-2 rounded-full" style={{width: '78%'}}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}