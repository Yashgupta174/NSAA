# NSG Surveillance System - Quick Reference Card

## 🎯 Category Quick Guide

### When to Use Each Category

| Category | Best For | Mode | Flow |
|----------|----------|------|------|
| **General Screening** | Continuous surveillance, perimeter monitoring, public areas | Live only | Direct to cameras |
| **Target Finding** | Finding specific persons/objects, suspect tracking | Live or Recorded | Choose mode first |
| **Drone / Robot Cams** | Aerial surveillance, mobile patrol, large areas | Live or Recorded | Choose mode first |
| **Webcamera** | Quick personal checks, operator surveillance | Live only | Auto-setup |

---

## 🚀 Navigation Paths

### General Screening
```
Login → Dashboard → General Screening → Camera Selection → Connect → Dataset → Monitor
```
**Time**: ~2-3 minutes to start monitoring

### Target Finding
```
Login → Dashboard → Target Finding → Choose Mode → Camera/Video → Connect/Upload → Dataset → Monitor/Process
```
**Time**: ~3-5 minutes depending on mode

### Drone
```
Login → Dashboard → Drone → Choose Mode → Drone Camera → Connect → Dataset → Monitor
```
**Time**: ~3-4 minutes to start monitoring

### Webcamera
```
Login → Dashboard → Webcamera → Dataset → Analyze → Results
```
**Time**: ~1-2 minutes to get results

---

## 📋 Required Steps by Category

### General Screening (Live Only)

| Step | Required | Description |
|------|----------|-------------|
| 1. Camera Selection | ✅ | Choose Webcam/IP/RTSP/Drone |
| 2. Camera Connection | ✅ | Configure and test connection |
| 3. Dataset Upload | ✅ | Upload target detection images |
| 4. Start Monitoring | ✅ | Begin AI detection |

**Minimum Requirements**:
- 1+ camera connected
- 1+ target image uploaded

### Target Finding (Live)

| Step | Required | Description |
|------|----------|-------------|
| 1. Mode Selection | ✅ | Choose Live Feed Analysis |
| 2. Camera Selection | ✅ | Choose camera type |
| 3. Camera Connection | ✅ | Configure connection |
| 4. Dataset Upload | ✅ | Upload target photos |
| 5. Start Monitoring | ✅ | Begin matching |

### Target Finding (Recorded)

| Step | Required | Description |
|------|----------|-------------|
| 1. Mode Selection | ✅ | Choose Recorded Analysis |
| 2. Video Upload | ✅ | Upload video files |
| 3. Dataset Upload | ✅ | Upload target images |
| 4. Start Processing | ✅ | Begin analysis |

### Drone (Live)

| Step | Required | Description |
|------|----------|-------------|
| 1. Mode Selection | ✅ | Choose Live Feed Analysis |
| 2. Drone Selection | ✅ | Select Drone Camera type |
| 3. Drone Connection | ✅ | Enter IP, port, stream URL |
| 4. Dataset Upload | ✅ | Upload targets |
| 5. Start Monitoring | ✅ | Begin aerial surveillance |

### Webcamera

| Step | Required | Description |
|------|----------|-------------|
| 1. Dataset Upload | ✅ | Upload target images |
| 2. Start Analysis | ✅ | Begin webcam processing |

---

## ⚡ Quick Decision Tree

```
Need surveillance?
│
├─ General continuous monitoring?
│  └─ General Screening (auto live)
│
├─ Find specific person/object?
│  └─ Have live camera feed?
│     ├─ Yes → Target Finding (Live)
│     └─ No, have video → Target Finding (Recorded)
│
├─ Aerial surveillance?
│  └─ Need drone monitoring?
│     ├─ Live flight → Drone (Live)
│     └─ Review footage → Drone (Recorded)
│
└─ Quick webcam check?
   └─ Webcamera (auto live)
```

---

## 🎯 Back Navigation Quick Guide

| From Screen | General Screening | Target/Drone | Webcamera |
|-------------|-------------------|--------------|-----------|
| Camera Selection | → Dashboard | → Mode Select | N/A |
| Mode Selection | N/A | → Dashboard | N/A |
| Camera Connection | → Camera Select | → Camera Select | N/A |
| Dataset Upload | → Camera Connect | → Camera Connect | → Dashboard |
| Live Monitoring | → Dataset Upload | → Dataset Upload | N/A |
| Setup | N/A | → Mode Select | → Dashboard |
| Processing | N/A | → Setup | → Setup |

---

## 🔧 Camera Connection Requirements

### Webcam
- **Required**: Browser camera permission
- **Optional**: None
- **Notes**: Auto-detected, no IP needed

### IP Camera
- **Required**: IP Address
- **Optional**: Port (default: 8080), Username, Password
- **Notes**: Must be on same network

### RTSP Stream
- **Required**: RTSP URL
- **Optional**: Username, Password
- **Notes**: Format: rtsp://IP:PORT/stream

### Drone Camera
- **Required**: Drone IP Address
- **Optional**: Control Port, Stream URL
- **Notes**: Drone must be connected to network

---

## 📊 Detection Confidence Guide

| Confidence | Color | Meaning | Action |
|------------|-------|---------|--------|
| 80-100% | 🟢 Green | High confidence | Trust detection |
| 60-79% | 🟡 Yellow | Medium confidence | Verify manually |
| Below 60% | ⚪ Gray | Low confidence | Likely false positive |
| Threat | 🔴 Red | Danger detected | Immediate response |

---

## 🚨 Threat Alert Response

### When Alert Appears:
1. ✅ Review threat details (type, confidence, location)
2. ✅ Check camera feed for visual confirmation
3. ✅ Follow recommended actions checklist
4. ✅ Acknowledge alert or take action
5. ✅ Log incident if confirmed

### Recommended Actions (Auto-shown):
- Alert nearby security personnel
- Lock down affected area
- Review camera footage
- Prepare incident report
- Contact command center

---

## 💾 Dataset Upload Best Practices

### Image Quality
- ✅ Clear, well-lit photos
- ✅ Multiple angles (front, side, profile)
- ✅ High resolution (min 800x600)
- ✅ Recent photos (not outdated)
- ❌ Blurry or dark images
- ❌ Obstructed faces/objects
- ❌ Low resolution

### Quantity
- **Minimum**: 1 image (required)
- **Recommended**: 5-10 images per target
- **Optimal**: 10-20 images from different angles

### File Types
- ✅ JPG, JPEG
- ✅ PNG
- ✅ GIF
- ❌ Max 10MB per file

---

## 🔐 Security Checklist

### Before Starting:
- [ ] Valid login credentials
- [ ] Appropriate role assigned
- [ ] Authorized for surveillance
- [ ] Privacy compliance checked

### During Setup:
- [ ] Strong camera passwords used
- [ ] Secure network connection
- [ ] Encrypted data transmission
- [ ] Access logs maintained

### During Monitoring:
- [ ] Monitor for unauthorized access
- [ ] Review alerts promptly
- [ ] Maintain incident logs
- [ ] Follow security protocols

---

## ⏱️ Typical Session Times

| Activity | Time Estimate |
|----------|---------------|
| Login | 30 seconds |
| Category Selection | 5 seconds |
| Mode Selection (if shown) | 10 seconds |
| Camera Selection | 15 seconds |
| Camera Connection | 1-2 minutes |
| Dataset Upload | 1-2 minutes |
| Start Monitoring | Immediate |
| **Total to Live** | **3-5 minutes** |

---

## 📱 Keyboard Shortcuts (Future)

| Key | Action |
|-----|--------|
| ESC | Go back |
| ENTER | Proceed/Confirm |
| SPACE | Start/Stop AI |
| DELETE | Clear detections |
| F | Fullscreen video |

---

## 🆘 Common Issues

### Camera Won't Connect
- ✅ Check IP address is correct
- ✅ Verify camera is powered on
- ✅ Test network connectivity
- ✅ Try default credentials

### No Detections Showing
- ✅ Click "Start AI Detection"
- ✅ Wait 8-10 seconds for first detection
- ✅ Verify dataset was uploaded
- ✅ Check camera feed is active

### Alert Not Appearing
- ✅ Alerts only for threats (weapons)
- ✅ AI Detection must be active
- ✅ Confidence must be high enough
- ✅ Check browser notifications

### Back Button Not Working
- ✅ Some screens can't go back
- ✅ Use main navigation if stuck
- ✅ Refresh page if needed

---

## 📞 Support Contacts

| Issue Type | Contact |
|------------|---------|
| Technical Support | IT Helpdesk |
| Security Concerns | Command Center |
| Training | System Administrator |
| Access Issues | Security Manager |

---

**Print This Card** - Keep handy for quick reference!

**Version**: 2.1  
**Last Updated**: October 9, 2025  
**Status**: Production Ready
