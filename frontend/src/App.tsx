import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { GlucoProvider } from './store/GlucoContext';
import { WebLayout } from './components/WebLayout';
import { MobileFrame } from './components/MobileFrame';

// Landing Page
import { LandingPage } from './pages/LandingPage';

// Web App Pages
import { DashboardPage } from './pages/04_Dashboard';
import { ForecastPage } from './pages/05_Forecast';
import { InsightsPage } from './pages/06_Insights';
import { AlertsPage } from './pages/07_Alerts';
import { LogPage } from './pages/08_Log';
import { CoachPage } from './pages/09_Coach';
import { LearnPage } from './pages/10_Learn';
import { ProfilePage } from './pages/11_Profile';
import { SettingsPage } from './pages/12_Settings';
import { ConnectDevicePage } from './pages/03_ConnectDevice';
import { AuthPage } from './pages/AuthPage';

// Mobile Proto Views
import { SplashPage } from './pages/01_Splash';
import { OnboardingPage } from './pages/02_Onboarding';

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <GlucoProvider>
          <Routes>
            {/* 1. Flagship Landing Page */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/landing" element={<LandingPage />} />

            {/* 2. Core Full-Screen Web App (Wrapped in WebLayout) */}
            <Route path="/dashboard" element={<WebLayout><DashboardPage /></WebLayout>} />
            <Route path="/forecast" element={<WebLayout><ForecastPage /></WebLayout>} />
            <Route path="/insights" element={<WebLayout><InsightsPage /></WebLayout>} />
            <Route path="/alerts" element={<WebLayout><AlertsPage /></WebLayout>} />
            <Route path="/log" element={<WebLayout><LogPage /></WebLayout>} />
            <Route path="/coach" element={<WebLayout><CoachPage /></WebLayout>} />
            <Route path="/learn" element={<WebLayout><LearnPage /></WebLayout>} />
            <Route path="/profile" element={<WebLayout><ProfilePage /></WebLayout>} />
            <Route path="/settings" element={<WebLayout><SettingsPage /></WebLayout>} />
            <Route path="/connect-cgm" element={<WebLayout><ConnectDevicePage /></WebLayout>} />
            <Route path="/auth" element={<WebLayout><AuthPage /></WebLayout>} />
            <Route path="/login" element={<WebLayout><AuthPage /></WebLayout>} />

            {/* 3. Mobile Device Prototype Previews (Wrapped in MobileFrame) */}
            <Route path="/splash" element={<MobileFrame><SplashPage /></MobileFrame>} />
            <Route path="/onboarding" element={<MobileFrame><OnboardingPage /></MobileFrame>} />
            <Route path="/mobile" element={<MobileFrame><DashboardPage /></MobileFrame>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </GlucoProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
