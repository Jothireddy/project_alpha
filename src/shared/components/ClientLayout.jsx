import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname.includes(path);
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
              <span className="text-xs font-semibold text-white bg-gradient-to-r from-[#4FC3DC] to-[#1E5F8C] px-3 py-1 rounded-full">
                Client Portal
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-[#003D6B]">
                {user?.fullName}
              </span>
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
              to="/client/dashboard"
              className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/client/dashboard')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              My Projects
            </Link>

            <Link
              to="/client/tickets"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                location.pathname.includes('/tickets')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              My Tickets
            </Link>

            <div className="mt-6 mb-2 px-3">
              <p className="text-xs font-bold text-[#1E5F8C] uppercase tracking-wider">
                Quick Links
              </p>
            </div>

            <div className="mt-1 space-y-1">
              <div className="px-3 py-2 text-sm">
                <p className="text-xs text-[#1E5F8C]/70">Select a project to access:</p>
              </div>
              <div className="pl-6 space-y-2">
                <div className="flex items-center text-xs text-[#1E5F8C] py-1">
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  Messages
                </div>
                <div className="flex items-center text-xs text-[#1E5F8C] py-1">
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Documents
                </div>
                <div className="flex items-center text-xs text-[#1E5F8C] py-1">
                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  Tickets
                </div>
              </div>
            </div>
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