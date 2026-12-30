import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from './store';
import { setProfile, logout } from './store/slices/authSlice';
import { setResult, clearDoshaState } from './store/slices/doshaSlice';
import { setCurrentPlan, clearDietState } from './store/slices/dietSlice';
import { setSummary, clearAnalyticsState } from './store/slices/analyticsSlice';
import { clearReminderState } from './store/slices/reminderSlice';
import { axiosClient } from './api/axiosClient';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { muiTheme } from './theme/muiTheme';

import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { BotanicalBackground } from './components/common/BotanicalBackground';

import { AuthPage } from './pages/AuthPage';
import { AboutUsPage } from './pages/AboutUsPage';
import { DashboardPage } from './pages/DashboardPage';
import { PrakritiQuizPage } from './pages/PrakritiQuizPage';
import { DoshaDietPlanPage } from './pages/DoshaDietPlanPage';
import { DiseaseDietPlannerPage } from './pages/DiseaseDietPlannerPage';
import { WomensHealthPage } from './pages/WomensHealthPage';
import { YogaModulePage } from './pages/YogaModulePage';
import { ViruddhaCheckerPage } from './pages/ViruddhaCheckerPage';
import { SeasonalRitucharyaPage } from './pages/SeasonalRitucharyaPage';
import { RecipeExplorerPage } from './pages/RecipeExplorerPage';
import { RemindersPage } from './pages/RemindersPage';
import { SmartReminderEngine } from './components/reminders/SmartReminderEngine';
import { ProfilePage } from './pages/ProfilePage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { ErrorBoundary } from './components/common/ErrorBoundary';

export function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const [activeTab, setActiveTab] = useState<string>(() => {
    const redirect = sessionStorage.getItem('ayurwell_redirect_tab');
    if (redirect) {
      sessionStorage.removeItem('ayurwell_redirect_tab');
      return redirect;
    }
    return 'dashboard';
  });
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(true);
  const [aboutSidebarOpen, setAboutSidebarOpen] = useState<boolean>(false);

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setAboutSidebarOpen(false);
  };

  const handleToggleMenu = () => {
    if (window.innerWidth < 768) {
      setMobileOpen((prev) => !prev);
    } else if (activeTab === 'about') {
      setAboutSidebarOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  useEffect(() => {
    const handleNavigateTab = (e: any) => {
      if (e?.detail) setActiveTab(e.detail);
    };
    const handleAuthExpired = () => {
      dispatch(logout());
      dispatch(clearDoshaState());
      dispatch(clearDietState());
      dispatch(clearAnalyticsState());
      dispatch(clearReminderState());
    };
    window.addEventListener('navigate-tab', handleNavigateTab);
    window.addEventListener('ayurwell-auth-expired', handleAuthExpired);
    return () => {
      window.removeEventListener('navigate-tab', handleNavigateTab);
      window.removeEventListener('ayurwell-auth-expired', handleAuthExpired);
    };
  }, [dispatch]);

  // Synchronize authenticated user profile, assessment, and diet plan
  useEffect(() => {
    if (!isAuthenticated) return;

    // Check if there is a pending redirect tab stored in sessionStorage
    const redirect = sessionStorage.getItem('ayurwell_redirect_tab');
    if (redirect) {
      sessionStorage.removeItem('ayurwell_redirect_tab');
      setActiveTab(redirect);
    }

    axiosClient.get('/users/profile')
      .then((res) => {
        const profileData = res.data;
        if (
          user?.email &&
          profileData?.email &&
          user.email.toLowerCase() !== profileData.email.toLowerCase()
        ) {
          // Stored JWT belongs to a different account (e.g. stale demo fallback token)
          dispatch(logout());
          dispatch(clearDoshaState());
          dispatch(clearDietState());
          dispatch(clearAnalyticsState());
          dispatch(clearReminderState());
          return;
        }
        const isRetakeActive = localStorage.getItem('ayurwell_retake_active') === 'true';
        dispatch(
          setProfile(
            isRetakeActive
              ? { ...profileData, primaryDosha: undefined, profileCompleted: false }
              : profileData
          )
        );

        if (profileData?.profileCompleted) {
          if (!isRetakeActive) {
            axiosClient.get('/dosha/latest')
              .then((doshaRes) => {
                if (doshaRes.data) {
                  dispatch(setResult(doshaRes.data));
                  localStorage.setItem('ayurwell_latest_prakriti', JSON.stringify(doshaRes.data));
                }
              })
              .catch(() => { });

            axiosClient.get('/diet/latest')
              .then((dietRes) => {
                if (dietRes.data) {
                  dispatch(setCurrentPlan(dietRes.data));
                }
              })
              .catch(() => { });

            axiosClient.get('/analytics/summary')
              .then((anaRes) => {
                if (anaRes.data) {
                  dispatch(setSummary(anaRes.data));
                }
              })
              .catch(() => { });
          } else {
            dispatch(clearDoshaState());
            dispatch(clearDietState());
            dispatch(clearAnalyticsState());
          }
        } else {
          // If not completed, keep state clear but remain on Dashboard to show null/pending state
          dispatch(clearDoshaState());
          dispatch(clearDietState());
          dispatch(clearAnalyticsState());
        }
      })
      .catch((err) => {
        console.error('Failed to sync authenticated user profile:', err);
        if (err.response?.status === 401) {
          dispatch(logout());
        }
      });
  }, [isAuthenticated, user?.id, dispatch]);

  // 1. Require Authentication first whenever the app is opened
  if (!isAuthenticated) {
    return <AuthPage setActiveTab={setActiveTab} />;
  }

  // 2. Render Dashboard Views for Authenticated Users
  const renderContent = () => {
    switch (activeTab) {
      case 'about':
        return <AboutUsPage setActiveTab={setActiveTab} />;
      case 'dashboard':
        return <DashboardPage setActiveTab={setActiveTab} />;
      case 'dosha':
        return <PrakritiQuizPage setActiveTab={setActiveTab} onComplete={() => setActiveTab('dashboard')} />;
      case 'dosha-diet':
        return <DoshaDietPlanPage setActiveTab={setActiveTab} />;
      case 'disease-diet':
        return <DiseaseDietPlannerPage />;
      case 'womens-health':
        return (
          <ErrorBoundary fallbackTitle="Women's Health">
            <WomensHealthPage />
          </ErrorBoundary>
        );
      case 'yoga':
        return (
          <ErrorBoundary fallbackTitle="Yoga">
            <YogaModulePage />
          </ErrorBoundary>
        );
      case 'viruddha':
        return <ViruddhaCheckerPage />;
      case 'ai-assistant':
        return <AiAssistantPage />;
      case 'seasonal':
        return <SeasonalRitucharyaPage />;
      case 'recipes':
        return <RecipeExplorerPage />;
      case 'reminders':
        return <RemindersPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <div className="min-h-screen bg-ivory text-charcoal flex flex-col font-sans relative overflow-x-clip">
        {/* Tranquil Botanical Leaves & Landscape Waves Background */}
        <BotanicalBackground />

        <Navbar
          activeTab={activeTab}
          setActiveTab={handleSelectTab}
          setMobileOpen={setMobileOpen}
          onToggleMenu={handleToggleMenu}
          isMenuOpen={activeTab === 'about' ? aboutSidebarOpen : desktopSidebarOpen}
        />

        <div className="flex flex-1 relative z-10">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={handleSelectTab}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
            desktopOpen={desktopSidebarOpen}
            aboutOpen={aboutSidebarOpen}
            setAboutOpen={setAboutSidebarOpen}
          />

          <main className={`flex-1 overflow-x-clip print:p-0 print:max-w-none print:w-full print:m-0 print:overflow-visible ${activeTab === 'about' ? 'bg-[linear-gradient(120deg,#FBF4DC_0%,#FFF9E8_22%,#F8E9C2_45%,#FFFDF4_60%,#F5E4B5_80%,#FAF2D6_100%)] p-0' : 'p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full'}`}>
            {renderContent()}
          </main>
        </div>

        <SmartReminderEngine setActiveTab={setActiveTab} />
      </div>
    </ThemeProvider>
  );
}

export default App;
