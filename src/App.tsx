import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LoginScreen, LoginDomain } from './components/LoginScreen';
import { SignupScreen } from './components/SignupScreen';
import { EntryScreen } from './components/EntryScreen';
import { CategorySelection } from './components/CategorySelection';
import { CameraSelectionScreen } from './components/CameraSelectionScreen';
import { CameraConnectionSetup } from './components/CameraConnectionSetup';
import { ArmyCameraSetup } from './components/ArmyCameraSetup';
import { LiveCameraMonitoring } from './components/LiveCameraMonitoring';
import { ArmyCommandCenter } from './components/ArmyCommandCenter';
import { ArmyPostActionAnalysis } from './components/ArmyPostActionAnalysis';
import { TargetUploadScreen } from './components/TargetUploadScreen';
import { MediaUploadScreen } from './components/MediaUploadScreen';
import { SetupScreen } from './components/SetupScreen';
import { ProcessingScreen } from './components/ProcessingScreen';
import { OutputScreen } from './components/OutputScreen';
import { GeneralScreeningOutput } from './components/GeneralScreeningOutput';
import { AdminDashboard } from './components/AdminDashboard';
import { GeneralDashboard } from './components/GeneralDashboard';
import { ArmyRecordedSetup } from './components/ArmyRecordedSetup';
import { Toaster } from './components/ui/sonner';

type Screen =
  | 'welcome'
  | 'login'
  | 'signup'
  | 'entry'
  | 'category'
  | 'cameraSelection'
  | 'cameraConnection'
  | 'targetUpload'
  | 'mediaUpload'
  | 'datasetUpload'
  | 'liveMonitoring'
  | 'setup'
  | 'processing'
  | 'output'
  | 'adminDashboard'
  | 'generalDashboard'
  | 'armyCommandCenter'
  | 'armyPostAction'
  | 'armyRecordedSetup';

type AppState = {
  screen: Screen;
  category?: 'general' | 'army';
  mode?: 'live' | 'recorded';
  cameraType?: 'webcam' | 'ip' | 'rtsp' | 'drone' | 'phone';
  connectedCameras?: Array<{ id: string; name: string; type: string }>;
  targetImages?: File[];
  recordedVideos?: File[];
  setupConfig?: any;
  results?: any;
};

function AppInner() {
  const { user, isLoading, logout } = useAuth();
  const [appState, setAppState] = useState<AppState>({ screen: 'welcome' });

  // Listen for 401 unauthorized from API interceptor — redirect to login without page reload
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
      setAppState({ screen: 'login' });
    };
    window.addEventListener('nsa:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('nsa:unauthorized', handleUnauthorized);
  }, [logout]);

  // Auto-redirect if already logged in (e.g. page refresh) — only when on welcome/login screens
  useEffect(() => {
    if (!isLoading && user && appState.screen === 'login') {
      redirectByRole(user.role as LoginDomain);
    }
  }, [isLoading, user, appState.screen]);

  const redirectByRole = (role: LoginDomain) => {
    if (role === 'admin') {
      setAppState({ screen: 'adminDashboard' });
    } else if (role === 'general') {
      setAppState({ screen: 'generalDashboard' });
    } else if (role === 'army') {
      setAppState({ screen: 'category', category: 'army' });
    }
  };

  // ── Welcome ───────────────────────────────────────────────────────────────
  const handleWelcomeContinue = () => setAppState({ screen: 'login' });

  // ── Login ─────────────────────────────────────────────────────────────────
  const handleLogin = (domain: LoginDomain) => {
    redirectByRole(domain);
  };

  // ── Signup ────────────────────────────────────────────────────────────────
  const handleSignupSuccess = (role: string) => {
    redirectByRole(role as LoginDomain);
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    logout();
    setAppState({ screen: 'login' });
  };

  // ── Army: Mode Selection ──────────────────────────────────────────────────
  const handleModeSelect = (mode: 'live' | 'recorded') => {
    if (appState.category === 'army') {
      if (mode === 'live') {
        setAppState({ ...appState, screen: 'cameraConnection', mode });
      } else {
        setAppState({ ...appState, screen: 'armyRecordedSetup', mode });
      }
    } else {
      setAppState({ ...appState, screen: 'cameraSelection', mode });
    }
  };

  // ── Target Dataset Upload ─────────────────────────────────────────────────
  const handleTargetUploadComplete = (images: File[]) => {
    if (appState.mode === 'live') {
      setAppState({ ...appState, screen: 'armyCommandCenter', targetImages: images });
    } else {
      setAppState({ ...appState, screen: 'mediaUpload', targetImages: images });
    }
  };

  // ── Recorded Media Upload ─────────────────────────────────────────────────
  const handleMediaUploadComplete = (videos: File[]) => {
    setAppState({ ...appState, screen: 'processing', recordedVideos: videos });
  };

  // ── Camera type ───────────────────────────────────────────────────────────
  const handleCameraTypeSelect = (cameraType: 'webcam' | 'ip' | 'rtsp' | 'drone' | 'phone') => {
    setAppState({ ...appState, screen: 'cameraConnection', cameraType });
  };

  const handleArmyRecordedComplete = (targets: File[], videos: File[]) => {
    setAppState({ 
      ...appState, 
      screen: 'armyPostAction', 
      targetImages: targets, 
      recordedVideos: videos 
    });
  };

  // ── Camera connected → Flow bridge ───────────────────────────────────────
  const handleCameraConnectionComplete = (cameras: Array<{ id: string; name: string; type: string }>, targetImages?: File[]) => {
    if (appState.category === 'army') {
      // If targets were already injected during camera setup, go straight to command center
      if (targetImages && targetImages.length > 0) {
        setAppState({ 
          ...appState, 
          screen: 'armyCommandCenter', 
          connectedCameras: cameras, 
          targetImages: targetImages 
        });
      } else {
        setAppState({ ...appState, screen: 'targetUpload', connectedCameras: cameras });
      }
    } else {
      setAppState({ ...appState, screen: 'liveMonitoring', connectedCameras: cameras });
    }
  };

  // ── Setup complete → Processing ───────────────────────────────────────────
  const handleSetupComplete = (config: any) => {
    setAppState({ ...appState, screen: 'processing', setupConfig: config });
  };

  // ── Processing complete → Output ──────────────────────────────────────────
  const handleProcessingComplete = (results: any) => {
    if (appState.category === 'army' && appState.mode === 'recorded') {
       setAppState({ ...appState, screen: 'armyPostAction', results });
    } else {
      const enhancedResults = { ...results, videos: appState.setupConfig?.videos || [] };
      setAppState({ ...appState, screen: 'output', results: enhancedResults });
    }
  };

  // ── Live monitoring done → Processing ─────────────────────────────────────
  const handleLiveMonitoringComplete = () => {
    setAppState({ ...appState, screen: 'processing', setupConfig: { cameraType: appState.cameraType } });
  };

  // ── Output / new analysis ─────────────────────────────────────────────────
  const handleNewAnalysis = () => setAppState({ screen: 'login' });

  // ── Back helpers ──────────────────────────────────────────────────────────
  const handleBackToLogin = () => setAppState({ screen: 'login' });
  const handleBackToCategory = () => setAppState({ screen: 'category', category: appState.category });
  const handleBackToCameraConnection = () =>
    setAppState({ screen: 'cameraConnection', category: appState.category, mode: appState.mode, cameraType: appState.cameraType });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400" />
          <p className="text-blue-300 text-sm tracking-wider">INITIALIZING SYSTEM…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dark">
      <Toaster />

      {appState.screen === 'welcome' && <WelcomeScreen onContinue={handleWelcomeContinue} />}

      {appState.screen === 'login' && <LoginScreen onLogin={handleLogin} onSignup={() => setAppState({ screen: 'signup' })} />}

      {appState.screen === 'signup' && (
        <SignupScreen
          onBack={() => setAppState({ screen: 'login' })}
          onSuccess={handleSignupSuccess}
        />
      )}

      {appState.screen === 'adminDashboard' && <AdminDashboard onBack={handleLogout} />}

      {appState.screen === 'generalDashboard' && <GeneralDashboard onBack={handleLogout} />}

      {appState.screen === 'entry' && (
        <EntryScreen onCategorySelect={(cat) => {
          if (cat === 'general') {
            setAppState({ screen: 'cameraConnection', category: 'general', mode: 'live', cameraType: 'ip' });
          } else {
            setAppState({ screen: 'category', category: 'army' });
          }
        }} />
      )}

      {appState.screen === 'category' && appState.category && (
        <CategorySelection
          category={appState.category}
          onBack={handleBackToLogin}
          onModeSelect={handleModeSelect}
        />
      )}

      {appState.screen === 'cameraSelection' && (
        <CameraSelectionScreen
          onBack={handleBackToCategory}
          onCameraTypeSelect={handleCameraTypeSelect}
        />
      )}

      {appState.screen === 'cameraConnection' && (
        appState.category === 'army' ? (
          <ArmyCameraSetup 
            onBack={handleBackToCategory}
            onComplete={handleCameraConnectionComplete}
          />
        ) : (
          <CameraConnectionSetup
            cameraType={appState.cameraType || 'ip'}
            onBack={handleBackToLogin}
            onComplete={handleCameraConnectionComplete}
          />
        )
      )}

      {appState.screen === 'targetUpload' && (
        <TargetUploadScreen
          onBack={handleBackToCategory}
          onComplete={handleTargetUploadComplete}
        />
      )}

      {appState.screen === 'mediaUpload' && (
        <MediaUploadScreen
          targetImages={appState.targetImages || []}
          onBack={handleBackToCategory}
          onComplete={handleMediaUploadComplete}
        />
      )}

      {appState.screen === 'armyRecordedSetup' && (
        <ArmyRecordedSetup
          onBack={handleBackToCategory}
          onComplete={handleArmyRecordedComplete}
        />
      )}


      {appState.screen === 'liveMonitoring' && appState.cameraType && (
        <LiveCameraMonitoring
          cameraType={appState.cameraType}
          cameras={appState.connectedCameras || []}
          onBack={handleBackToCameraConnection}
          onComplete={handleLiveMonitoringComplete}
        />
      )}

      {appState.screen === 'setup' && appState.category && appState.mode && (
        <SetupScreen
          category={appState.category}
          mode={appState.mode}
          onBack={handleBackToCategory}
          onComplete={handleSetupComplete}
        />
      )}

      {appState.screen === 'processing' && appState.category && (
        <ProcessingScreen
          category={appState.category}
          mode={appState.mode ?? 'live'}
          onBack={handleBackToLogin}
          onComplete={handleProcessingComplete}
        />
      )}

      {appState.screen === 'output' && appState.results && (
        <>
          {appState.category === 'general' ? (
            <GeneralScreeningOutput onBack={handleBackToLogin} onNewAnalysis={handleNewAnalysis} />
          ) : (
             <OutputScreen results={appState.results} onBack={handleBackToLogin} onNewAnalysis={handleNewAnalysis} />
          )}
        </>
      )}

      {appState.screen === 'armyCommandCenter' && (
        <ArmyCommandCenter 
          onBack={handleBackToCategory} 
          targetImages={appState.targetImages}
          connectedCameras={appState.connectedCameras}
        />
      )}

      {appState.screen === 'armyPostAction' && (
        <ArmyPostActionAnalysis 
          onBack={handleBackToCategory} 
          recordedVideos={appState.recordedVideos}
          targetImages={appState.targetImages}
          results={appState.results}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
