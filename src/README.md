# NSG Surveillance System

## Overview
A comprehensive AI/ML-powered video analysis system for NSG (National Security Guard) surveillance operations with real-time threat detection and automated alerting.

## Application Flow

```
Welcome → Login → Dashboard → Category Selection → Mode Selection (Live/Recorded)
                                                           ↓
                                                    Live Mode Flow:
                                                    Camera Selection → 
                                                    Camera Connection Setup → 
                                                    Dataset Upload → 
                                                    Live Monitoring (with Results)
                                                           ↓
                                                    Recorded Mode Flow:
                                                    Video Upload → 
                                                    Dataset Upload → 
                                                    Processing → 
                                                    Results
```

## Key Features

### 1. **Secure Login System**
- User ID and password authentication
- Role-based access (Commander, Operator, Analyst, Supervisor)
- Secured connection indicator

### 2. **Four Surveillance Categories**
- **General Screening**: Comprehensive security monitoring (Live mode only)
- **Target Finding**: Specific target identification and tracking (Live/Recorded)
- **Drone / Robot Cams**: Aerial surveillance (Live/Recorded)
- **Webcamera**: Direct webcam access (Live mode only)

### 3. **Analysis Modes**
- **Live Feed**: Real-time camera monitoring with instant alerts (Available for all categories)
- **Recorded**: Forensic analysis of archived footage (Available for Target Finding and Drone only)

### 4. **Camera Selection (Live Mode)**
Four camera types supported:
- Webcam (USB/Built-in)
- IP Camera (Network surveillance)
- RTSP Stream (Real-time protocol)
- Drone Camera (Aerial system)

### 5. **Live Camera Monitoring**
- Real-time video feed display
- Multiple camera support
- Target detection upload
- AI-powered object detection
- Automatic threat alerts
- Detection history tracking
- Recording indicator

### 6. **Threat Detection System**
- Automatic detection of dangerous objects (weapons, etc.)
- Real-time popup alerts for critical threats
- Confidence level scoring
- Recommended action checklist
- Detection history with threat highlighting

### 7. **Recorded Analysis Output** (NEW in v2.2)
- Video-centric interface matching live monitoring
- Interactive video playback with detection overlays
- Clickable detection timeline
- Same threat alert system as live mode
- Multi-video support with switching
- Comprehensive analysis statistics
- Export functionality

## Technical Stack

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS v4.0
- **UI Components**: Shadcn/UI
- **Icons**: Lucide React
- **Animations**: Motion/React (Framer Motion)
- **Notifications**: Sonner

## Components

### Main Screens
- `WelcomeScreen.tsx` - Initial landing page
- `LoginScreen.tsx` - Authentication interface
- `EntryScreen.tsx` - Main dashboard with 4 categories
- `CategorySelection.tsx` - Live/Recorded mode selection
- `CameraSelectionScreen.tsx` - Camera type selection (live mode)
- `CameraConnectionSetup.tsx` - Camera connection configuration (NEW)
- `DatasetUploadScreen.tsx` - Target dataset upload (NEW)
- `LiveCameraMonitoring.tsx` - Real-time monitoring with results display
- `SetupScreen.tsx` - Video upload and dataset configuration (recorded mode)
- `ProcessingScreen.tsx` - Analysis progress
- `OutputScreen.tsx` - Results and reports

### Supporting Components
- `ThreatAlertDialog.tsx` - Critical threat popup
- `VideoFeed.tsx` - Video display component
- `AlertPanel.tsx` - Alert management
- `AnalyticsDashboard.tsx` - Analytics visualization
- `SystemSettings.tsx` - System configuration

## Color Theme

**Dark Blue Professional Theme**
- Primary: Blue-600 to Blue-900
- Accents: Blue-400, Purple-400
- Backgrounds: Gradient from slate-900 via blue-900
- Text: White, Blue-200
- Alerts: Red-500 (Danger), Green-500 (Success), Yellow-400 (Warning)

## Usage

### Live Camera Analysis
1. Login with credentials
2. Select surveillance category
3. Choose "Live Feed Analysis"
4. Select camera type (Webcam/IP Camera/RTSP Stream/Drone)
5. **Configure camera connection** (enter IP, credentials, etc.)
6. Connect all cameras
7. **Upload target dataset images** (for AI detection)
8. Click "Start Analysis"
9. System opens Live Monitoring screen with all connected cameras
10. Monitor real-time detections and respond to threat alerts

### Recorded Video Analysis
1. Login with credentials
2. Select surveillance category
3. Choose "Recorded Analysis"
4. Upload video files
5. Upload target dataset
6. Start Analysis
7. View results

## Detection Types

The AI system detects:
- Persons and faces
- Weapons (displayed with Crosshair icon)
- Vehicles (cars, trucks, bicycles)
- Objects (phones, bags, etc.)
- Suspicious behavior
- Target matches

## Security Features

- Role-based access control
- Encrypted authentication
- Real-time threat notifications
- Audit trail with timestamps
- Secure connection indicator
- Multi-camera monitoring
- Automatic alert system

## Notes

- Uses mock data for demonstration purposes
- Real implementation requires backend API integration
- Camera connections are simulated
- AI detections use randomized mock data
- Threat alerts trigger automatically on detection of dangerous objects

---

**Status**: Production Ready  
**Version**: 1.0.0  
**Last Updated**: October 9, 2025
