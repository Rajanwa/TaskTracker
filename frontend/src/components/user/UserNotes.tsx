import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Edit, Trash2, User, Users, Eye, EyeOff, RefreshCw, Filter, X } from 'lucide-react';
import { 
  getNotesWithViewType,
  getPartiesWithViewType,
  getNotesByPartyWithViewType,
  getAllUsers,
  updateNoteVisibility,
  createNote,
  updateNote,
  deleteNote,
  getCombinedPartyOptions
} from '../../utils/api';
import { Note, NoteFilters } from '../../types/notes';
import { getCurrentUser, hasRole } from '../../utils/auth';

interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface FormData {
  party_type: string;
  custom_party_name: string;
  note_type: string;
  custom_note_type: string;
  description: string;
  visible_to_users: string[];
}

const UserNotes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [allPartyOptions, setAllPartyOptions] = useState<string[]>([]);
  const [filteredParties, setFilteredParties] = useState<string[]>([]);
  const [allUsers, setAllUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingParties, setLoadingParties] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [filters, setFilters] = useState<NoteFilters>({});
  const [selectedParty, setSelectedParty] = useState<string>('');
  const [viewType, setViewType] = useState<'my' | 'shared' | 'all'>('my');
  const [partySearch, setPartySearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<FormData>({
    party_type: '',
    custom_party_name: '',
    note_type: 'Income Tax',
    custom_note_type: '',
    description: '',
    visible_to_users: []
  });

  const noteTypeOptions = ['Income Tax', 'GST', 'Books', 'Companies Act', 'Others'];
  const currentUser = getCurrentUser();
  const isAdmin = hasRole('admin');

  useEffect(() => {
    loadData();
    loadPartyOptions();
  }, [filters, viewType]);

  useEffect(() => {
    if (partySearch.trim() === '') {
      setFilteredParties(allPartyOptions);
    } else {
      const searchTerm = partySearch.toLowerCase();
      const filtered = allPartyOptions.filter(party => 
        party.toLowerCase().includes(searchTerm)
      );
      setFilteredParties(filtered);
    }
  }, [partySearch, allPartyOptions]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [notesData, usersData] = await Promise.all([
        getNotesWithViewType({ ...filters, view_type: viewType }),
        getAllUsers()
      ]);
      
      if (notesData && notesData.success !== false) {
        const notesArray = Array.isArray(notesData.data) ? notesData.data : [];
        setNotes(notesArray);
      } else {
        setNotes([]);
      }
      
      if (Array.isArray(usersData)) {
        setAllUsers(usersData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setNotes([]);
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const loadPartyOptions = async () => {
    setLoadingParties(true);
    try {
      const parties = await getCombinedPartyOptions();
      const allOptions = [...parties, 'Others'].filter((value, index, self) => 
        self.indexOf(value) === index
      );
      setAllPartyOptions(allOptions);
      setFilteredParties(allOptions);
    } catch (error) {
      console.error('Error loading party options:', error);
      setAllPartyOptions(['Rajan', 'Abhi', 'Chandu', 'Ranjeet', 'Others']);
      setFilteredParties(['Rajan', 'Abhi', 'Chandu', 'Ranjeet', 'Others']);
    } finally {
      setLoadingParties(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.party_type) {
      errors.party_type = 'Please select a party';
    } else if (formData.party_type === 'Others' && !formData.custom_party_name.trim()) {
      errors.custom_party_name = 'Please enter a custom party name';
    }

    if (!formData.note_type) {
      errors.note_type = 'Please select a note type';
    } else if (formData.note_type === 'Others' && !formData.custom_note_type.trim()) {
      errors.custom_note_type = 'Please enter a custom note type';
    }

    if (!formData.description.trim()) {
      errors.description = 'Please enter a description';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submissionData = {
      party_type: formData.party_type,
      custom_party_name: formData.party_type === 'Others' ? formData.custom_party_name : '',
      note_type: formData.note_type,
      custom_note_type: formData.note_type === 'Others' ? formData.custom_note_type : '',
      description: formData.description,
      visible_to_users: formData.visible_to_users
    };

    try {
      if (editingNote) {
        await updateNote(editingNote.id, submissionData);
      } else {
        await createNote(submissionData);
      }
      resetForm();
      loadData();
      loadPartyOptions();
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
    setFormErrors({});
    setEditingNote(null);
    setShowForm(false);
    setPartySearch('');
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

    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(id);
        loadData();
      } catch (error: any) {
        alert(`Error deleting note: ${error.message}`);
      }
    }
  };

  const handleFilterChange = (key: keyof NoteFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSelectedParty('');
    setPartySearch('');
  };

  const handleViewTypeChange = (type: 'my' | 'shared' | 'all') => {
    setViewType(type);
    setSelectedParty('');
    setFilters({});
  };

  const toggleUserVisibility = async (noteId: string, userId: string) => {
    try {
      const note = notes.find(n => n.id === noteId);
      if (!note) return;

      const currentVisibleUsers = note.visible_to_users || [];
      const updatedVisibleUsers = currentVisibleUsers.includes(userId)
        ? currentVisibleUsers.filter(id => id !== userId)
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
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const isNoteOwner = (note: Note) => {
    return note.created_by === currentUser?.id;
  };

  const canEditNote = (note: Note) => {
    return isAdmin || isNoteOwner(note);
  };

  const canDeleteNote = (note: Note) => {
    return isAdmin || isNoteOwner(note);
  };

  const getVisibleNotes = () => {
    let filtered = [...notes];

    if (viewType === 'my') {
      filtered = filtered.filter(note => note.created_by === currentUser?.id);
    } else if (viewType === 'shared') {
      filtered = filtered.filter(note => 
        note.created_by !== currentUser?.id && 
        (note.visible_to_users || []).includes(currentUser?.id || '')
      );
    } else if (viewType === 'all' && !isAdmin) {
      filtered = filtered.filter(note => 
        note.created_by === currentUser?.id || 
        (note.visible_to_users || []).includes(currentUser?.id || '')
      );
    }

    // Apply additional filters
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

  const visibleNotes = getVisibleNotes();

  const getViewTypeLabel = () => {
    switch (viewType) {
      case 'my': return 'My Notes';
      case 'shared': return 'Shared with Me';
      case 'all': return 'All Notes';
      default: return 'Notes';
    }
  };

  const getOtherUsers = () => {
  return allUsers.filter(user => 
    user.id !== currentUser?.id && 
    user.role.toLowerCase() !== 'admin'
  );
};

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Notes Management</h1>
            <p className="text-gray-600 mt-2">Create, view, and manage notes with selective visibility</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
     
    
            
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Note
            </button>
          </div>
        </div>

        {/* View Type Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => handleViewTypeChange('my')}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              viewType === 'my'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <User className="inline h-4 w-4 mr-2" />
            My Notes
          </button>
          
          <button
            onClick={() => handleViewTypeChange('shared')}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              viewType === 'shared'
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Users className="inline h-4 w-4 mr-2" />
            Shared with Me
          </button>
          
          <button
            onClick={() => handleViewTypeChange('all')}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              viewType === 'all'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <FileText className="inline h-4 w-4 mr-2" />
            All Notes
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-6 bg-white rounded-lg shadow border p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Filters</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center"
            >
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Party Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  value={partySearch}
                  onChange={(e) => setPartySearch(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Search parties..."
                />
              </div>
            </div>
            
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
                {filteredParties.map(party => (
                  <option key={party} value={party}>{party}</option>
                ))}
              </select>
            </div>
            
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
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Range
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={filters.start_date || ''}
                  onChange={(e) => handleFilterChange('start_date', e.target.value)}
                  className="w-1/2 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="date"
                  value={filters.end_date || ''}
                  onChange={(e) => handleFilterChange('end_date', e.target.value)}
                  className="w-1/2 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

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
                    Party Selection *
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
                        setFormErrors(prev => ({ ...prev, party_type: '', custom_party_name: '' }));
                      }}
                      className={`w-full border ${formErrors.party_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    >
                      <option value="">Select Party</option>
                      {allPartyOptions
                        .filter(option => option !== 'Others')
                        .map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))
                      }
                      <option value="Others">Others (Custom Name)</option>
                    </select>
                    {formErrors.party_type && (
                      <p className="text-sm text-red-600">{formErrors.party_type}</p>
                    )}
                    
                    {formData.party_type === 'Others' && (
                      <div>
                        <input
                          type="text"
                          value={formData.custom_party_name}
                          onChange={(e) => {
                            setFormData(prev => ({ ...prev, custom_party_name: e.target.value }));
                            setFormErrors(prev => ({ ...prev, custom_party_name: '' }));
                          }}
                          className={`w-full border ${formErrors.custom_party_name ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter custom party name"
                        />
                        {formErrors.custom_party_name && (
                          <p className="text-sm text-red-600">{formErrors.custom_party_name}</p>
                        )}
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
                        setFormErrors(prev => ({ ...prev, note_type: '', custom_note_type: '' }));
                      }}
                      className={`w-full border ${formErrors.note_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    >
                      <option value="">Select Type</option>
                      {noteTypeOptions.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    {formErrors.note_type && (
                      <p className="text-sm text-red-600">{formErrors.note_type}</p>
                    )}
                    
                    {formData.note_type === 'Others' && (
                      <div>
                        <input
                          type="text"
                          value={formData.custom_note_type}
                          onChange={(e) => {
                            setFormData(prev => ({ ...prev, custom_note_type: e.target.value }));
                            setFormErrors(prev => ({ ...prev, custom_note_type: '' }));
                          }}
                          className={`w-full border ${formErrors.custom_note_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          placeholder="Enter custom note type"
                        />
                        {formErrors.custom_note_type && (
                          <p className="text-sm text-red-600">{formErrors.custom_note_type}</p>
                        )}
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
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center text-sm text-gray-600">
                      <div className={`w-3 h-3 rounded-full mr-2 ${
                        formData.visible_to_users.length === 0 
                          ? 'bg-green-500' 
                          : 'bg-blue-500'
                      }`}></div>
                      <span>
                        {formData.visible_to_users.length === 0 
                          ? 'Visible to all users' 
                          : `Visible to ${formData.visible_to_users.length} selected user(s)`
                        }
                      </span>
                    </div>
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
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, description: e.target.value }));
                  setFormErrors(prev => ({ ...prev, description: '' }));
                }}
                rows={5}
                className={`w-full border ${formErrors.description ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                placeholder="Enter detailed note description..."
              />
              {formErrors.description && (
                <p className="text-sm text-red-600">{formErrors.description}</p>
              )}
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

      {/* Notes List */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <FileText className="h-6 w-6 mr-3 text-blue-600" />
                {getViewTypeLabel()}
                <span className="ml-3 bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
                  {visibleNotes.length} notes
                </span>
              </h2>
              <p className="text-gray-600 mt-2">
                {viewType === 'my' && 'Only notes created by you'}
                {viewType === 'shared' && 'Notes shared with you by other users'}
                {viewType === 'all' && isAdmin && 'All notes from all users'}
                {viewType === 'all' && !isAdmin && 'Your notes + notes shared with you'}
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
        ) : visibleNotes.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {viewType === 'my' 
                ? "You haven't created any notes yet. Click 'Add Note' to create your first note." 
                : `No ${viewType === 'shared' ? 'notes shared with you' : 'notes available'} for the selected filters.`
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
                {visibleNotes.map((note) => (
                  <tr key={note.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(note.created_at)}</div>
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
                          <div className="font-medium text-gray-900">{note.created_by_name}</div>
                          {isNoteOwner(note) && (
                            <span className="text-xs text-green-600 font-medium">You</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-2">
                        {isNoteOwner(note) ? (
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
                        ) : (
                          <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                            (note.visible_to_users || []).includes(currentUser?.id || '')
                              ? 'bg-green-100 text-green-800 border border-green-200'
                              : 'bg-red-100 text-red-800 border border-red-200'
                          }`}>
                            {(note.visible_to_users || []).includes(currentUser?.id || '')
                              ? 'Visible to you'
                              : 'Not visible to you'
                            }
                          </span>
                        )}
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
      {visibleNotes.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-wrap justify-between items-center">
            <div className="text-sm text-gray-600">
              Showing <span className="font-semibold">{visibleNotes.length}</span> of <span className="font-semibold">{notes.length}</span> notes
            </div>
            <div className="text-sm text-gray-600">
              View: <span className="font-semibold capitalize">{viewType}</span>
              {filters.party_name && (
                <span className="ml-4">
                  Party: <span className="font-semibold">{filters.party_name}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserNotes;