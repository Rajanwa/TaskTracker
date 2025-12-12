// components/admin/UserStatusManagement.tsx
import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Shield, Check, X, RefreshCw, AlertCircle, 
  Lock, Unlock, Search, Filter, Users
} from 'lucide-react';
import { getAllUsers, updateUserPermissions } from '../../../utils/api';
import { User as UserType, UserPermissions } from '../../../types/auth';
import { getCurrentCompany, getCurrentUser } from '../../../utils/auth';

interface UserWithDocuments extends UserType {
  id: string;
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  permissions: UserPermissions;
  profile_photo_url?: string | null;
  createdAt: string;
  updatedAt: string;
}

const permissionLabels: Record<keyof UserPermissions, string> = {
  canAccessTasks: 'Tasks Access',
  canAccessMIS: 'MIS Reports Access',
  canAccessLeave: 'Leave Management Access',
  canSubmitReports: 'Submit Reports',
  canViewDashboard: 'Dashboard Access'
};

const permissionDescriptions: Record<keyof UserPermissions, string> = {
  canAccessTasks: 'Access task management and assignments',
  canAccessMIS: 'View and submit MIS reports',
  canAccessLeave: 'Apply for leave and view leave status',
  canSubmitReports: 'Submit daily work reports',
  canViewDashboard: 'Access the main dashboard'
};

const defaultPermissions: UserPermissions = {
  canAccessTasks: true,
  canAccessMIS: true,
  canAccessLeave: true,
  canSubmitReports: true,
  canViewDashboard: true
};

const UserStatusManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithDocuments[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [currentCompany, setCurrentCompany] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  const permissionKeys = Object.keys(defaultPermissions) as (keyof UserPermissions)[];

  useEffect(() => {
    const company = getCurrentCompany();
    const user = getCurrentUser();
    setCurrentCompany(company);
    setCurrentUser(user);
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const usersData = await getAllUsers();
      
      if (Array.isArray(usersData) && usersData.length > 0) {
        const usersWithDocs = usersData.map(user => ({
          ...user,
          profile_photo_url: user.profile_photo_url || null,
          status: (user.status === 'active' || user.status === 'inactive') ? user.status : 'active'
        })) as UserWithDocuments[];
        
        setUsers(usersWithDocs);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 5000);
  };

  const isCurrentUser = (userId: string): boolean => {
    return currentUser?.id === userId;
  };

  const updateUserStatus = async (userId: string, newStatus: 'active' | 'inactive'): Promise<void> => {
    try {
      if (isCurrentUser(userId)) {
        throw new Error('You cannot modify your own account status');
      }

      const company = getCurrentCompany();
      const token = localStorage.getItem('token');
      const companyToken = localStorage.getItem('companyToken');

      if (!company) {
        throw new Error('No company selected');
      }

      const response = await fetch(`http://tasktracker.claud/api/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Company-Database': company.databaseName,
          ...(companyToken && { 'X-Company-Token': companyToken }),
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { error: `${response.status} ${response.statusText}` };
        }
        throw new Error(errorData.error || `Failed to update user status: ${response.status}`);
      }

      await response.json();
    } catch (error) {
      console.error('❌ Error updating user status:', error);
      throw error;
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: 'active' | 'inactive') => {
    try {
      if (isCurrentUser(userId)) {
        setError('You cannot activate or deactivate your own account');
        return;
      }

      setSaving(userId);
      setError(null);

      const newStatus: 'active' | 'inactive' = currentStatus === 'active' ? 'inactive' : 'active';

      await updateUserStatus(userId, newStatus);

      setUsers(prev => prev.map(user =>
        user.id === userId ? { ...user, status: newStatus } : user
      ));

      if (newStatus === 'inactive') {
        await handleBulkPermissionUpdate(userId, false);
      } else {
        await handleBulkPermissionUpdate(userId, true);
      }

      showSuccess(`User ${newStatus === 'active' ? 'activated with all permissions enabled' : 'deactivated with all permissions disabled'}`);
    } catch (error: any) {
      console.error('❌ Error updating user status:', error);
      setError(`Failed to update user status: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(null);
    }
  };

  const handlePermissionToggle = async (userId: string, permissionKey: keyof UserPermissions) => {
    try {
      if (isCurrentUser(userId)) {
        setError('You cannot modify your own permissions');
        return;
      }

      setSaving(`${userId}-${String(permissionKey)}`);
      setError(null);

      const user = users.find(u => u.id === userId);
      if (!user) return;

      const updatedPermissions = {
        ...user.permissions,
        [permissionKey]: !user.permissions[permissionKey]
      };

      await updateUserPermissions(userId, { permissions: updatedPermissions });

      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, permissions: updatedPermissions } : u
      ));

      showSuccess(`Permission "${permissionLabels[permissionKey]}" ${updatedPermissions[permissionKey] ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('❌ Error updating permissions:', error);
      setError(`Failed to update permissions: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(null);
    }
  };

  const handleBulkPermissionUpdate = async (userId: string, enableAll: boolean) => {
    try {
      if (isCurrentUser(userId)) {
        setError('You cannot modify your own permissions');
        return;
      }

      setSaving(userId);
      setError(null);

      const updatedPermissions: UserPermissions = enableAll ? {
        canAccessTasks: true,
        canAccessMIS: true,
        canAccessLeave: true,
        canSubmitReports: true,
        canViewDashboard: true
      } : {
        canAccessTasks: false,
        canAccessMIS: false,
        canAccessLeave: false,
        canSubmitReports: false,
        canViewDashboard: false
      };

      await updateUserPermissions(userId, { permissions: updatedPermissions });

      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, permissions: updatedPermissions } : u
      ));

      showSuccess(`All permissions ${enableAll ? 'enabled' : 'disabled'} successfully`);
    } catch (error: any) {
      console.error('❌ Error in bulk permission update:', error);
      setError(`Failed to update permissions: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(null);
    }
  };

  const getPermissionIcon = (hasPermission: boolean) => {
    return hasPermission ?
      <Check className="h-4 w-4 text-green-600" /> :
      <X className="h-4 w-4 text-red-600" />;
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.user_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.mobile?.includes(searchTerm);

    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 flex-col">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mb-2" />
        <div>Loading users...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded">
          <div className="flex items-center">
            <Check className="h-5 w-5 mr-2" />
            <span>{success}</span>
          </div>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permissions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => {
                const isSelf = isCurrentUser(user.id);
                return (
                  <tr key={user.id} className={`hover:bg-gray-50 ${isSelf ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center">
                          {user.profile_photo_url ? (
                            <img
                              src={user.profile_photo_url.startsWith('http') 
                                ? user.profile_photo_url 
                                : `http://tasktracker.claud${user.profile_photo_url}`}
                              alt={user.name}
                              className="h-12 w-12 rounded-full object-cover"
                              onError={(e) => {
                                const parent = e.currentTarget.parentElement;
                                if (parent) {
                                  parent.innerHTML = '';
                                  parent.appendChild(document.createTextNode(''));
                                  parent.appendChild(<User className="h-6 w-6 text-white" /> as any);
                                }
                              }}
                            />
                          ) : (
                            <User className="h-6 w-6 text-white" />
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 flex items-center">
                            {user.name || 'No Name'}
                            {isSelf && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Mail className="h-4 w-4 mr-1" />
                            {user.email || 'No Email'}
                          </div>
                          <div className="text-xs text-gray-400">
                            ID: {user.user_id}
                             {/* • {user.role === 'admin' ? 'Administrator' : 'User'} */}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        {permissionKeys.map((permissionKey) => (
                          <div key={String(permissionKey)} className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-700">
                                {permissionLabels[permissionKey]}
                              </div>
                              <div className="text-xs text-gray-500">
                                {permissionDescriptions[permissionKey]}
                              </div>
                            </div>
                            <div className="ml-4">
                              {getPermissionIcon(user.permissions[permissionKey])}
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-3">
                        {/* Status Toggle */}
                        {isSelf ? (
                          <div className="text-center p-2 bg-gray-100 rounded border">
                            <span className="text-xs text-gray-500">Your account</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStatusToggle(user.id, user.status)}
                            disabled={saving === user.id}
                            className={`inline-flex items-center justify-center px-3 py-2 rounded text-sm font-medium ${
                              user.status === 'active'
                                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-300'
                                : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-300'
                            } disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
                          >
                            {saving === user.id ? (
                              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                            ) : user.status === 'active' ? (
                              <Lock className="h-4 w-4 mr-2" />
                            ) : (
                              <Unlock className="h-4 w-4 mr-2" />
                            )}
                            {user.status === 'active' ? 'Deactivate User' : 'Activate User'}
                          </button>
                        )}

                        {/* Bulk Permission Actions */}
                        {!isSelf && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => handleBulkPermissionUpdate(user.id, true)}
                              disabled={saving === user.id}
                              className="flex items-center justify-center bg-green-100 text-green-700 hover:bg-green-200 px-2 py-2 rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed border border-green-300 transition-colors"
                            >
                              <Check className="h-3 w-3 mr-1" />
                              Enable All
                            </button>
                            <button
                              onClick={() => handleBulkPermissionUpdate(user.id, false)}
                              disabled={saving === user.id}
                              className="flex items-center justify-center bg-red-100 text-red-700 hover:bg-red-200 px-2 py-2 rounded text-xs disabled:opacity-50 disabled:cursor-not-allowed border border-red-300 transition-colors"
                            >
                              <X className="h-3 w-3 mr-1" />
                              Disable All
                            </button>
                          </div>
                        )}

                        {/* Individual Permission Toggles */}
                        {!isSelf && (
                          <div className="grid grid-cols-1 gap-1">
                            {permissionKeys.map((permissionKey) => (
                              <button
                                key={String(permissionKey)}
                                onClick={() => handlePermissionToggle(user.id, permissionKey)}
                                disabled={saving === `${user.id}-${String(permissionKey)}`}
                                className={`flex items-center justify-between px-3 py-2 rounded border text-xs transition-colors ${
                                  user.permissions[permissionKey]
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                              >
                                <span>{permissionLabels[permissionKey]}</span>
                                {saving === `${user.id}-${String(permissionKey)}` ? (
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                ) : user.permissions[permissionKey] ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <X className="h-3 w-3" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="px-4 py-8 text-center text-gray-500">
            <User className="h-12 w-12 mx-auto text-gray-400 mb-2" />
            <p className="text-lg font-medium">No users found</p>
            <p className="text-sm">
              {searchTerm || statusFilter !== 'all' || roleFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Users will appear here once they register in the system.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserStatusManagement;