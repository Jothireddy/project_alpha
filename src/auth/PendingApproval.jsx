import { Link } from 'react-router-dom';

export default function PendingApproval() {
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[#E8F4F8] via-[#F5FAFE] to-[#E0F0FF]">
      {/* Top Bar with Rigal Logo - Left Aligned */}
      <div className="px-8 py-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-[#003D6B] via-[#1E5F8C] to-[#4FC3DC] bg-clip-text text-transparent">
          Rigal
        </h1>
      </div>

      {/* Main Content - Centered */}
      <div className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-[#4FC3DC]/20 overflow-hidden">
            {/* Header Accent */}
            <div className="h-1.5 bg-gradient-to-r from-[#4FC3DC] via-[#1E5F8C] to-[#003D6B]"></div>
            
            <div className="p-8">
              <div className="text-center">
                {/* Icon */}
                <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 mb-6 border-2 border-[#4FC3DC]">
                  <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>

                <h2 className="text-2xl font-bold text-[#003D6B] mb-3">
                  Account Pending Approval
                </h2>

                <p className="text-[#1E5F8C] mb-6 leading-relaxed">
                  Thank you for registering! Your account is currently being reviewed by our admin team.
                </p>

                {/* Info Box */}
                <div className="bg-gradient-to-r from-[#4FC3DC]/10 to-[#1E5F8C]/10 border-l-4 border-[#4FC3DC] rounded-r-lg p-4 mb-8">
                  <p className="text-sm text-[#003D6B] font-medium">
                    You'll receive access once an administrator approves your account.
                  </p>
                </div>

                {/* Back to Login Button */}
                <Link
                  to="/login"
                  className="inline-block w-full px-6 py-3 bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] hover:from-[#1E5F8C] hover:to-[#4FC3DC] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                >
                  Back to Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}