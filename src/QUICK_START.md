# NSG Surveillance System - Quick Start Guide

## 🎯 New Flow Overview

The application now has a **structured 3-step process** for live camera monitoring:

```
Camera Selection → Camera Connection → Dataset Upload → Live Monitoring
```

## 🚀 Quick Start Steps

### 1. Login
- Enter User ID
- Enter Password
- Select Role (Commander/Operator/Analyst/Supervisor)
- Click "ACCESS SYSTEM"

### 2. Choose Surveillance Category
Select from 4 options:
- **General Screening** - Comprehensive security monitoring (Live mode only - goes directly to camera selection)
- **Target Finding** - Specific target identification (Choose Live or Recorded)
- **Drone / Robot Cams** - Aerial surveillance (Choose Live or Recorded)
- **Webcamera** - Direct webcam access (Live mode only - skips to setup)

### 3. Select Analysis Mode (For Target Finding & Drone Only)
- **Live Feed Analysis** - Real-time monitoring (follows new flow)
- **Recorded Analysis** - Process archived footage

**Note:** General Screening and Webcamera categories automatically use Live mode and skip this step.

## 📹 Live Mode - Detailed Steps

### Step 1: Select Camera Type
Choose from:
- **Webcam** - Simple plug-and-play
- **IP Camera** - Network surveillance
- **RTSP Stream** - Streaming protocol
- **Drone Camera** - Aerial system

### Step 2: Configure Camera Connection

#### For Webcam:
- No configuration needed
- Just click "Connect Camera"

#### For IP Camera:
1. Enter IP Address (e.g., `192.168.1.100`)
2. Enter Port (default: `8080`)
3. Enter Username (optional)
4. Enter Password (optional)
5. Click "Connect Camera"
6. Wait for "Connected" status

#### For RTSP Stream:
1. Enter RTSP URL (e.g., `rtsp://192.168.1.100:554/stream`)
2. Enter Username (if required)
3. Enter Password (if required)
4. Click "Connect Camera"

#### For Drone Camera:
1. Enter Drone IP Address
2. Enter Control Port
3. Enter Stream URL
4. Click "Connect Camera"

**Adding Multiple Cameras:**
- Click "[+ Add Another Camera]"
- Configure each camera
- Connect all cameras
- Click "Proceed to Dataset Upload" when all are connected

### Step 3: Upload Target Dataset

1. **Review Connected Cameras**
   - See summary of all connected cameras
   - Verify "READY" status

2. **Upload Target Images**
   - Click "Select Images" or drag & drop
   - Upload JPG, PNG, or GIF files
   - Each file max 10MB
   - Upload multiple images for better accuracy

3. **Review Uploads**
   - Preview thumbnails
   - Remove images if needed (hover and click X)
   - See total count

4. **Start Analysis**
   - Click "Start Analysis" button
   - System initializes AI detection
   - Automatically transitions to Live Monitoring

### Step 4: Live Monitoring (Automatic)

**What You'll See:**
- All connected cameras listed in left sidebar
- Main video feed area showing live stream
- AI Detection controls
- Recent detections panel

**Actions Available:**
1. **Start AI Detection**
   - Click "Start AI Detection" button
   - System begins analyzing video in real-time
   - Detections appear in right panel

2. **Add More Cameras**
   - Click "[+ Add Another Camera]"
   - Configure and connect additional sources

3. **Monitor Detections**
   - View recent detections in sidebar
   - Green cards = normal detections
   - Red cards = threat detections

4. **Respond to Threats**
   - Automatic popup for critical threats
   - Review threat details
   - Take recommended actions
   - Acknowledge or respond

## 🎬 Recorded Mode - Steps

### For Recorded Video Analysis:
1. Select category
2. Choose "Recorded Analysis"
3. Upload video files (multiple supported)
4. Upload target dataset images
5. Click "Start Analysis"
6. View processing progress
7. Review results and reports

## ⚡ Key Features

### Multi-Camera Support
- Connect unlimited cameras
- Mix camera types
- Independent configuration
- Simultaneous monitoring

### AI Detection
- Real-time object detection
- Face recognition
- Weapon detection
- Vehicle identification
- Custom target matching

### Threat Alerts
- Automatic threat detection
- Popup alerts for critical threats
- Confidence level scoring
- Recommended actions
- Acknowledgment system

### Detection Types
- ✅ Person/Face
- ✅ Vehicles (Cars, Trucks, Bikes)
- ✅ Weapons (shown with crosshair icon)
- ✅ Objects (Phones, Bags, etc.)
- ✅ Custom targets from dataset

## 🔧 Tips for Best Results

### Camera Connection:
- Use stable network connections
- Verify camera IP addresses are correct
- Test each camera before proceeding
- Use strong passwords for security

### Dataset Upload:
- Upload clear, well-lit images
- Include multiple angles of targets
- Use recent photos
- 5-10 images per target recommended
- Higher resolution = better accuracy

### Live Monitoring:
- Start with fewer cameras, add more as needed
- Monitor detection confidence levels
- Clear old detections regularly
- Respond to alerts promptly

## 🔐 Security Notes

- All camera credentials are processed securely
- Role-based access control enforced
- Audit trail maintained
- Real-time notifications for threats
- Encrypted connections (indicated in login)

## 📊 Detection Confidence Levels

- **80%+** = High confidence (Green)
- **60-79%** = Medium confidence (Yellow)
- **Below 60%** = Low confidence (Gray)
- **Threats** = Always highlighted in RED

## 🆘 Troubleshooting

### Camera Won't Connect:
- Verify IP address is correct
- Check network connectivity
- Ensure camera is powered on
- Try default credentials (admin/admin)

### No Detections Appearing:
- Ensure "Start AI Detection" is clicked
- Verify dataset was uploaded
- Check camera feed is active
- Wait 8-10 seconds between detections

### Threat Alert Not Showing:
- Alerts only show for dangerous objects (Guns, Weapons)
- Ensure AI Detection is active
- Check confidence level is high enough

## 📱 Browser Requirements

- Modern browser (Chrome, Firefox, Edge)
- JavaScript enabled
- Camera permissions (for webcam mode)
- Stable internet connection

---

**Need Help?** Contact your system administrator

**Version:** 2.0  
**Last Updated:** October 9, 2025
