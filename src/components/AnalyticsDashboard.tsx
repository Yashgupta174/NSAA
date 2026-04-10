import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Activity, Camera, Users, Shield, AlertTriangle, TrendingUp } from 'lucide-react';

const threatData = [
  { name: 'Mon', weapons: 2, suspicious: 8, unauthorized: 3 },
  { name: 'Tue', weapons: 1, suspicious: 12, unauthorized: 5 },
  { name: 'Wed', weapons: 0, suspicious: 6, unauthorized: 2 },
  { name: 'Thu', weapons: 3, suspicious: 15, unauthorized: 7 },
  { name: 'Fri', weapons: 1, suspicious: 9, unauthorized: 4 },
  { name: 'Sat', weapons: 0, suspicious: 4, unauthorized: 1 },
  { name: 'Sun', weapons: 1, suspicious: 7, unauthorized: 2 }
];

const detectionTypes = [
  { name: 'Person Detection', value: 245, color: '#8884d8' },
  { name: 'Vehicle Detection', value: 89, color: '#82ca9d' },
  { name: 'Suspicious Activity', value: 34, color: '#ffc658' },
  { name: 'Weapon Detection', value: 8, color: '#ff7c7c' }
];

const performanceData = [
  { time: '00:00', accuracy: 94, alerts: 2 },
  { time: '04:00', accuracy: 96, alerts: 1 },
  { time: '08:00', accuracy: 92, alerts: 5 },
  { time: '12:00', accuracy: 95, alerts: 8 },
  { time: '16:00', accuracy: 93, alerts: 12 },
  { time: '20:00', accuracy: 97, alerts: 6 }
];

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-lg border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Cameras</p>
                <p className="text-2xl font-bold text-white">24</p>
              </div>
              <Camera className="h-8 w-8 text-blue-400" />
            </div>
            <p className="text-xs text-green-400 mt-2">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +2 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Detections Today</p>
                <p className="text-2xl font-bold text-white">376</p>
              </div>
              <Activity className="h-8 w-8 text-green-400" />
            </div>
            <p className="text-xs text-green-400 mt-2">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +15% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Alerts</p>
                <p className="text-2xl font-bold text-white">3</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
            <p className="text-xs text-red-400 mt-2">
              2 high priority
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">AI Accuracy</p>
                <p className="text-2xl font-bold text-white">94.8%</p>
              </div>
              <Shield className="h-8 w-8 text-purple-400" />
            </div>
            <p className="text-xs text-green-400 mt-2">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +0.3% this week
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Detection Trends */}
        <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Weekly Threat Detection Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={threatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }} 
                />
                <Bar dataKey="weapons" fill="#EF4444" name="Weapons" />
                <Bar dataKey="suspicious" fill="#F59E0B" name="Suspicious Activity" />
                <Bar dataKey="unauthorized" fill="#10B981" name="Unauthorized Access" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Detection Types Distribution */}
        <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Detection Types Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={detectionTypes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {detectionTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* System Performance */}
      <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">System Performance (24 Hours)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9CA3AF" />
              <YAxis yAxisId="left" domain={[90, 100]} stroke="#9CA3AF" />
              <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }} 
              />
              <Line yAxisId="left" type="monotone" dataKey="accuracy" stroke="#3B82F6" name="AI Accuracy %" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="alerts" stroke="#10B981" name="Alerts Generated" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Locations */}
      <Card className="shadow-2xl border border-gray-700 bg-gray-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">High-Activity Security Zones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { location: 'Main Entrance', alerts: 15, risk: 'High' },
              { location: 'Parking Area', alerts: 8, risk: 'Medium' },
              { location: 'Building Perimeter', alerts: 6, risk: 'Medium' },
              { location: 'Side Gate', alerts: 3, risk: 'Low' },
              { location: 'Security Checkpoint', alerts: 12, risk: 'High' }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-700 rounded-lg bg-gray-700/30">
                <div>
                  <p className="font-medium text-white">{item.location}</p>
                  <p className="text-sm text-gray-400">{item.alerts} alerts this week</p>
                </div>
                <Badge 
                  className={
                    item.risk === 'High' ? 'bg-red-500/20 text-red-300 border-red-400' : 
                    item.risk === 'Medium' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-400' : 
                    'bg-gray-500/20 text-gray-300 border-gray-400'
                  }
                >
                  {item.risk} Risk
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}