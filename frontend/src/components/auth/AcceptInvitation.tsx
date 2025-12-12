// src/components/auth/AcceptInvitation.tsx - UPDATED WITH CUSTOMER ID DISPLAY
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Check, X, AlertCircle, User, Mail, Phone, Lock, Shield, Building, Copy, Save, CreditCard } from 'lucide-react';
import logo from "../../public/logo.png";

interface InvitationData {
  valid: boolean;
  email: string;
  companyId: string;
  invitedBy: string;
  companyName?: string;
  databaseName?: string;
  userId?: string; // ADDED: Include userId in invitation data
}

interface RegistrationForm {
  name: string;
  mobile: string;
  password: string;
  confirmPassword: string;
}

interface RegistrationResult {
  message: string;
  user: any;
  token: string;
  company: any;
  registrationDetails: {
    customerId: string;
    message: string;
    note: string;
  };
}

export const AcceptInvitation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [registrationResult, setRegistrationResult] = useState<RegistrationResult | null>(null);
  const [showCustomerId, setShowCustomerId] = useState(false);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState<RegistrationForm>({
    name: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setError('Invalid invitation link');
      setLoading(false);
      return;
    }

    verifyInvitation(token);
  }, [token]);

  const verifyInvitation = async (invitationToken: string) => {
    try {
      console.log('🔍 Verifying invitation token...');
      const response = await fetch(`http://tasktracker.claud/api/invitations/verify-invitation/${invitationToken}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Invalid invitation');
      }

      const data = await response.json();

      if (!data.valid) {
        throw new Error(data.error || 'Invalid invitation');
      }

      setInvitation(data);
      console.log('✅ Invitation verified:', data);
    } catch (err: any) {
      console.error('❌ Invitation verification failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistering(true);
    setError('');
    setRegistrationResult(null);
    setShowCustomerId(false);


    // Validation
    if (!formData.name || !formData.mobile || !formData.password) {
      setError('All fields are required');
      setRegistering(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setRegistering(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setRegistering(false);
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(formData.mobile)) {
      setError('Mobile number must be 10 digits');
      setRegistering(false);
      return;
    }

    try {
      console.log('🚀 Starting invitation registration...');

      const response = await fetch('http://tasktracker.claud/api/invitation/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          name: formData.name,
          mobile: formData.mobile,
          password: formData.password
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Registration failed');
      }

      const result: RegistrationResult = await response.json();
      console.log('✅ Registration successful:', result);

      setRegistrationResult(result);
      setShowCustomerId(true);

      // Store user data and token
      localStorage.setItem('user', JSON.stringify(result.user));
      localStorage.setItem('token', result.token);

      // Store company information for future API calls
      if (result.company) {
        localStorage.setItem('selectedCompany', JSON.stringify(result.company));
        console.log('✅ Company context stored:', result.company);
      }

      setSuccess('Registration successful! Please save your Customer ID below.');

      // Auto-redirect after longer delay to let user note down Customer ID
      setTimeout(() => {
        navigate('/user_d');
      }, 15000); // 15 seconds delay

    } catch (err: any) {
      console.error('❌ Registration error:', err);
      setError(err.message);
    } finally {
      setRegistering(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const downloadCustomerId = () => {
    if (!registrationResult?.user?.userId) return;

    const customerId = registrationResult.user.userId;
    const element = document.createElement('a');
    const file = new Blob([
      `Customer ID: ${customerId}\n\n` +
      `Please save this Customer ID for future logins.\n\n` +
      `Login Details:\n` +
      `- Customer ID: ${customerId}\n` +
      `- Password: [Your chosen password]\n\n` +
      `Login URL: http://localhost:5173/login\n\n` +
      `Important: You'll need both Customer ID and Password to login.`
    ], { type: 'text/plain' });

    element.href = URL.createObjectURL(file);
    element.download = `customer-id-${customerId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying invitation...</p>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="mb-4">
            <X className="h-16 w-16 text-red-500 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Invitation</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            to="/login"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <img
                src={logo}
                alt="Company Logo"
                className="h-20 w-auto object-contain"
              />
            </div>

            {!showCustomerId ? (
              <>
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-center text-green-600">
                    <Check className="h-5 w-5 mr-2" />
                    <span className="font-semibold">Valid Invitation</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">
                    You've been invited to join our team
                  </p>
                </div>

                {/* Company Information */}
                {invitation?.companyName && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-center text-blue-600 mb-2">
                      <Building className="h-4 w-4 mr-2" />
                      <span className="font-semibold">{invitation.companyName}</span>
                    </div>
                    <p className="text-sm text-blue-600">
                      Welcome to {invitation.companyName}
                    </p>
                  </div>
                )}

                {/* Customer ID Preview - Show the assigned Customer ID */}
                {invitation?.userId && (
                  <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="flex items-center justify-center text-purple-600 mb-2">
                      <CreditCard className="h-4 w-4 mr-2" />
                      <span className="font-semibold">Your Customer ID</span>
                    </div>
                    <div className="bg-white p-2 rounded border border-purple-300">
                      <code className="text-sm font-bold text-purple-800">
                        {invitation.userId}
                      </code>
                    </div>
                    <p className="text-xs text-purple-600 mt-2">
                      This is your permanent Customer ID. You'll need it to login.
                    </p>
                  </div>
                )}

                <h2 className="text-2xl font-bold text-gray-900">Complete Your Registration</h2>
                <p className="text-gray-600 mt-2">
                  Welcome! Please complete your profile to get started.
                </p>
              </>
            ) : (
              <>
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-center text-green-600">
                    <Check className="h-5 w-5 mr-2" />
                    <span className="font-semibold">Registration Successful!</span>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-900">Your Customer ID</h2>
                <p className="text-gray-600 mt-2">
                  Please save your Customer ID for future logins
                </p>
              </>
            )}
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {success && showCustomerId && registrationResult?.user && (
            <div className="mb-6">
              <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg mb-4">
                <div className="flex items-center">
                  <Check className="h-5 w-5 mr-2" />
                  <span className="font-medium">{success}</span>
                </div>
              </div>

              {/* Customer ID Display */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  <Shield className="h-6 w-6 text-blue-600 mr-2" />
                  <h3 className="text-lg font-semibold text-blue-800">Your Customer ID</h3>
                </div>

                <div className="bg-white border border-blue-300 rounded-lg p-4 mb-4">
                  <code className="text-2xl font-bold text-blue-900 tracking-wider">
                    {registrationResult.user.userId}
                  </code>
                </div>

                <p className="text-sm text-blue-700 mb-4">
                  This is your permanent Customer ID. You'll need it along with your password to login.
                </p>

                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <button
                    onClick={() => copyToClipboard(registrationResult.user.userId)}
                    className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>

                  <button
                    onClick={downloadCustomerId}
                    className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Download
                  </button>
                </div>

                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm text-yellow-700">
                    ⚠️ <strong>Important:</strong> Save this Customer ID! You'll need it along with your password to login.
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Redirecting to dashboard in 15 seconds...
                  </p>
                </div>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={() => navigate('/user_d')}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Go to Dashboard Now →
                </button>
              </div>
            </div>
          )}

          {!showCustomerId && (
            <>
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center mb-2">
                  <Mail className="h-4 w-4 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-800">Email</span>
                </div>
                <p className="text-blue-700">{invitation?.email}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mobile" className="block text-sm font-semibold text-gray-700 mb-2">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="mobile"
                      type="tel"
                      required
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="9876543210"
                      maxLength={10}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="confirmPassword"
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={registering}
                  className="w-full py-4 px-4 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                >
                  {registering ? (
                    <span className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Creating Account...
                    </span>
                  ) : (
                    'Complete Registration'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};