import { Outlet, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DeveloperLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`) ||
      location.pathname.includes(path)
    );
  };

  const projectLink = (suffix) => {
    return projectId ? `/developer/projects/${projectId}/${suffix}` : '/developer/projects/select';
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] overflow-hidden">
      {/* Top Navigation - Fixed */}
      <nav className="flex-shrink-0 bg-white shadow-md border-b border-[#4FC3DC]/20">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#003D6B] via-[#1E5F8C] to-[#4FC3DC] bg-clip-text text-transparent">
                Rigal
              </h1>
              <span className="text-xs font-semibold text-white bg-gradient-to-r from-[#1E5F8C] to-[#4FC3DC] px-3 py-1 rounded-full">
                Developer
              </span>
              {projectId && (
                <span className="text-xs font-medium text-[#1E5F8C] bg-[#E8F4F8] px-3 py-1 rounded-full">
                  Project: {projectId}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-[#003D6B]">{user?.fullName}</span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content Area - Flex Row */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Fixed, Scrollable with hidden scrollbar */}
        <aside className="w-64 bg-white shadow-lg border-r border-[#4FC3DC]/20 overflow-y-auto flex-shrink-0 scrollbar-hide">
          <style jsx>{`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
            .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}</style>
          <nav className="py-5 px-2">
            <Link
              to="/developer/dashboard"
              className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/developer/dashboard')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              Dashboard
            </Link>

            <div className="mt-6 mb-2 px-3">
              <p className="text-xs font-bold text-[#1E5F8C] uppercase tracking-wider">
                My Projects
              </p>
            </div>

            <Link
              to="/developer/projects/select"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/developer/projects/select')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                />
              </svg>
              Select Project
            </Link>

            {projectId ? (
              <>
                <div className="mt-6 mb-2 px-3">
                  <p className="text-xs font-bold text-[#1E5F8C] uppercase tracking-wider">
                    Project Tools
                  </p>
                </div>

                <Link
                  to={projectLink('board')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/board')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
                    />
                  </svg>
                  Board
                </Link>

                <Link
                  to={projectLink('sprints')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/sprints')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Sprints
                </Link>

                <Link
                  to={projectLink('backlog')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/backlog')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                  Backlog
                </Link>

                <Link
                  to={projectLink('search')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/search')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Search
                </Link>

                <Link
                  to={projectLink('tickets')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/tickets')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                    />
                  </svg>
                  Client Tickets
                </Link>

                <Link
                  to={projectLink('team-chat')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/team-chat')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  Team Chat
                  <span className="ml-auto text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                    🔒
                  </span>
                </Link>

                <Link
                  to={projectLink('client-messages')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/client-messages')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                  Client Messages
                </Link>

                <Link
                  to={projectLink('documents')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/documents')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Documents
                </Link>

                <Link
                  to={projectLink('architecture')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/architecture')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                    />
                  </svg>
                  Architecture
                </Link>

                <div className="mt-6 mb-2 px-3">
                  <p className="text-xs font-bold text-[#1E5F8C] uppercase tracking-wider">
                    Reports
                  </p>
                </div>

                <Link
                  to={projectLink('reports/velocity')}
                  className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive('/reports/velocity')
                      ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                      : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
                  }`}
                >
                  <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                  Velocity
                </Link>
              </>
            ) : (
              <div className="mt-6 px-3">
                <p className="text-xs text-[#1E5F8C]/70 leading-relaxed">
                  Select a project from the dashboard to access project tools.
                </p>
              </div>
            )}

            <div className="mt-6 mb-2 px-3">
              <p className="text-xs font-bold text-[#1E5F8C] uppercase tracking-wider">
                General
              </p>
            </div>

            <Link
              to="/developer/tickets"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/developer/tickets')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
              </svg>
              All Tickets
            </Link>
          </nav>
        </aside>

        {/* Main Content - Scrollable with hidden scrollbar */}
        <main className="flex-1 overflow-y-auto scrollbar-hide">
          <Outlet />
        </main>
      </div>
    </div>
  );
}