import { createBrowserRouter, Navigate } from 'react-router';

import { AppShell } from '../components/layout/AppShell';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AgendaPage } from '../features/agenda/AgendaPage';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { LoginPage } from '../features/auth/LoginPage';
import { OnboardingPage } from '../features/auth/OnboardingPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { AuthCallbackPage } from '../features/auth/AuthCallbackPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { EvaluationPage } from '../features/evaluations/EvaluationPage';
import HomePage from '../features/home/HomePage';
import { PatientDetailsPage } from '../features/patients/PatientDetailsPage';
import { PatientsPage } from '../features/patients/PatientsPage';
import { EditProfilePage } from '../features/profile/EditProfilePage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { CompareReportsPage } from '../features/reports/CompareReportsPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { AboutPage } from '../features/settings/AboutPage';
import { NotificationsPage } from '../features/settings/NotificationsPage';
import { PrivacyPage } from '../features/settings/PrivacyPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AssistantPage } from '../features/assistant/AssistantPage';
import { App } from './App';
import ReferenciasPage from './referencias/page';

export const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '/referencias', element: <ReferenciasPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/auth/callback', element: <AuthCallbackPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/onboarding', element: <OnboardingPage /> },
          {
            element: <AppShell />,
            children: [
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/patients', element: <PatientsPage /> },
              { path: '/patients/:patientId', element: <PatientDetailsPage /> },
              { path: '/evaluations/new', element: <EvaluationPage /> },
              { path: '/agenda', element: <AgendaPage /> },
              { path: '/reports', element: <ReportsPage /> },
              { path: '/reports/compare', element: <CompareReportsPage /> },
              { path: '/assistant', element: <AssistantPage /> },
              { path: '/ai-assistant', element: <Navigate to="/assistant" replace /> },
              { path: '/profile', element: <ProfilePage /> },
              { path: '/profile/edit', element: <EditProfilePage /> },
              { path: '/settings', element: <SettingsPage /> },
              { path: '/notifications', element: <NotificationsPage /> },
              { path: '/privacy', element: <PrivacyPage /> },
              { path: '/about', element: <AboutPage /> }
            ]
          }
        ]
      },
      { path: '*', element: <Navigate to="/dashboard" replace /> }
    ]
  }
]);
