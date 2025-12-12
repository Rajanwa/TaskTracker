import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { logout, getUserDisplayName, getCurrentUser } from '../utils/auth';
import { User as UserType } from '../types/auth';
import AdminSidebar from '../components/admin/AdminSidebar';
import UserSidebar from '../components/user/UserSidebar';
import logo from "../public/logo.png";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isUserRoute = location.pathname.startsWith('/user') || location.pathname === '/user_d';

  const handleLogout = () => {
    logout(); // This will now redirect to appropriate login page
  };

  const getSidebar = () => {
    if (isAdminRoute && currentUser?.role === 'admin') {
      return <AdminSidebar />;
    }
    if ((isUserRoute || currentUser?.role === 'user') && currentUser) {
      return <UserSidebar />;
    }
    return null;
  };

  const sidebar = getSidebar();

  // Get profile photo URL or use default icon
  const getProfilePhoto = () => {
    if (currentUser?.profile_photo_url) {
      const photoUrl = currentUser.profile_photo_url;
      if (photoUrl.startsWith('http')) {
        return photoUrl;
      } else {
        return `http://tasktracker.claud${photoUrl}`;
      }
    }
    return null;
  };
  
  const profilePhoto = getProfilePhoto();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      {sidebar && (
        <div className="w-64 bg-white shadow-lg">
          <div className="p-4 border-b">
            <div className="flex items-center justify-start space-x-3 mb-3">
              <div className="">
                <img 
                  src={logo} 
                  alt="Company Logo" 
                  className="h-6 w-auto object-contain"
                />
              </div>
              <h1 className="text-xl font-bold text-gray-800">TaskTracker</h1>
            </div>
            <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
              {currentUser?.role === 'admin' ? 'Admin Panel' : 'User Panel'}
            </div>
          </div>
          {sidebar}
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex justify-between items-center px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {isAdminRoute ? 'Admin Dashboard' : 'User Dashboard'}
              </h2>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                {/* Profile Photo with proper fallback */}
                {profilePhoto ? (
                  <div className="relative">
                    <img 
                      src={profilePhoto}
                      alt="Profile"
                      className="h-8 w-8 rounded-full object-cover border-2 border-gray-200"
                      onError={(e) => {
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          parent.innerHTML = `
                            <div class="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <svg class="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                              </svg>
                            </div>
                          `;
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700">
                    {getUserDisplayName()}
                  </span>
                  <span className="text-xs text-gray-500 capitalize">
                    {currentUser?.role}
                  </span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  currentUser?.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {currentUser?.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};