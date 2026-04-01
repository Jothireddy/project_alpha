import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../shared/context/AuthContext';
import Input from '../shared/components/Input';
import Button from '../shared/components/Button';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(fullName, email, password);
      setSuccess(true);

      setTimeout(() => {
        navigate('/pending-approval');
      }, 2000);
    } catch (err) {
      const errorData = err.response?.data;
      setError(errorData?.error || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="h-screen flex flex-col bg-gradient-to-br from-[#E8F4F8] via-[#F5FAFE] to-[#E0F0FF]">
        {/* Top Bar with Rigal Logo - Left Aligned */}
        <div className="px-8 py-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#003D6B] via-[#1E5F8C] to-[#4FC3DC] bg-clip-text text-transparent">
            Rigal
          </h1>
        </div>

        {/* Success Message - Centered */}
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-xl border border-[#4FC3DC]/20 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[#4FC3DC] via-[#1E5F8C] to-[#003D6B]"></div>
              
              <div className="p-8">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 mb-6 border-2 border-[#4FC3DC]">
                    <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-[#003D6B] mb-3">
                    Registration Successful!
                  </h3>
                  <p className="text-[#1E5F8C]">
                    Your account is pending admin approval. Redirecting...
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          {/* Register Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-[#4FC3DC]/20 overflow-hidden">
            {/* Header Accent */}
            <div className="h-1.5 bg-gradient-to-r from-[#4FC3DC] via-[#1E5F8C] to-[#003D6B]"></div>
            
            <div className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-[#003D6B] mb-2">Create Account</h2>
                <p className="text-[#1E5F8C] text-sm">Join our project management platform</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Input
                    label="Full Name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Smith"
                    required
                    className="transition-all duration-200 focus:ring-2 focus:ring-[#4FC3DC] border-gray-300"
                  />
                </div>

                <div>
                  <Input
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@company.com"
                    required
                    className="transition-all duration-200 focus:ring-2 focus:ring-[#4FC3DC] border-gray-300"
                  />
                </div>

                <div>
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="transition-all duration-200 focus:ring-2 focus:ring-[#4FC3DC] border-gray-300"
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <p className="text-sm text-red-700 font-medium">{error}</p>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] hover:from-[#1E5F8C] hover:to-[#4FC3DC] text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">or</span>
                </div>
              </div>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link 
                    to="/login" 
                    className="font-semibold text-[#1E5F8C] hover:text-[#4FC3DC] transition-colors duration-200 underline-offset-4 hover:underline"
                  >
                    Login here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}