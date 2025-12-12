// components/admin/AllUsersSection.tsx
import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, Shield, Check, X, RefreshCw, 
  AlertCircle, Search, Filter, Users, Eye, FileText, Download
} from 'lucide-react';
import { getAllUsers } from '../../../utils/api';
import { User as UserType } from '../../../types/auth';
import { getCurrentCompany, getCurrentUser } from '../../../utils/auth';

interface UserWithDocuments extends UserType {
  id: string;
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  profile_photo_url?: string | null;
  pan_card_url?: string | null;
  aadhar_card_url?: string | null;
  pan_card_number?: string | null;
  aadhar_card_number?: string | null;
  documents_updated_at?: string | null;
  createdAt: string;
  updatedAt: string;
}

const AllUsersSection: React.FC = () => {
  const [users, setUsers] = useState<UserWithDocuments[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [selectedUserDocuments, setSelectedUserDocuments] = useState<UserWithDocuments | null>(null);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);
  const [currentCompany, setCurrentCompany] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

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
          pan_card_url: user.pan_card_url || null,
          aadhar_card_url: user.aadhar_card_url || null,
          pan_card_number: user.pan_card_number || null,
          aadhar_card_number: user.aadhar_card_number || null,
          documents_updated_at: user.documents_updated_at || null,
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

  const getStatusColor = (status: 'active' | 'inactive') => {
    return status === 'active' ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? 'text-purple-600 bg-purple-100' : 'text-blue-600 bg-blue-100';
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

  const countUserDocuments = (user: UserWithDocuments) => {
    let count = 0;
    if (user.profile_photo_url) count++;
    if (user.pan_card_url) count++;
    if (user.aadhar_card_url) count++;
    return count;
  };

  const getDocumentStatus = (user: UserWithDocuments) => {
    const count = countUserDocuments(user);
    return count > 0 ? `${count} document${count !== 1 ? 's' : ''}` : 'No documents';
  };

  const viewUserDocuments = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;

      if (!currentCompany) {
        setError('Company context not available. Please refresh the page.');
        return;
      }

      setSelectedUserDocuments(user);
      setShowDocumentsModal(true);
    } catch (error) {
      console.error('Error fetching user documents:', error);
      setError('Failed to load user documents');
    }
  };

  // Download document function
  const downloadDocument = (documentUrl: string, documentName: string) => {
    if (!documentUrl) return;
    
    try {
      let fullUrl = documentUrl;
      if (!documentUrl.startsWith('http')) {
        fullUrl = `http://tasktracker.claud${documentUrl}`;
      }
      
      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = documentName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading document:', error);
      setError('Failed to download document');
    }
  };

  const renderDocumentImage = (documentUrl: string | null, alt: string, defaultIcon: React.ReactNode) => {
    if (!documentUrl) {
      return defaultIcon;
    }

    const fullUrl = documentUrl.startsWith('http') 
      ? documentUrl 
      : `http://tasktracker.claud${documentUrl}`;

    return (
      <img
        src={fullUrl}
        alt={alt}
        className="h-16 w-16 rounded-full object-cover border"
        onError={(e) => {
          const parent = e.currentTarget.parentElement;
          if (parent) {
            parent.innerHTML = '';
            parent.appendChild(document.createTextNode(''));
            parent.appendChild(defaultIcon as any);
          }
        }}
      />
    );
  };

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

      {/* Users Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Information
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status & Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Documents
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registration Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => {
                const isSelf = currentUser?.id === user.id;
                return (
                  <tr key={user.id} className={`hover:bg-gray-50 ${isSelf ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center">
                          {user.profile_photo_url ? (
                            renderDocumentImage(
                              user.profile_photo_url,
                              user.name,
                              <User className="h-6 w-6 text-white" />
                            )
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
                          <div className="text-xs text-gray-500">
                            ID: {user.user_id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="h-4 w-4 mr-2 text-gray-400" />
                          {user.email || 'No email'}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="h-4 w-4 mr-2 text-gray-400" />
                          {user.mobile || 'No mobile'}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {user.role === 'admin' ? 'Administrator' : 'User'}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-1">
                        <span className={`text-sm ${countUserDocuments(user) > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                          {getDocumentStatus(user)}
                        </span>
                        <button
                          onClick={() => viewUserDocuments(user.id)}
                          className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                          disabled={!currentCompany}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View Documents
                        </button>
                        {user.documents_updated_at && (
                          <span className="text-xs text-gray-400">
                            Updated: {new Date(user.documents_updated_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(user.createdAt).toLocaleTimeString()}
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

      {/* Documents Modal with Download Options */}
      {showDocumentsModal && selectedUserDocuments && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Documents - {selectedUserDocuments.name}
              </h3>
              <button
                onClick={() => setShowDocumentsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Profile Photo */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Profile Photo</h4>
                {selectedUserDocuments.profile_photo_url ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {renderDocumentImage(
                        selectedUserDocuments.profile_photo_url,
                        "Profile",
                        <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <span className="text-green-600 text-sm block">Uploaded</span>
                      </div>
                    </div>
                    <button
                      onClick={() => downloadDocument(selectedUserDocuments.profile_photo_url!, 'profile_photo.jpg')}
                      className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </button>
                  </div>
                ) : (
                  <span className="text-gray-500 text-sm">Not uploaded</span>
                )}
              </div>

              {/* PAN Card */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">PAN Card</h4>
                {selectedUserDocuments.pan_card_url ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <FileText className="h-8 w-8 text-blue-500" />
                        <div>
                          <span className="text-green-600 text-sm block">Uploaded</span>
                          {selectedUserDocuments.pan_card_number && (
                            <span className="text-gray-600 text-sm">
                              Number: {selectedUserDocuments.pan_card_number}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => downloadDocument(selectedUserDocuments.pan_card_url!, 'pan_card.pdf')}
                        className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-gray-500 text-sm">Not uploaded</span>
                )}
              </div>

              {/* Aadhar Card */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Aadhar Card</h4>
                {selectedUserDocuments.aadhar_card_url ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <FileText className="h-8 w-8 text-green-500" />
                        <div>
                          <span className="text-green-600 text-sm block">Uploaded</span>
                          {selectedUserDocuments.aadhar_card_number && (
                            <span className="text-gray-600 text-sm">
                              Number: {selectedUserDocuments.aadhar_card_number}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => downloadDocument(selectedUserDocuments.aadhar_card_url!, 'aadhar_card.pdf')}
                        className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-gray-500 text-sm">Not uploaded</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllUsersSection;