# NSG Surveillance System - Category-Specific Flows

## Overview

Each surveillance category has a unique workflow tailored to its specific use case.

---

## 1️⃣ GENERAL SCREENING (Live Only)

**Use Case**: Continuous real-time security monitoring for general surveillance

**Complete Flow:**
```
Login → Entry Screen
  ↓
Select "General Screening"
  ↓
Camera Selection ← (Auto: Live Mode)
  ↓
Camera Connection Setup
  ↓
Dataset Upload
  ↓
Live Monitoring
  ↓
(Continuous surveillance with real-time alerts)
```

**Steps:**
1. ✅ Login with credentials
2. ✅ Click "General Screening" card
3. ✅ **Automatically enters Live Mode** (no mode selection screen)
4. ✅ Choose camera type (Webcam/IP/RTSP/Drone)
5. ✅ Configure and connect camera(s)
6. ✅ Upload target detection dataset
7. ✅ Start live monitoring

**Key Features:**
- ⚡ Fast access - skips mode selection
- 📹 Real-time video monitoring
- 🎯 Immediate threat detection
- 🚨 Automatic alerts
- 👥 Person and crowd detection
- 📊 Live analytics

**Why Live Only?**
General screening is designed for active, ongoing surveillance. Real-time monitoring is essential for immediate response to security situations.

---

## 2️⃣ TARGET FINDING (Live & Recorded)

**Use Case**: Identify and track specific persons or objects

**Live Mode Flow:**
```
Login → Entry Screen
  ↓
Select "Target Finding"
  ↓
Category Selection (Choose: LIVE or Recorded)
  ↓
Select "Live Feed Analysis"
  ↓
Camera Selection
  ↓
Camera Connection Setup
  ↓
Dataset Upload (Target photos)
  ↓
Live Monitoring
  ↓
(Real-time target matching and tracking)
```

**Recorded Mode Flow:**
```
Login → Entry Screen
  ↓
Select "Target Finding"
  ↓
Category Selection (Choose: Live or RECORDED)
  ↓
Select "Recorded Analysis"
  ↓
Setup Screen (Upload videos + targets)
  ↓
Processing
  ↓
Output Screen (Results)
```

**Key Features:**
- 🎯 Facial recognition
- 🔍 Object matching
- 📸 Multiple target upload
- 🔄 Cross-camera tracking
- ⏱️ Timestamp tracking
- 📊 Match confidence scores

**Why Both Modes?**
- **Live**: Real-time identification of suspects or persons of interest
- **Recorded**: Forensic analysis of past footage to find specific individuals

---

## 3️⃣ DRONE / ROBOT CAMS (Live & Recorded)

**Use Case**: Aerial and mobile surveillance systems

**Live Mode Flow:**
```
Login → Entry Screen
  ↓
Select "Drone / Robot Cams"
  ↓
Category Selection (Choose: LIVE or Recorded)
  ↓
Select "Live Feed Analysis"
  ↓
Camera Selection → Select "Drone Camera"
  ↓
Drone Connection Setup (IP, Control Port)
  ↓
Dataset Upload
  ↓
Live Monitoring
  ↓
(Real-time aerial surveillance)
```

**Recorded Mode Flow:**
```
Login → Entry Screen
  ↓
Select "Drone / Robot Cams"
  ↓
Category Selection (Choose: Live or RECORDED)
  ↓
Select "Recorded Analysis"
  ↓
Setup Screen (Upload drone footage)
  ↓
Processing
  ↓
Output Screen (Results)
```

**Key Features:**
- 🚁 Aerial view monitoring
- 📍 GPS tracking
- 🗺️ Area coverage mapping
- 🎥 HD video streams
- 🔄 Mobile patrol routes
- 🎯 Target tracking from above

**Why Both Modes?**
- **Live**: Active patrol and real-time area monitoring
- **Recorded**: Review flight footage and analyze patrol data

---

## 4️⃣ WEBCAMERA (Live Only)

**Use Case**: Direct webcam access for personal device surveillance

**Complete Flow:**
```
Login → Entry Screen
  ↓
Select "Webcamera"
  ↓
Setup Screen ← (Auto: Live Mode, Webcam selected)
  ↓
Dataset Upload
  ↓
Processing
  ↓
Output Screen
```

**Steps:**
1. ✅ Login with credentials
2. ✅ Click "Webcamera" card
3. ✅ **Automatically enters Live Mode with Webcam** (skips camera selection)
4. ✅ Upload target detection dataset
5. ✅ Start analysis
6. ✅ View results

**Key Features:**
- 💻 Direct device camera access
- ⚡ Instant setup
- 🎯 Personal surveillance
- 📸 Face matching
- 🔒 Secure access
- 📊 Quick analysis

**Why Live Only?**
Webcamera mode is designed for immediate, on-the-spot surveillance using the operator's own device. Real-time monitoring is the primary use case.

---

## Quick Comparison Table

| Category | Live Mode | Recorded Mode | Auto-Skip Screens |
|----------|-----------|---------------|-------------------|
| **General Screening** | ✅ Only option | ❌ Not available | Mode Selection |
| **Target Finding** | ✅ Available | ✅ Available | None |
| **Drone / Robot Cams** | ✅ Available | ✅ Available | None |
| **Webcamera** | ✅ Only option | ❌ Not available | Mode + Camera Selection |

---

## Navigation Back Buttons

### General Screening:
- From Camera Selection → **Entry Screen** (Dashboard)
- From Camera Connection → Camera Selection
- From Dataset Upload → Camera Connection
- From Live Monitoring → Dataset Upload

### Target Finding (Live):
- From Mode Selection → **Entry Screen**
- From Camera Selection → Mode Selection
- From Camera Connection → Camera Selection
- From Dataset Upload → Camera Connection
- From Live Monitoring → Dataset Upload

### Target Finding (Recorded):
- From Mode Selection → **Entry Screen**
- From Setup → Mode Selection
- From Processing → Setup
- From Output → Processing

### Drone (Live):
- Same as Target Finding Live

### Drone (Recorded):
- Same as Target Finding Recorded

### Webcamera:
- From Setup → **Entry Screen** (Dashboard)
- From Processing → Setup
- From Output → Processing

---

## Decision Tree

```
START: Which category do you need?

├─ Continuous general surveillance?
│  └─ Use: GENERAL SCREENING (Live only)
│     └─ Flow: Direct to camera setup → monitor
│
├─ Find specific person/object?
│  └─ Use: TARGET FINDING
│     ├─ Real-time search? → Live Mode
│     └─ Review footage? → Recorded Mode
│
├─ Aerial/mobile surveillance?
│  └─ Use: DRONE / ROBOT CAMS
│     ├─ Active patrol? → Live Mode
│     └─ Review flight? → Recorded Mode
│
└─ Quick personal check?
   └─ Use: WEBCAMERA (Live only)
      └─ Flow: Direct to dataset → analyze
```

---

## Best Practices

### General Screening:
✅ Use for: Entry points, public areas, perimeter monitoring  
✅ Setup: Multiple cameras covering different zones  
✅ Dataset: General threat objects (weapons, suspicious items)  

### Target Finding:
✅ Use for: Missing persons, suspect identification, VIP tracking  
✅ Setup: Cameras at key locations and exits  
✅ Dataset: Clear photos of target person/object  

### Drone:
✅ Use for: Large area coverage, event monitoring, perimeter patrol  
✅ Setup: Proper drone positioning and flight path  
✅ Dataset: Targets to identify from aerial view  

### Webcamera:
✅ Use for: Quick checks, personal surveillance, operator monitoring  
✅ Setup: Ensure good lighting and clear view  
✅ Dataset: Specific targets to match  

---

**Version**: 2.1  
**Last Updated**: October 9, 2025  
**Status**: Production Ready
