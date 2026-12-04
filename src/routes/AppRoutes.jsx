import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";
import { ROUTES } from "@/constants/routes.constants";
import { ACCOUNT_ROLE } from "@/constants/user.constants";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import PublicLayout from "@/layouts/PublicLayout";
import NotFoundPage from "@/pages/errors/NotFoundPage";
import GuestOnlyRoute from "@/routes/GuestOnlyRoute";
import RoleRoute from "@/routes/RoleRoute";

// Pages load on demand: visitors download only the part of the app they open
const AcceptInvitePage = lazy(() => import("@/pages/auth/AcceptInvitePage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const SignupPage = lazy(() => import("@/pages/auth/SignupPage"));
const VerifyAccountPage = lazy(() => import("@/pages/auth/VerifyAccountPage"));
const DashboardHomePage = lazy(() => import("@/pages/dashboard/home/DashboardHomePage"));
const ProfilePage = lazy(() => import("@/pages/dashboard/profile/ProfilePage"));
const NotificationsPage = lazy(() => import("@/pages/dashboard/notifications/NotificationsPage"));
const RuleBookPage = lazy(() => import("@/pages/dashboard/rules/RuleBookPage"));
const HomeContentPage = lazy(() => import("@/pages/dashboard/cms/HomeContentPage"));
const ManageTournamentsPage = lazy(
  () => import("@/pages/dashboard/tournaments/ManageTournamentsPage"),
);
const TournamentEditorPage = lazy(
  () => import("@/pages/dashboard/tournaments/TournamentEditorPage"),
);
const SecurityPage = lazy(() => import("@/pages/dashboard/security/SecurityPage"));
const UsersPage = lazy(() => import("@/pages/dashboard/users/UsersPage"));
const DeletionRequestsPage = lazy(
  () => import("@/pages/dashboard/deletion-requests/DeletionRequestsPage"),
);
const AuditLogPage = lazy(() => import("@/pages/dashboard/audit-log/AuditLogPage"));
const PrivacyPage = lazy(() => import("@/pages/public/legal/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/public/legal/TermsPage"));
const UnauthorizedPage = lazy(() => import("@/pages/errors/UnauthorizedPage"));
const HomePage = lazy(() => import("@/pages/public/home/HomePage"));
const TeamPage = lazy(() => import("@/pages/public/team/TeamPage"));
const MatchPage = lazy(() => import("@/pages/public/match/MatchPage"));
const PlayerProfilePage = lazy(() => import("@/pages/public/players/PlayerProfilePage"));
const PlayersPage = lazy(() => import("@/pages/public/players/PlayersPage"));
const ScorerConsolePage = lazy(() => import("@/pages/dashboard/matches/ScorerConsolePage"));
const StreamsPage = lazy(() => import("@/pages/dashboard/streams/StreamsPage"));
const TournamentDetailsPage = lazy(
  () => import("@/pages/public/tournament-details/TournamentDetailsPage"),
);
const TournamentsPage = lazy(() => import("@/pages/public/tournaments/TournamentsPage"));

// import.meta.env.DEV is read directly (not via config/env) so Vite can drop dev pages from production builds
const ComponentShowcasePage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dev/ComponentShowcasePage"))
  : null;
const DashboardPreviewPage = import.meta.env.DEV
  ? lazy(() => import("@/pages/dev/DashboardPreviewPage"))
  : null;

const STAFF_ADMIN_ROLES = [ACCOUNT_ROLE.SUPERADMIN, ACCOUNT_ROLE.ADMIN];
const TOURNAMENT_MANAGER_ROLES = [...STAFF_ADMIN_ROLES, ACCOUNT_ROLE.ORGANIZER];

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path={ROUTES.TOURNAMENTS} element={<TournamentsPage />} />
        <Route path={ROUTES.TOURNAMENT} element={<TournamentDetailsPage />} />
        <Route path={ROUTES.TEAM} element={<TeamPage />} />
        <Route path={ROUTES.MATCH} element={<MatchPage />} />
        <Route path={ROUTES.PLAYERS} element={<PlayersPage />} />
        <Route path={ROUTES.PLAYER} element={<PlayerProfilePage />} />
        <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />
        <Route path={ROUTES.TERMS} element={<TermsPage />} />
        <Route path={ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
        {ComponentShowcasePage && (
          <Route path={ROUTES.DEV_COMPONENTS} element={<ComponentShowcasePage />} />
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route element={<GuestOnlyRoute />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        </Route>
        {/* Logged-in players open invite links too, so this isn't guest-only */}
        <Route path={ROUTES.INVITE} element={<AcceptInvitePage />} />
        <Route element={<RoleRoute requireVerified={false} />}>
          <Route path={ROUTES.VERIFY_ACCOUNT} element={<VerifyAccountPage />} />
        </Route>
      </Route>

      <Route element={<RoleRoute />}>
        <Route path={ROUTES.DASHBOARD} element={<DashboardLayout />}>
          <Route index element={<DashboardHomePage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<NotificationsPage />} />
          <Route path={ROUTES.SECURITY} element={<SecurityPage />} />
          <Route path={ROUTES.MATCH_CONSOLE} element={<ScorerConsolePage />} />
          <Route path={ROUTES.STREAMS} element={<StreamsPage />} />
          <Route element={<RoleRoute allowedRoles={STAFF_ADMIN_ROLES} />}>
            <Route path={ROUTES.USERS} element={<UsersPage />} />
            <Route path={ROUTES.RULE_BOOK} element={<RuleBookPage />} />
            <Route path={ROUTES.HOME_CONTENT} element={<HomeContentPage />} />
            <Route path={ROUTES.DELETION_REQUESTS} element={<DeletionRequestsPage />} />
          </Route>
          <Route element={<RoleRoute allowedRoles={[ACCOUNT_ROLE.SUPERADMIN]} />}>
            <Route path={ROUTES.AUDIT_LOG} element={<AuditLogPage />} />
          </Route>
          <Route element={<RoleRoute allowedRoles={TOURNAMENT_MANAGER_ROLES} />}>
            <Route path={ROUTES.MANAGE_TOURNAMENTS} element={<ManageTournamentsPage />} />
            <Route path={ROUTES.MANAGE_TOURNAMENT} element={<TournamentEditorPage />} />
          </Route>
        </Route>
      </Route>

      {DashboardPreviewPage && (
        <Route path={`${ROUTES.DEV_DASHBOARD}/*`} element={<DashboardPreviewPage />}>
          <Route
            path="*"
            element={
              <EmptyState title="Dashboard preview" description="Dev-only layout preview." />
            }
          />
        </Route>
      )}
    </Routes>
  </Suspense>
);

export default AppRoutes;
