// front/src/pages/ForgotPassword.tsx
import React, { useState, useEffect } from 'react';
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentCompany } from '../utils/auth';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    message: string;
  } | null>(null);
  
  const navigate = useNavigate();
  const company = getCurrentCompany();

  // Check email service status on component mount
  useEffect(() => {
    checkEmailServiceStatus();
  }, []);

  // Update the checkEmailServiceStatus function:
const checkEmailServiceStatus = async () => {
  try {
    const response = await fetch('http://tasktracker.claud/api/email-status');
    const data = await response.json();
    setEmailStatus(data);
  } catch (error) {
    console.error('Failed to check email status:', error);
    setEmailStatus({
      configured: false,
      message: 'Using console fallback mode'
    });
  }
};

// Also update the handleSubmit function - remove the email status check entirely
// and simplify it:
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');
  setSuccess(false);

  if (!email) {
    setError('Email address is required');
    setLoading(false);
    return;
  }

  const company = getCurrentCompany();
  
  if (!company) {
    setError('No company selected. Please login to a company first.');
    setLoading(false);
    return;
  }

  // Get database name from company object
  const databaseName = company.DatabaseName || company.databaseName;
  
  if (!databaseName) {
    setError('Company database not found in company data');
    setLoading(false);
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setError('Please enter a valid email address');
    setLoading(false);
    return;
  }

  try {
    console.log('📤 Sending forgot password request:', {
      email: email.trim(),
      companyDatabase: databaseName,
      companyName: company.CompanyName || company.name
    });

    const response = await fetch('http://tasktracker.claud/api/standalone-password/forgot-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        email: email.trim(),
        companyDatabase: databaseName
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to send reset link');
    }

    setSuccess(true);
    setEmail('');
    
    console.log('✅ Password reset request successful:', data);
    
    // Show success message
    if (data.note) {
      console.log('📝 Note:', data.note);
      setError(''); // Clear any previous error
    }

    // Show a friendly success message
    setError(''); // Clear any error
    setSuccessMessage(data.message || 'Password reset link sent successfully!');

  } catch (err: any) {
    console.error('Forgot password error:', err);
    
    // Check if backend is running
    if (err.message.includes('Failed to fetch') || err.message.includes('connection refused')) {
      setError('Backend server is not running. Please start the server on port 3001.');
    } else {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  } finally {
    setLoading(false);
  }
};

// Add this state variable at the top of your component:
const [successMessage, setSuccessMessage] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
              <Mail className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Forgot Password?
            </h2>
            <p className="text-gray-600">
              No worries! We'll send you reset instructions
            </p>
          </div>

          {/* Back to Login */}
          <div className="mb-6">
            <Link
              to="/login"
              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Link>
          </div>

          {/* Email Service Status */}
          {emailStatus && (
            <div className={`p-3 rounded-lg mb-4 text-sm ${emailStatus.configured ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-yellow-50 text-yellow-700 border border-yellow-200'}`}>
              <div className="flex items-center">
                {emailStatus.configured ? (
                  <CheckCircle className="h-4 w-4 mr-2" />
                ) : (
                  <AlertCircle className="h-4 w-4 mr-2" />
                )}
                <span>{emailStatus.message}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Success Message */}
            {success && (
              <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Reset Link Sent!</p>
                    <p className="text-sm mt-1">
                      If an account exists with this email, you will receive password reset instructions.
                      {!emailStatus?.configured && (
                        <span className="block mt-1 font-medium">
                          ⚠️ Check server console for reset link (Development Mode)
                        </span>
                      )}
                    </p>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        Return to Login
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && !success && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">{error}</p>
                    <p className="text-sm mt-1">
                      Please check the email address and try again.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter your registered email"
                  autoComplete="email"
                  disabled={loading || success}
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Enter the email address associated with your account
              </p>
            </div>

            {/* Company Info */}
            {company && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-700 text-center">
                  Requesting password reset for: <span className="font-semibold">{company.name}</span>
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-4 px-4 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Sending Reset Link...
                </span>
              ) : (
                'Send Reset Link'
              )}
            </button>

            {/* Additional Help */}
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">
                Remember your password?{' '}
                <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                  Back to Login
                </Link>
              </p>
              <p className="text-xs text-gray-500">
                Didn't receive email? Check your spam folder or{' '}
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="text-blue-600 hover:text-blue-800"
                >
                  try again
                </button>
              </p>
            </div>
          </form>
        </div>

        {/* Footer Note */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Need help? Contact your system administrator at {company?.name || 'your company'}
          </p>
        </div>
      </div>
    </div>
  );
};