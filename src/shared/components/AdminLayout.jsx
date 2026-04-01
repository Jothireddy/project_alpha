import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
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
              <span className="text-xs font-semibold text-white bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] px-3 py-1 rounded-full">
                Admin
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
              to="/admin/dashboard"
              className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/admin/dashboard')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Dashboard
            </Link>

            <Link
              to="/admin/pending-users"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/admin/pending-users')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Pending Users
            </Link>

            <Link
              to="/admin/users"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/admin/users')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              User Management
            </Link>

            <Link
              to="/admin/projects"
              className={`mt-1 group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                isActive('/admin/projects')
                  ? 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] shadow-sm'
                  : 'text-[#1E5F8C] hover:bg-[#E8F4F8] hover:text-[#003D6B]'
              }`}
            >
              <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              Projects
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