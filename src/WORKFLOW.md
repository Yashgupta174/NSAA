# NSG Surveillance System - Complete Workflow

## Updated Application Flow

### Full Navigation Path

```
┌─────────────────┐
│ WelcomeScreen   │
│ (Landing Page)  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│  LoginScreen    │
│ • User ID       │
│ • Password      │
│ • Role          │
└────────┬────────┘
         │
         v
┌─────────────────────────────────────┐
│         EntryScreen                 │
│         (Main Dashboard)            │
│  ┌───────────────────────────────┐  │
│  │ 4 Surveillance Categories:    │  │
│  │ • General Screening (LIVE)    │  │
│  │ • Target Finding              │  │
│  │ • Drone / Robot Cams          │  │
│  │ • Webcamera (LIVE)            │  │
│  └───────────────────────────────┘  │
└─────────┬───────────────────────────┘
          │
          ├──────────────────────────────────┐
          │                                  │
          │ (General/Webcam)                 │ (Target/Drone)
          │ Skip to Camera Selection         │
          v                                  v
┌─────────────────────────┐    ┌─────────────────────────┐
│  Direct to Camera       │    │  CategorySelection      │
│  Selection (Live)       │    │  Choose Analysis Mode:  │
│                         │    │  • Live Feed            │
│                         │    │  • Recorded             │
└─────────┬───────────────┘    └───┬─────────────────┬───┘
          │                        │                 │
          └────────────────────────┤ LIVE MODE       │ RECORDED MODE
                                   v                 v
    
═══════════════════════════════════════
LIVE MODE WORKFLOW (NEW FLOW)
═══════════════════════════════════════

┌─────────────────────────────────┐
│  CameraSelectionScreen          │
│  Choose Camera Type:            │
│  • Webcam (USB/Built-in)        │
│  • IP Camera (Network)          │
│  • RTSP Stream (Protocol)       │
│  • Drone Camera (Aerial)        │
└────────┬────────────────────────┘
         │
         v
┌─────────────────────────────────────────┐
│  CameraConnectionSetup (NEW)            │
│  ┌───────────────────────────────────┐  │
│  │ Configuration per Camera Type:    │  │
│  │                                   │  │
│  │ WEBCAM:                           │  │
│  │ • No inputs needed                │  │
│  │ • Click "Connect Camera"          │  │
│  │                                   │  │
│  │ IP CAMERA:                        │  │
│  │ • IP Address (required)           │  │
│  │ • Port (default: 8080)            │  │
│  │ • Username                        │  │
│  │ • Password                        │  │
│  │                                   │  │
│  │ RTSP STREAM:                      │  │
│  │ • RTSP URL (required)             │  │
│  │ • Username                        │  │
│  │ • Password                        │  │
│  │                                   │  │
│  │ DRONE CAMERA:                     │  │
│  │ • Drone IP (required)             │  │
│  │ • Control Port                    │  │
│  │ • Stream URL                      │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Features:                              │
│  • Add multiple cameras                 │
│  • Remove cameras                       │
│  • Test connection for each             │
│  • Status indicator (Connected/         │
│    Disconnected/Connecting)             │
│                                         │
│  [Proceed to Dataset Upload] Button     │
│  (Enabled only when all cameras are     │
│   connected)                            │
└────────┬────────────────────────────────┘
         │
         v
┌─────────────────────────────────────────┐
│  DatasetUploadScreen (NEW)              │
│  ┌───────────────────────────────────┐  │
│  │ Connected Cameras Summary:        │  │
│  │ • Shows all connected cameras     │  │
│  │ • Ready status indicator          │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Upload Target Dataset:                 │
│  • Drag & drop images or browse         │
│  • Multiple image upload                │
│  • Preview thumbnails                   │
│  • Remove individual images             │
│                                         │
│  Instructions:                          │
│  • Upload clear images of targets       │
│  • Multiple angles recommended          │
│  • High-quality photos preferred        │
│                                         │
│  [Start Analysis] Button                │
│  (Enabled when at least 1 image         │
│   is uploaded)                          │
└────────┬────────────────────────────────┘
         │
         v
┌──────────────────────────────────────────────┐
│  LiveCameraMonitoring                        │
│  ┌────────────┬──────────────────────────┐   │
│  │ LEFT       │ MAIN VIDEO AREA          │   │
│  │ SIDEBAR    │                          │   │
│  │            │  ┌────────────────────┐  │   │
│  │ Camera     │  │ Live Camera Feed   │  │   │
│  │ Sources:   │  │                    │  │   │
│  │ • IP Cam 1 │  │ [Video Display]    │  │   │
│  │ • IP Cam 2 │  │                    │  │   │
│  │            │  │ • REC indicator    │  │   │
│  │ [+ Add     │  │ • Timestamp        │  │   │
│  │  Camera]   │  │ • Camera name      │  │   │
│  │            │  │ • Detection boxes  │  │   │
│  │ AI         │  └────────────────────┘  │   │
│  │ Detection: │                          │   │
│  │ [Start AI] │                          │   │
│  │ [Stop AI]  │                          │   │
│  │            │                          │   │
│  │ Recent     │                          │   │
│  │ Detections:│                          │   │
│  │ • Person   │                          │   │
│  │ • Vehicle  │                          │   │
│  │ • 🚨 Gun   │  ← Threat Alert Popup    │   │
│  │ [Clear All]│     shows automatically  │   │
│  └────────────┴──────────────────────────┘   │
└──────────────────────────────────────────────┘

═══════════════════════════════════════
RECORDED MODE WORKFLOW
═══════════════════════════════════════

┌─────────────────────────────────┐
│  SetupScreen                    │
│  • Upload multiple video files  │
│  • Upload target dataset        │
│  [Start Analysis] Button        │
└────────┬────────────────────────┘
         │
         v
┌─────────────────────────────────┐
│  ProcessingScreen               │
│  • Analysis progress            │
│  • Real-time metrics            │
└────────┬────────────────────────┘
         │
         v
┌─────────────────────────────────┐
│  OutputScreen                   │
│  • Detection results            │
│  • Analytics dashboard          │
│  • Reports                      │
└─────────────────────────────────┘
```

## Detailed Step-by-Step Flow

### LIVE MODE - Step by Step

#### Step 1: Camera Type Selection
- User sees 4 camera type cards
- Each card shows features and description
- User clicks "Connect [Camera Type]"

#### Step 2: Camera Connection Setup (NEW)
**For Webcam:**
- Simple "Connect Camera" button
- No additional inputs required
- System requests browser camera permission

**For IP Camera:**
1. Enter IP Address (e.g., 192.168.1.100)
2. Enter Port (default: 8080)
3. Enter Username (optional)
4. Enter Password (optional)
5. Click "Connect Camera" button
6. System validates and connects
7. Status changes to "Connected"

**For RTSP Stream:**
1. Enter RTSP URL (e.g., rtsp://192.168.1.100:554/stream)
2. Enter Username (if required)
3. Enter Password (if required)
4. Click "Connect Camera" button
5. System validates stream
6. Status changes to "Connected"

**For Drone Camera:**
1. Enter Drone IP Address
2. Enter Control Port
3. Enter Stream URL path
4. Click "Connect Camera" button
5. System establishes drone connection
6. Status changes to "Connected"

**Multiple Cameras:**
- Click "[+ Add Another Camera]" button
- Repeat configuration for additional cameras
- Each camera can be removed (except the first)
- All cameras must be connected to proceed

**Proceed:**
- "Proceed to Dataset Upload" button appears
- Only enabled when ALL cameras show "Connected" status
- Click to move to next step

#### Step 3: Dataset Upload (NEW)
**Screen Elements:**
1. **Connected Cameras Summary** (Green card at top)
   - Shows count of connected cameras
   - Lists camera names
   - Shows "READY" status

2. **Upload Instructions** (Blue info card)
   - Explains purpose of dataset
   - Provides tips for better detection

3. **Upload Area**
   - Large drag-and-drop zone
   - "Select Images" button
   - Supports JPG, PNG, GIF
   - Max 10MB per file

4. **Uploaded Images Grid**
   - Shows thumbnails of uploaded images
   - Displays filename below each
   - "X" button to remove (on hover)
   - Count badge showing total images

5. **Start Analysis Button**
   - Large blue button at bottom
   - Only enabled when at least 1 image uploaded
   - Shows loading state when clicked
   - Transitions to Live Monitoring

#### Step 4: Live Monitoring
**Automatic Setup:**
- All connected cameras are listed in sidebar
- Video feed shows first camera
- AI detection is ready but not started
- No target images need to be uploaded again (already done in Step 3)

**User Actions:**
- Click "Start AI Detection" to begin
- Add more cameras if needed
- View detections in real-time
- Clear detection history
- Respond to threat alerts

**Threat Detection:**
- Automatic popup for dangerous objects
- Red highlighting for threats
- Detailed threat information
- Recommended actions
- Acknowledge or Take Action buttons

## Key Improvements in New Flow

### 1. **Separated Concerns**
- Camera setup is now independent
- Dataset upload is a distinct step
- Clear progression: Connect → Upload → Monitor

### 2. **Better User Experience**
- Step indicators (Step 1 of 2, Step 2 of 2)
- Clear instructions at each stage
- Visual feedback for all actions
- Progress is saved between steps

### 3. **Validation at Each Step**
- Can't proceed without connecting cameras
- Can't start analysis without dataset
- Clear error messages
- Success confirmations

### 4. **Multiple Camera Support**
- Add unlimited cameras
- Configure each independently
- Test each connection individually
- All must be connected before proceeding

### 5. **Simplified Live Monitoring**
- No redundant camera/dataset inputs
- Everything is pre-configured
- Focus on monitoring and detection
- Clean, organized interface

## Back Navigation

At any point, user can go back:
- From Camera Connection → Camera Selection
- From Dataset Upload → Camera Connection
- From Live Monitoring → Dataset Upload

All previously entered data is preserved when going back.

## Screen Indicators

Each screen shows:
- **Current Location**: Clear heading
- **Step Number**: "Step X of Y" badge
- **Status**: System Ready, Connected, etc.
- **Back Button**: Top-left arrow
- **Progress**: Visual indicators

---

**Last Updated**: October 9, 2025  
**Flow Version**: 2.0 (Restructured)
