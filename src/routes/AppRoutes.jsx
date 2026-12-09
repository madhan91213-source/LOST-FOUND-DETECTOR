import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { USER_ROLES } from '../utils/constants';
import { ProtectedRoute } from './ProtectedRoute';

import { PublicLayout } from '../components/layout/PublicLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

// Eager load LandingPage for immediate first paint
import { LandingPage } from '../pages/public/LandingPage';

const ExploreItemsPage = lazy(() =>
  import('../pages/public/ExploreItemsPage').then((m) => ({ default: m.ExploreItemsPage }))
);
const ItemDetailsPage = lazy(() =>
  import('../pages/public/ItemDetailsPage').then((m) => ({ default: m.ItemDetailsPage }))
);
const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('../pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);

const UserOverviewPage = lazy(() =>
  import('../pages/user/UserOverviewPage').then((m) => ({ default: m.UserOverviewPage }))
);
const ReportLostPage = lazy(() =>
  import('../pages/user/ReportLostPage').then((m) => ({ default: m.ReportLostPage }))
);
const ReportFoundPage = lazy(() =>
  import('../pages/user/ReportFoundPage').then((m) => ({ default: m.ReportFoundPage }))
);
const MyReportsPage = lazy(() =>
  import('../pages/user/MyReportsPage').then((m) => ({ default: m.MyReportsPage }))
);
const PotentialMatchesPage = lazy(() =>
  import('../pages/user/PotentialMatchesPage').then((m) => ({ default: m.PotentialMatchesPage }))
);
const OwnershipVerificationPage = lazy(() =>
  import('../pages/user/OwnershipVerificationPage').then((m) => ({
    default: m.OwnershipVerificationPage,
  }))
);
const NotificationsPage = lazy(() =>
  import('../pages/user/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const RecoveryTrackingPage = lazy(() =>
  import('../pages/user/RecoveryTrackingPage').then((m) => ({ default: m.RecoveryTrackingPage }))
);
const ProfilePage = lazy(() =>
  import('../pages/user/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

const AdminOverviewPage = lazy(() =>
  import('../pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminReportsPage = lazy(() =>
  import('../pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminMatchesPage = lazy(() =>
  import('../pages/admin/AdminMatchesPage').then((m) => ({ default: m.AdminMatchesPage }))
);
const AdminVerificationsPage = lazy(() =>
  import('../pages/admin/AdminVerificationsPage').then((m) => ({
    default: m.AdminVerificationsPage,
  }))
);
const AdminRecoveryPage = lazy(() =>
  import('../pages/admin/AdminRecoveryPage').then((m) => ({ default: m.AdminRecoveryPage }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('../pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <LoadingSkeleton count={3} />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/explore"
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.USER, USER_ROLES.ADMIN]}>
                <ExploreItemsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/items/:id"
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.USER, USER_ROLES.ADMIN]}>
                <ItemDetailsPage />
              </ProtectedRoute>
            }
          />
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
    </Suspense>
  );
}
