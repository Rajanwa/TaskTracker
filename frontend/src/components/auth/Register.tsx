// components/auth/Register.tsx - UPDATED FORM DATA HANDLING
import React, { useState, useEffect } from 'react';
import { UserPlus, Mail, Lock, User, Shield, Phone, CreditCard, Upload, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from "../../public/logo.png";

export interface User {
  id: string;
  userId: string;
  name: string;
  email: string;
  mobile: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentCompany, setCurrentCompany] = useState<any>(null);
  
  // Document upload states
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [panCard, setPanCard] = useState<File | null>(null);
  const [aadharCard, setAadharCard] = useState<File | null>(null);
  const [panCardNumber, setPanCardNumber] = useState('');
  const [aadharCardNumber, setAadharCardNumber] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const company = localStorage.getItem('selectedCompany');
    if (company) {
      setCurrentCompany(JSON.parse(company));
    } else {
      window.location.href = '/select-company';
    }
  }, []);

  const handleFileSelect = (setFile: React.Dispatch<React.SetStateAction<File | null>>, file: File) => {
    setFile(file);
  };

  const removeFile = (setFile: React.Dispatch<React.SetStateAction<File | null>>) => {
    setFile(null);
  };

  const validateDocuments = () => {
    if (panCardNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panCardNumber)) {
      setError('Invalid PAN card number format. Format: ABCDE1234F');
      return false;
    }

    if (aadharCardNumber && !/^\d{12}$/.test(aadharCardNumber)) {
      setError('Invalid Aadhar card number format. Must be 12 digits.');
      return false;
    }

    // Validate file types and sizes
    const files = [profilePhoto, panCard, aadharCard].filter(Boolean);
    for (const file of files) {
      if (file) {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
          setError('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.');
          return false;
        }
        
        if (file.size > 10 * 1024 * 1024) { // 10MB
          setError('File size too large. Maximum size is 10MB.');
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!name || !email || !mobile || !userId || !password || !confirmPassword) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    // Mobile validation
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      setError('Mobile number must be 10 digits');
      setLoading(false);
      return;
    }

    // User ID validation
    if (userId.length < 3) {
      setError('User ID must be at least 3 characters long');
      setLoading(false);
      return;
    }

    // Document validation
    if (!validateDocuments()) {
      setLoading(false);
      return;
    }

    try {
      console.log('Sending registration data with documents:', {
        name,
        email,
        mobile,
        userId,
        password: '***',
        role,
        company: currentCompany,
        hasDocuments: !!(profilePhoto || panCard || aadharCard),
        panCardNumber,
        aadharCardNumber
      });

      // Single API call for registration with documents - FIXED FormData
      const formData = new FormData();
      
      // Append basic user data
      formData.append('name', name);
      formData.append('email', email);
      formData.append('mobile', mobile);
      formData.append('userId', userId);
      formData.append('password', password);
      formData.append('role', role);
      
      // Append document numbers
      if (panCardNumber) formData.append('pan_card_number', panCardNumber);
      if (aadharCardNumber) formData.append('aadhar_card_number', aadharCardNumber);
      
      // Append files
      if (profilePhoto) formData.append('profile_photo', profilePhoto);
      if (panCard) formData.append('pan_card', panCard);
      if (aadharCard) formData.append('aadhar_card', aadharCard);

      const registerResponse = await fetch('http://tasktracker.claud/api/auth/register', {
        method: 'POST',
        headers: {
          'X-Company-Database': currentCompany?.databaseName
          // Don't set Content-Type for FormData - browser will set it automatically with boundary
        },
        body: formData,
      });

      // FIXED: Handle response properly
      if (!registerResponse.ok) {
        const errorText = await registerResponse.text();
        let errorMessage = 'Registration failed';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
          errorMessage = errorText || `Registration failed: ${registerResponse.status}`;
        }
        
        throw new Error(errorMessage);
      }

      const registerData = await registerResponse.json();
      console.log('Registration response:', registerData);

      // Store user data in localStorage
      const userData = {
        ...registerData.user,
        company: currentCompany
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', registerData.token);
      localStorage.setItem('currentDatabase', currentCompany.databaseName);
      
      console.log('Registration successful with documents, redirecting to dashboard...');
      
      // Navigate based on role
      if (registerData.user.role === 'admin') {
        navigate('/admin_d');
      } else {
        navigate('/user_d');
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeCompany = () => {
    localStorage.removeItem('selectedCompany');
    localStorage.removeItem('currentDatabase');
    window.location.href = '/select-company';
  };

  if (!currentCompany) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading company information...</p>
        </div>
      </div>
    );
  }

  const FileUploadSection = ({ 
    title, 
    file, 
    setFile, 
    number, 
    setNumber,
    showNumber = false,
    numberPattern,
    numberPlaceholder
  }: {
    title: string;
    file: File | null;
    setFile: React.Dispatch<React.SetStateAction<File | null>>;
    number?: string;
    setNumber?: React.Dispatch<React.SetStateAction<string>>;
    showNumber?: boolean;
    numberPattern?: string;
    numberPlaceholder?: string;
  }) => (
    <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-gray-200">
      <h4 className="font-semibold text-gray-800 mb-3">{title}</h4>
      
      {file ? (
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center">
            <CreditCard className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-sm text-green-700">{file.name}</span>
          </div>
          <button
            type="button"
            onClick={() => removeFile(setFile)}
            className="text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
          <Upload className="h-6 w-6 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 mb-2">Upload {title}</p>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.gif,.pdf"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(setFile, e.target.files[0])}
            className="hidden"
            id={`file-${title.toLowerCase().replace(' ', '-')}`}
          />
          <label
            htmlFor={`file-${title.toLowerCase().replace(' ', '-')}`}
            className="cursor-pointer bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200 transition-colors"
          >
            Choose File
          </label>
        </div>
      )}

      {showNumber && setNumber && (
        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {title} Number
          </label>
          <input
            type="text"
            value={number || ''}
            onChange={(e) => setNumber(e.target.value)}
            placeholder={numberPlaceholder}
            pattern={numberPattern}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      <div className="max-w-4xl w-full space-y-8 relative z-10">
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
          {/* Company Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="">
                <img 
                  src={logo} 
                  alt="Company Logo" 
                  className="h-20 w-auto object-contain"
                />
              </div>
           
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-3">
              New Employee Registration
            </h2>
            <p className="text-gray-600 mb-8 text-sm">
              Already have an account?{' '}
              <a href="/login" className="font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-200 underline decoration-blue-300 underline-offset-2">
                Sign in here
              </a>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Basic Information */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h3>
              
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start">
                  <svg className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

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
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    placeholder="john.doe@company.com"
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
                    name="mobile"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    placeholder="9876543210"
                    maxLength={10}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="userId" className="block text-sm font-semibold text-gray-700 mb-2">
                  User ID *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <CreditCard className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="userId"
                    name="userId"
                    type="text"
                    autoComplete="username"
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    placeholder="EMP001"
                    minLength={3}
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
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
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
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400"
                    placeholder="••••••••"
                    minLength={6}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-2">
                  Account Type
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Shield className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    id="role"
                    name="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'admin' | 'user')}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-gray-400 appearance-none bg-white"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Document Upload */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Document Upload (Optional)</h3>
              <p className="text-sm text-gray-600 mb-4">
                You can upload these documents now or later from your profile.
              </p>

              <FileUploadSection
                title="Profile Photo"
                file={profilePhoto}
                setFile={setProfilePhoto}
              />

              <FileUploadSection
                title="PAN Card"
                file={panCard}
                setFile={setPanCard}
                number={panCardNumber}
                setNumber={setPanCardNumber}
                showNumber={true}
                numberPattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                numberPlaceholder="ABCDE1234F"
              />

              <FileUploadSection
                title="Aadhar Card"
                file={aadharCard}
                setFile={setAadharCard}
                number={aadharCardNumber}
                setNumber={setAadharCardNumber}
                showNumber={true}
                numberPattern="[0-9]{12}"
                numberPlaceholder="123456789012"
              />

              {/* <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">Document Guidelines</h4>
                <ul className="text-xs text-blue-600 space-y-1">
                  <li>• Supported formats: JPEG, PNG, GIF, PDF</li>
                  <li>• Maximum file size: 10MB per document</li>
                  <li>• PAN card format: ABCDE1234F</li>
                  <li>• Aadhar card: 12-digit number</li>
                </ul>
              </div> */}
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-4 px-4 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <UserPlus className="h-5 w-5 mr-2" />
                  Create Account
                </span>
              )}
            </button>
          </div>

          {/* Change Company */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleChangeCompany}
              className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
            >
              ← Change Company
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};