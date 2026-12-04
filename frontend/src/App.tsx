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
import { GlucoseMonitorPage } from './pages/GlucoseMonitor';
import { AuthPage } from './pages/AuthPage';

// Mobile Proto Views
import { SplashPage } from './pages/01_Splash';
import { OnboardingPage } from './pages/02_Onboarding';
import { DiabetesTypeSelection } from './pages/DiabetesTypeSelection';

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <GlucoProvider>
          <Routes>
            {/* 1. Entry Flow in Exact Reference Order: 01 Splash -> 02 Onboarding -> Diabetes Type -> 03 Connect CGM */}
            <Route path="/" element={<SplashPage />} />
            <Route path="/splash" element={<SplashPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/diabetes-type" element={<DiabetesTypeSelection />} />
            <Route path="/connect-cgm" element={<ConnectDevicePage />} />
            <Route path="/landing" element={<LandingPage />} />

            {/* 2. Core App Screens (04–12 in Exact Reference Order inside Responsive Shell) */}
            <Route path="/dashboard" element={<WebLayout><DashboardPage /></WebLayout>} />
            <Route path="/monitor" element={<WebLayout><GlucoseMonitorPage /></WebLayout>} />
            <Route path="/forecast" element={<WebLayout><ForecastPage /></WebLayout>} />
            <Route path="/insights" element={<WebLayout><InsightsPage /></WebLayout>} />
            <Route path="/alerts" element={<WebLayout><AlertsPage /></WebLayout>} />
            <Route path="/log" element={<WebLayout><LogPage /></WebLayout>} />
            <Route path="/coach" element={<WebLayout><CoachPage /></WebLayout>} />
            <Route path="/learn" element={<WebLayout><LearnPage /></WebLayout>} />
            <Route path="/profile" element={<WebLayout><ProfilePage /></WebLayout>} />
            <Route path="/settings" element={<WebLayout><SettingsPage /></WebLayout>} />
            <Route path="/devices" element={<WebLayout><ConnectDevicePage /></WebLayout>} />
            <Route path="/auth" element={<WebLayout><AuthPage /></WebLayout>} />
            <Route path="/login" element={<WebLayout><AuthPage /></WebLayout>} />

            {/* 3. Mobile Preview */}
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
