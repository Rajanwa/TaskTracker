import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  FileText, 
  Users, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Download,
  MoreVertical,
  User,
  Check,
  X
} from 'lucide-react';
import { 
  getAllNotesAdmin, 
  deleteNote, 
  updateNote, 
  createNote, 
  getAllUsers, 
  getAvailableParties,
  updateNoteVisibility,
  exportNotesToCSV
} from '../../../utils/api';
import { Note, NoteFilters } from '../../../types/notes';
import { getCurrentUser } from '../../../utils/auth';

interface UserType {
  id: string;
  name: string;
  email: string;
  role: string;
}

const AllNotes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [filters, setFilters] = useState<NoteFilters>({});
  const [userSearch, setUserSearch] = useState('');
  const [showUserFilter, setShowUserFilter] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    party_type: '',
    custom_party_name: '',
    note_type: 'Income Tax',
    custom_note_type: '',
    description: '',
    visible_to_users: [] as string[]
  });

  const noteTypeOptions = ['Income Tax', 'GST', 'Books', 'Companies Act', 'Others'];
  const currentUser = getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    loadData();
  }, [filters]);

  useEffect(() => {
    // Filter users based on search
    if (userSearch.trim() === '') {
      setFilteredUsers(allUsers);
    } else {
      const searchTerm = userSearch.toLowerCase();
      const filtered = allUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
      );
      setFilteredUsers(filtered);
    }
  }, [userSearch, allUsers]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [notesData, usersData] = await Promise.all([
        getAllNotesAdmin(filters),
        getAllUsers()
      ]);
      
      console.log('📊 Notes data from API:', notesData);
      
      if (notesData && notesData.success !== false) {
        const notesArray = Array.isArray(notesData.data) ? notesData.data : [];
        setNotes(notesArray);
      } else {
        setNotes([]);
      }
      
      if (Array.isArray(usersData)) {
        setAllUsers(usersData);
        setFilteredUsers(usersData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setNotes([]);
      setAllUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof NoteFilters, value: string) => {
    setFilters((prev: any) => ({
      ...prev,
      [key]: value || undefined
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSelectedUsers([]);
    setUserSearch('');
  };

  const handleUserSelection = (userId: string) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  };

  const applyUserFilter = () => {
    if (selectedUsers.length > 0) {
      setFilters((prev: any) => ({
        ...prev,
        user_id: selectedUsers.join(',')
      }));
    } else {
      const { user_id, ...restFilters } = filters;
      setFilters(restFilters);
    }
    setShowUserFilter(false);
  };

  const validateForm = (): boolean => {
    const errors = [];

    if (!formData.party_type) {
      errors.push('Please select a party');
    } else if (formData.party_type === 'Others' && !formData.custom_party_name.trim()) {
      errors.push('Please enter a custom party name');
    }

    if (!formData.note_type) {
      errors.push('Please select a note type');
    } else if (formData.note_type === 'Others' && !formData.custom_note_type.trim()) {
      errors.push('Please enter a custom note type');
    }

    if (!formData.description.trim()) {
      errors.push('Please enter a description');
    }

    if (errors.length > 0) {
      alert(errors.join('\n'));
      return false;
    }

    return true;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (editingNote) {
        await updateNote(editingNote.id, formData);
      } else {
        await createNote(formData);
      }
      resetForm();
      loadData();
    } catch (error: any) {
      console.error('Error saving note:', error);
      alert(`Error saving note: ${error.message || 'Please try again'}`);
    }
  };

  const resetForm = () => {
    setFormData({
      party_type: '',
      custom_party_name: '',
      note_type: 'Income Tax',
      custom_note_type: '',
      description: '',
      visible_to_users: []
    });
    setEditingNote(null);
    setShowForm(false);
  };

  const handleEdit = (note: Note) => {
    setFormData({
      party_type: note.party_type,
      custom_party_name: note.custom_party_name || '',
      note_type: note.note_type,
      custom_note_type: note.custom_note_type || '',
      description: note.description,
      visible_to_users: note.visible_to_users || []
    });
    setEditingNote(note);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      alert('Only administrators can delete notes');
      return;
    }

    if (window.confirm('Are you sure you want to delete this note? This action cannot be undone.')) {
      try {
        await deleteNote(id);
        loadData();
      } catch (error: any) {
        alert(`Error deleting note: ${error.message}`);
      }
    }
  };

  const toggleUserVisibility = async (noteId: string, userId: string) => {
    try {
      const note = notes.find(n => n.id === noteId);
      if (!note) return;

      const currentVisibleUsers = note.visible_to_users || [];
      const updatedVisibleUsers = currentVisibleUsers.includes(userId)
        ? currentVisibleUsers.filter((id: string) => id !== userId)
        : [...currentVisibleUsers, userId];

      await updateNoteVisibility(noteId, updatedVisibleUsers);
      
      setNotes(prev => prev.map(n => 
        n.id === noteId 
          ? { ...n, visible_to_users: updatedVisibleUsers }
          : n
      ));
    } catch (error) {
      console.error('Error updating note visibility:', error);
      alert('Error updating visibility settings');
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const isNoteOwner = (note: Note) => {
    return note.created_by === currentUser?.id;
  };

  const canEditNote = (note: Note) => {
    return isAdmin || isNoteOwner(note);
  };

  const canDeleteNote = (note: Note) => {
    return isAdmin;
  };

  const getOtherUsers = () => {
    return allUsers.filter(user => user.id !== currentUser?.id);
  };

  const getFilteredNotes = () => {
    let filtered = [...notes];

    // Apply user filter
    if (filters.user_id) {
      const userIds = filters.user_id.split(',');
      filtered = filtered.filter(note => userIds.includes(note.created_by));
    }

    // Apply other filters
    if (filters.party_name) {
      filtered = filtered.filter(note => note.party_name === filters.party_name);
    }

    if (filters.note_type) {
      filtered = filtered.filter(note => note.note_type === filters.note_type);
    }

    if (filters.start_date) {
      filtered = filtered.filter(note => new Date(note.created_at) >= new Date(filters.start_date!));
    }

    if (filters.end_date) {
      filtered = filtered.filter(note => new Date(note.created_at) <= new Date(filters.end_date!));
    }

    return filtered;
  };

  const filteredNotes = getFilteredNotes();

  const getUniqueParties = () => {
    return [...new Set(notes.map(note => note.party_name))].sort();
  };

  const exportNotes = async () => {
    try {
      const csvData = await exportNotesToCSV(filters);
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notes_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting notes:', error);
      alert('Failed to export notes');
    }
  };

  const getUserNameById = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
  };

  const getUserEmailById = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    return user ? user.email : '';
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">


      {/* Filters Section */}
      <div className="mb-6 bg-white rounded-lg shadow border p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Filters</h3>
          <button
            onClick={clearFilters}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Clear All Filters
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Party Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Party Name
            </label>
            <select
              value={filters.party_name || ''}
              onChange={(e) => handleFilterChange('party_name', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Parties</option>
              {getUniqueParties().map(party => (
                <option key={party} value={party}>{party}</option>
              ))}
            </select>
          </div>

          {/* Note Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note Type
            </label>
            <select
              value={filters.note_type || ''}
              onChange={(e) => handleFilterChange('note_type', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              {noteTypeOptions.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* User Filter Button */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Users
            </label>
            <button
              onClick={() => setShowUserFilter(!showUserFilter)}
              className={`w-full flex items-center justify-between border rounded-md px-3 py-2 ${
                filters.user_id ? 'border-blue-300 bg-blue-50' : 'border-gray-300'
              }`}
            >
              <span className="truncate">
                {filters.user_id 
                  ? `${selectedUsers.length} user(s) selected`
                  : 'All Users'
                }
              </span>
              <Users className="h-4 w-4 text-gray-500" />
            </button>
          </div>

   

        </div>

        {/* User Filter Modal */}
        {showUserFilter && (
          <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium text-gray-700">Select Users</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedUsers(allUsers.map(u => u.id))}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedUsers([])}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Clear All
                </button>
              </div>
            </div>
            
            {/* User Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search users..."
              />
            </div>
            
            {/* User List */}
            <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md">
              {filteredUsers.map(user => (
                <div
                  key={user.id}
                  onClick={() => handleUserSelection(user.id)}
                  className={`flex items-center p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                    selectedUsers.includes(user.id) ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 ${
                    selectedUsers.includes(user.id) ? 'bg-blue-500' : 'bg-gray-200'
                  }`}>
                    {selectedUsers.includes(user.id) ? (
                      <Check className="h-3 w-3 text-white" />
                    ) : (
                      <User className="h-3 w-3 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    user.role === 'admin' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Action Buttons */}
            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => setShowUserFilter(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={applyUserFilter}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Apply Filter
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="mb-6 bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              {editingNote ? 'Edit Note' : 'Create New Note'}
            </h2>
            <button
              onClick={resetForm}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Party Selection */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Party Name *
                  </label>
                  <div className="space-y-3">
                    <select
                      value={formData.party_type}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData(prev => ({ 
                          ...prev, 
                          party_type: value,
                          custom_party_name: value === 'Others' ? prev.custom_party_name : ''
                        }));
                      }}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Party</option>
                      <option value="Rajan">Rajan</option>
                      <option value="Abhi">Abhi</option>
                      <option value="Chandu">Chandu</option>
                      <option value="Ranjeet">Ranjeet</option>
                      <option value="Others">Others (Custom Name)</option>
                    </select>
                    
                    {formData.party_type === 'Others' && (
                      <div>
                        <input
                          type="text"
                          value={formData.custom_party_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, custom_party_name: e.target.value }))}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                          placeholder="Enter custom party name"
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Note Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note Type *
                  </label>
                  <div className="space-y-3">
                    <select
                      value={formData.note_type}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData(prev => ({ 
                          ...prev, 
                          note_type: value,
                          custom_note_type: value === 'Others' ? prev.custom_note_type : ''
                        }));
                      }}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Type</option>
                      {noteTypeOptions.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    
                    {formData.note_type === 'Others' && (
                      <div>
                        <input
                          type="text"
                          value={formData.custom_note_type}
                          onChange={(e) => setFormData(prev => ({ ...prev, custom_note_type: e.target.value }))}
                          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                          placeholder="Enter custom note type"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Visibility Settings */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Visibility Settings
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Select users who can see this note. If no users are selected, the note will be visible to all users.
                  </p>
                  
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {getOtherUsers().map(user => (
                      <div key={user.id} className="flex items-center p-2 hover:bg-gray-100 rounded">
                        <input
                          type="checkbox"
                          id={`user-${user.id}`}
                          checked={formData.visible_to_users.includes(user.id)}
                          onChange={(e) => {
                            const updatedUsers = e.target.checked
                              ? [...formData.visible_to_users, user.id]
                              : formData.visible_to_users.filter(id => id !== user.id);
                            setFormData(prev => ({ ...prev, visible_to_users: updatedUsers }));
                          }}
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <label 
                          htmlFor={`user-${user.id}`}
                          className="ml-3 flex-1 cursor-pointer"
                        >
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </label>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                    ))}
                    
                    {getOtherUsers().length === 0 && (
                      <div className="text-center py-4 text-gray-500">
                        No other users found
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={5}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Enter detailed note description..."
                required
              />
              <div className="mt-1 text-sm text-gray-500">
                {formData.description.length} characters
              </div>
            </div>
            
            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                {editingNote ? 'Update Note' : 'Create Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notes Table */}
      <div className="bg-white rounded-lg shadow border overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <FileText className="h-6 w-6 mr-3 text-blue-600" />
                All Users' Notes
                <span className="ml-3 bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
                  {filteredNotes.length} notes
                </span>
              </h2>
              <p className="text-gray-600 mt-2">
                Showing notes from all users. Admins can edit, delete, and manage visibility for all notes.
              </p>
            </div>
            
            {loading && (
              <div className="flex items-center text-blue-600">
                <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                Loading...
              </div>
            )}
          </div>
        </div>
        
        {loading && !notes.length ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
            <p className="mt-4 text-gray-600">Loading notes...</p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {notes.length === 0 
                ? 'No notes have been created yet.' 
                : 'No notes match your filter criteria. Try adjusting your filters.'
              }
            </p>
          
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Party Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Created By
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Visibility
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredNotes.map((note) => (
                  <tr key={note.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(note.created_at)}</div>
                      <div className="text-xs text-gray-500">{formatTime(note.created_at)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{note.party_name}</div>
                      {note.party_type === 'Others' && note.custom_party_name && (
                        <div className="text-xs text-gray-500">Custom: {note.custom_party_name}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`px-3 py-1 text-xs rounded-full ${
                          note.note_type === 'Income Tax' ? 'bg-red-100 text-red-800' :
                          note.note_type === 'GST' ? 'bg-green-100 text-green-800' :
                          note.note_type === 'Books' ? 'bg-blue-100 text-blue-800' :
                          note.note_type === 'Companies Act' ? 'bg-purple-100 text-purple-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {note.note_type}
                        </span>
                        {note.note_type === 'Others' && note.custom_note_type && (
                          <span className="ml-2 text-xs text-gray-500">({note.custom_note_type})</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-900 line-clamp-2">{note.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                          isNoteOwner(note) ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          {isNoteOwner(note) ? (
                            <User className="h-4 w-4 text-green-600" />
                          ) : (
                            <Users className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{getUserNameById(note.created_by)}</div>
                          <div className="text-xs text-gray-500">{getUserEmailById(note.created_by)}</div>
                          {isNoteOwner(note) && (
                            <span className="text-xs text-green-600 font-medium">(You)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {getOtherUsers().map(user => {
                            const isVisible = (note.visible_to_users || []).includes(user.id);
                            return (
                              <button
                                key={user.id}
                                onClick={() => toggleUserVisibility(note.id, user.id)}
                                className={`flex items-center px-2 py-1 text-xs rounded-full border transition-colors ${
                                  isVisible
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                    : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                                }`}
                                title={`${user.name} - Click to ${isVisible ? 'hide' : 'show'}`}
                              >
                                {isVisible ? (
                                  <Eye className="h-3 w-3 mr-1" />
                                ) : (
                                  <EyeOff className="h-3 w-3 mr-1" />
                                )}
                                {user.name.split(' ')[0]}
                              </button>
                            );
                          })}
                          {(note.visible_to_users || []).length === 0 && (
                            <span className="text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                              Visible to all
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        {canEditNote(note) && (
                          <button
                            onClick={() => handleEdit(note)}
                            className="flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 border border-blue-200 transition-colors"
                            title="Edit Note"
                          >
                            <Edit className="h-4 w-4 mr-1.5" />
                            Edit
                          </button>
                        )}
                        
                        {canDeleteNote(note) && (
                          <button
                            onClick={() => handleDelete(note.id)}
                            className="flex items-center px-3 py-1.5 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 border border-red-200 transition-colors"
                            title="Delete Note"
                          >
                            <Trash2 className="h-4 w-4 mr-1.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Footer */}
      {filteredNotes.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600 mb-2 md:mb-0">
              Showing <span className="font-semibold">{filteredNotes.length}</span> of <span className="font-semibold">{notes.length}</span> total notes
              {filters.user_id && (
                <span className="ml-4">
                  from <span className="font-semibold">{selectedUsers.length} user(s)</span>
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600">
              Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllNotes;