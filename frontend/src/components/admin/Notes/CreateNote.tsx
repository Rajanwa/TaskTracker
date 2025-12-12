import React, { useState, useEffect } from 'react';
import { Plus, ArrowLeft, Save, X } from 'lucide-react';
import { 
  createNote, 
  updateNote, 
  getAllUsers, 
  getCombinedPartyOptions 
} from '../../../utils/api';
import { Note } from '../../../types/notes';
import { useNavigate, useParams } from 'react-router-dom';

const CreateNote: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // For editing existing note
  
  const [loading, setLoading] = useState(false);
  const [partyOptions, setPartyOptions] = useState<string[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    party_type: '',
    custom_party_name: '',
    note_type: 'Income Tax',
    custom_note_type: '',
    description: '',
    visible_to_users: [] as string[]
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const noteTypeOptions = ['Income Tax', 'GST', 'Books', 'Companies Act', 'Others'];

  useEffect(() => {
    loadPartyOptions();
    loadUsers();
    
    // If ID is present in URL, we're editing an existing note
    if (id) {
      setIsEditing(true);
      // Load the note data here (you'll need to add a getNoteById function to your API)
      // For now, we'll keep it as a new note form
    }
  }, [id]);

  // Load combined party options including work panel clients
  const loadPartyOptions = async () => {
    try {
      const parties = await getCombinedPartyOptions();
      const allOptions = [...parties];
      if (!allOptions.includes('Others')) {
        allOptions.push('Others');
      }
      setPartyOptions(allOptions);
    } catch (error) {
      console.error('Error loading party options:', error);
      // Fallback to default options
      setPartyOptions(['Rajan', 'Abhi', 'Chandu', 'Ranjeet', 'Others']);
    }
  };

  const loadUsers = async () => {
    try {
      const usersData = await getAllUsers();
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.party_type.trim()) {
      newErrors.party_type = 'Please select a party';
    } else if (formData.party_type === 'Others' && !formData.custom_party_name.trim()) {
      newErrors.custom_party_name = 'Please enter a custom party name';
    }

    if (!formData.note_type.trim()) {
      newErrors.note_type = 'Please select a note type';
    } else if (formData.note_type === 'Others' && !formData.custom_note_type.trim()) {
      newErrors.custom_note_type = 'Please enter a custom note type';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Please enter a description';
    } else if (formData.description.trim().length < 5) {
      newErrors.description = 'Description must be at least 5 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      if (isEditing && id) {
        await updateNote(id, formData);
        alert('Note updated successfully!');
      } else {
        await createNote(formData);
        alert('Note created successfully!');
      }
      
      // Navigate back to All Notes
      navigate('/admin/notes');
    } catch (error: any) {
      console.error('Error saving note:', error);
      alert(`Error saving note: ${error.message || 'Please try again'}`);
    } finally {
      setLoading(false);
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
    setErrors({});
  };

  const handleBack = () => {
    if (window.confirm('Are you sure? Any unsaved changes will be lost.')) {
      navigate('/admin/notes');
    }
  };

  const getOtherUsers = () => {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    return users.filter(user => user.id !== currentUser.id);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5 mr-1" />
              Back
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditing ? 'Edit Note' : 'Create New Note'}
              </h1>
              <p className="text-gray-600 mt-2">
                {isEditing 
                  ? 'Update the note details and visibility settings' 
                  : 'Add a new note to the system'
                }
              </p>
            </div>
          </div>
          
          {isEditing && (
            <div className="flex items-center px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
              Editing Mode
            </div>
          )}
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <form onSubmit={handleFormSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Party Selection */}
            <div className="space-y-6">
              {/* Party Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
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
                      setErrors(prev => ({ ...prev, party_type: '' }));
                    }}
                    className={`w-full border ${errors.party_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option value="">Select Party</option>
                    {partyOptions
                      .filter(option => option !== 'Others')
                      .map(option => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))
                    }
                    <option value="Others">Others (Custom Name)</option>
                  </select>
                  {errors.party_type && (
                    <p className="text-sm text-red-600">{errors.party_type}</p>
                  )}
                  
                  {formData.party_type === 'Others' && (
                    <div>
                      <input
                        type="text"
                        value={formData.custom_party_name}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, custom_party_name: e.target.value }));
                          setErrors(prev => ({ ...prev, custom_party_name: '' }));
                        }}
                        className={`w-full border ${errors.custom_party_name ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        placeholder="Enter custom party name"
                      />
                      {errors.custom_party_name && (
                        <p className="text-sm text-red-600">{errors.custom_party_name}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Note Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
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
                      setErrors(prev => ({ ...prev, note_type: '' }));
                    }}
                    className={`w-full border ${errors.note_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option value="">Select Type</option>
                    {noteTypeOptions.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  {errors.note_type && (
                    <p className="text-sm text-red-600">{errors.note_type}</p>
                  )}
                  
                  {formData.note_type === 'Others' && (
                    <div>
                      <input
                        type="text"
                        value={formData.custom_note_type}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, custom_note_type: e.target.value }));
                          setErrors(prev => ({ ...prev, custom_note_type: '' }));
                        }}
                        className={`w-full border ${errors.custom_note_type ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        placeholder="Enter custom note type"
                      />
                      {errors.custom_note_type && (
                        <p className="text-sm text-red-600">{errors.custom_note_type}</p>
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
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, description: e.target.value }));
                setErrors(prev => ({ ...prev, description: '' }));
              }}
              rows={6}
              className={`w-full border ${errors.description ? 'border-red-300' : 'border-gray-300'} rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              placeholder="Enter detailed note description..."
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
            <div className="flex justify-between items-center mt-1">
              <div className="text-sm text-gray-500">
                {formData.description.length} characters
              </div>
              <div className={`text-xs px-2 py-1 rounded-full ${
                formData.description.length < 5 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
              }`}>
                {formData.description.length < 5 ? 'Too short' : 'Good length'}
              </div>
            </div>
          </div>
          
          {/* Form Actions */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center px-4 py-2.5 text-gray-700 hover:text-gray-900"
            >
              <X className="h-4 w-4 mr-2" />
              Reset Form
            </button>
            
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={handleBack}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {isEditing ? (
                      <Save className="h-4 w-4 mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    {isEditing ? 'Update Note' : 'Create Note'}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNote;