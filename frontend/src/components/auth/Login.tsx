// Fron\src\components\auth\Login.tsx - MODIFIED VERSION
import React, { useState } from 'react';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../../utils/api';
import logo from "../../public/logo.png";

export const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Hardcoded company database for kgrs01_task_db
  const COMPANY_DATABASE = 'kgrs01_task_db';
  const COMPANY_INFO = {
    companyId: 'KGRS01',
    companyName: 'KGRS01 Company',
    databaseName: COMPANY_DATABASE
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.login || !formData.password) {
      setError('Login ID/Email and password are required');
      setLoading(false);
      return;
    }

    try {
      // Store the hardcoded company information
      localStorage.setItem('selectedCompany', JSON.stringify(COMPANY_INFO));
      console.log('✅ Using company database:', COMPANY_DATABASE);

      // Call the login API
      const response = await loginUser({
        login: formData.login,
        password: formData.password
      });

      // Store user data and token
      localStorage.setItem('user', JSON.stringify(response.user));
      localStorage.setItem('token', response.token);

      console.log('✅ User login successful, redirecting...');

      // Redirect based on role
      if (response.user.role === 'admin') {
        navigate('/admin_d');
      } else {
        navigate('/user_d');
      }
    } catch (err: any) {
      console.error('❌ User login error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Add demo credentials button for testing
  const fillDemoCredentials = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setFormData({
        login: 'admin',
        password: 'admin123'
      });
    } else {
      setFormData({
        login: 'user1',
        password: 'user123'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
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
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
             Task Tracker
            </h2>
        
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2 text-red-500" />
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="login" className="block text-sm font-semibold text-gray-700 mb-2">
                Login ID or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="login"
                  name="login"
                  type="text"
                  required
                  value={formData.login}
                  onChange={(e) => setFormData({ ...formData, login: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="admin or user@company.com"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
            </div>

    

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 mt-2 border border-transparent text-base font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <LogIn className="h-5 w-5 mr-2" />
                  Sign In
                </span>
              )}
            </button>
              
          </form>
        </div>
      </div>
    </div>
  );
};