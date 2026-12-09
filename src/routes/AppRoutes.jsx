import { Navigate, Route, Routes } from 'react-router-dom';
import { USER_ROLES } from '../utils/constants';
import { ProtectedRoute } from './ProtectedRoute';

import { PublicLayout } from '../components/layout/PublicLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { AdminLayout } from '../components/layout/AdminLayout';

import { LandingPage } from '../pages/public/LandingPage';
import { ExploreItemsPage } from '../pages/public/ExploreItemsPage';
import { ItemDetailsPage } from '../pages/public/ItemDetailsPage';

import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';

import { UserOverviewPage } from '../pages/user/UserOverviewPage';
import { ReportLostPage } from '../pages/user/ReportLostPage';
import { ReportFoundPage } from '../pages/user/ReportFoundPage';
import { MyReportsPage } from '../pages/user/MyReportsPage';
import { PotentialMatchesPage } from '../pages/user/PotentialMatchesPage';
import { OwnershipVerificationPage } from '../pages/user/OwnershipVerificationPage';
import { NotificationsPage } from '../pages/user/NotificationsPage';
import { RecoveryTrackingPage } from '../pages/user/RecoveryTrackingPage';
import { ProfilePage } from '../pages/user/ProfilePage';

import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminMatchesPage } from '../pages/admin/AdminMatchesPage';
import { AdminVerificationsPage } from '../pages/admin/AdminVerificationsPage';
import { AdminRecoveryPage } from '../pages/admin/AdminRecoveryPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/explore" element={<ExploreItemsPage />} />
        <Route path="/items/:id" element={<ItemDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Registered User Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.USER, USER_ROLES.ADMIN]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserOverviewPage />} />
        <Route path="report-lost" element={<ReportLostPage />} />
        <Route path="report-found" element={<ReportFoundPage />} />
        <Route path="my-reports" element={<MyReportsPage />} />
        <Route path="matches" element={<PotentialMatchesPage />} />
        <Route path="verification" element={<OwnershipVerificationPage />} />
        <Route path="verification/:id" element={<OwnershipVerificationPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="recovery" element={<RecoveryTrackingPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Administrator Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="reports" element={<AdminReportsPage defaultType="all" heading="All Reports" />} />
        <Route path="lost-items" element={<AdminReportsPage defaultType="lost" heading="Lost Items" />} />
        <Route path="found-items" element={<AdminReportsPage defaultType="found" heading="Found Items" />} />
        <Route path="matches" element={<AdminMatchesPage />} />
        <Route path="verifications" element={<AdminVerificationsPage />} />
        <Route path="recovery" element={<AdminRecoveryPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
