// front/src/components/admin/InvitationManagement.tsx - UPDATED WITH USER ID FIELD
import React, { useState } from 'react';
import { Send, Mail, User, Shield, RefreshCw, Check, X, CreditCard } from 'lucide-react';
import { getCurrentCompany } from '../../../utils/auth';

interface InvitationForm {
  email: string;
  userId: string; // ADDED: User ID field
  role: 'user' | 'admin';
}

export const InvitationManagement: React.FC = () => {
  const [formData, setFormData] = useState<InvitationForm>({
    email: '',
    userId: '', // ADDED: Initialize user ID field
    role: 'user'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const company = getCurrentCompany();
      
      if (!company) {
        throw new Error('Company not selected. Please login again.');
      }

      // Validate user ID - ADDED: User ID validation
      if (!formData.userId || formData.userId.trim() === '') {
        throw new Error('User ID is required');
      }

      // Validate user ID format - ADDED: Basic format validation
      if (formData.userId.length < 3) {
        throw new Error('User ID must be at least 3 characters long');
      }

      const response = await fetch('http://tasktracker.claud/api/invitations/send-invitation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Company-Database': company.databaseName,
          'X-Company-Token': localStorage.getItem('companyToken') || ''
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send invitation');
      }

      const result = await response.json();
      setSuccess(`Invitation sent successfully to ${formData.email} with User ID: ${formData.userId}`);
      setFormData({ email: '', userId: '', role: 'user' }); // RESET: Clear user ID field too

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Invitations</h1>
        <p className="text-gray-600">Send invitation links to new users via email</p>
      </div>

      {/* Invitation Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Send New Invitation</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
            <div className="flex items-center">
              <X className="h-5 w-5 mr-2" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded">
            <div className="flex items-center">
              <Check className="h-5 w-5 mr-2" />
              <span>{success}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                id="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="user@company.com"
              />
            </div>
          </div>

          {/* ADDED: User ID Field */}
          <div>
            <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
              User ID *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CreditCard className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="userId"
                required
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="EMP001"
                minLength={3}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Unique identifier for the user (min. 3 characters)
            </p>
          </div>

          {/* Role Field */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Shield className="h-5 w-5 text-gray-400" />
              </div>
              <select
                id="role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'user' | 'admin' })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="user">User</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
        
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Invitation
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Instructions - UPDATED */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">How It Works</h3>
        <div className="space-y-3 text-sm text-blue-700">
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-full p-1 mr-3 mt-1">
              <span className="text-blue-600 font-bold text-xs">1</span>
            </div>
            <p>Enter the user's email address and assign a unique User ID</p>
          </div>
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-full p-1 mr-3 mt-1">
              <span className="text-blue-600 font-bold text-xs">2</span>
            </div>
            <p>An invitation link will be sent to their email (valid for 7 days)</p>
          </div>
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-full p-1 mr-3 mt-1">
              <span className="text-blue-600 font-bold text-xs">3</span>
            </div>
            <p>The user clicks the link and completes their registration</p>
          </div>
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-full p-1 mr-3 mt-1">
              <span className="text-blue-600 font-bold text-xs">4</span>
            </div>
            <p>They'll be automatically added to your company with the specified User ID and role</p>
          </div>
          <div className="mt-4 p-3 bg-blue-100 rounded border border-blue-200">
            <p className="font-semibold">Note about User IDs:</p>
            <p className="text-xs mt-1">
              • User IDs must be unique across your company<br/>
              • Users will use this ID to login to the system<br/>
              • Choose meaningful IDs like EMP001, DEV002, etc.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvitationManagement;