import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './shared/context/AuthContext';

// Auth pages
import Login from './auth/Login';
import Register from './auth/Register';
import PendingApproval from './auth/PendingApproval';

// Admin pages
import AdminLayout from './shared/components/AdminLayout';
import AdminDashboard from './administrator/Dashboard';
import PendingUsers from './administrator/PendingUsers';
import UserManagement from './administrator/UserManagement';
import ProjectManagement from './administrator/ProjectManagement';

// Developer pages
import DeveloperLayout from './shared/components/DeveloperLayout';
import DeveloperDashboard from './developer/Dashboard';
import ProjectSelector from './developer/ProjectSelector';
import Board from './developer/Board';
import TeamChat from './developer/TeamChat';
import ClientMessages from './developer/ClientMessages';
import Documents from './developer/Documents';
import Architecture from './developer/Architecture';
import SprintManagement from './developer/SprintManagement';
import Backlog from './developer/Backlog';
import SearchIssues from './developer/SearchIssues';
import SprintReport from './developer/SprintReport';
import VelocityChart from './developer/VelocityChart';
import DeveloperTickets from './developer/Tickets';
import DeveloperTicketDetails from './developer/TicketDetails';

// Client pages
import ClientLayout from './shared/components/ClientLayout';
import ClientDashboard from './client/Dashboard';
import ProjectDetails from './client/ProjectDetails';
import ClientMessagesPage from './client/ClientMessages';
import ClientDocuments from './client/ClientDocuments';
import ClientTickets from './client/Tickets';
import ClientTicketDetails from './client/TicketDetails';

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/pending-approval" element={<PendingApproval />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="pending-users" element={<PendingUsers />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="projects" element={<ProjectManagement />} />
      </Route>

      {/* Developer Routes */}
      <Route
        path="/developer"
        element={
          <ProtectedRoute allowedRoles={['developer']}>
            <DeveloperLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DeveloperDashboard />} />
        <Route path="projects/select" element={<ProjectSelector />} />

        <Route path="projects/:projectId/board" element={<Board />} />
        <Route path="projects/:projectId/sprints/:sprintId/board" element={<Board />} />

        <Route path="projects/:projectId/backlog" element={<Backlog />} />
        <Route path="projects/:projectId/sprints" element={<SprintManagement />} />
        <Route path="projects/:projectId/search" element={<SearchIssues />} />

        <Route path="projects/:projectId/reports/velocity" element={<VelocityChart />} />
        <Route path="sprints/:sprintId/report" element={<SprintReport />} />

        <Route path="projects/:projectId/team-chat" element={<TeamChat />} />
        <Route path="projects/:projectId/client-messages" element={<ClientMessages />} />

        <Route path="projects/:projectId/documents" element={<Documents />} />
        <Route path="projects/:projectId/architecture" element={<Architecture />} />

        <Route path="tickets" element={<DeveloperTickets />} />
        <Route path="projects/:projectId/tickets" element={<DeveloperTickets />} />
        <Route path="tickets/:ticketId" element={<DeveloperTicketDetails />} />
      </Route>

      {/* Client Routes */}
      <Route
        path="/client"
        element={
          <ProtectedRoute allowedRoles={['client']}>
            <ClientLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ClientDashboard />} />
        <Route path="projects/:projectId" element={<ProjectDetails />} />
        <Route path="projects/:projectId/messages" element={<ClientMessagesPage />} />
        <Route path="projects/:projectId/documents" element={<ClientDocuments />} />

        <Route path="tickets" element={<ClientTickets />} />
        <Route path="projects/:projectId/tickets" element={<ClientTickets />} />
        <Route path="tickets/:ticketId" element={<ClientTicketDetails />} />
      </Route>

      {/* Unauthorized */}
      <Route
        path="/unauthorized"
        element={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
              <p className="text-gray-600">
                You don't have permission to access this page.
              </p>
            </div>
          </div>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}