// src/components/admin/MIS/MyMISForm.tsx - COMPLETE CORRECTED VERSION
import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../../utils/auth';
import { getMISEntriesByUser, saveMISEntry } from '../../../utils/api';
import { getAllClientEntities, ClientEntity } from '../../../utils/workPanelClientsApi';

interface FormEntry {
  id: number;
  clientName: string;
  services: string;
  description: string;
  workDuration: string;
}

interface MISEntry {
  id: string;
  userId: string;
  userName: string;
  date: string;
  services: string;
  description: string;
  achievements: string;
  challenges: string;
  hoursWorked: number;
  clientNames: string[];
  serviceTypes: string[];
  workDescriptions: string[];
  durations: string[];
  createdAt: string;
}

const AdminMISForm: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [entries, setEntries] = useState<FormEntry[]>([
    { id: 1, clientName: '', services: '', description: '', workDuration: '' },
    { id: 2, clientName: '', services: '', description: '', workDuration: '' },
    { id: 3, clientName: '', services: '', description: '', workDuration: '' },
    { id: 4, clientName: '', services: '', description: '', workDuration: '' }
  ]);
  const [misEntries, setMisEntries] = useState<MISEntry[]>([]);
  const [showViewMIS, setShowViewMIS] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Combine work panel clients with static options
  const [clientOptions, setClientOptions] = useState<string[]>([
    'Other'
  ]);
  
  const [serviceOptions, setServiceOptions] = useState<string[]>([
    'Consulting', 'Development', 'Support', 'Training', 'Analysis', 'Other'
  ]);

  // State for work panel clients
  const [workPanelClients, setWorkPanelClients] = useState<ClientEntity[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);

  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
        
        if (user) {
          const userEntries = await getMISEntriesByUser(user.id);
          console.log('Fetched MIS entries:', userEntries);
          setMisEntries(userEntries || []);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
        setError('Failed to load user data');
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
    
    // Load work panel clients
    loadWorkPanelClients();
  }, []);

  // Function to load work panel clients
  const loadWorkPanelClients = async () => {
    try {
      setLoadingClients(true);
      console.log('🔄 Loading work panel clients for admin...');
      
      const clients = await getAllClientEntities();
      
      if (clients && clients.length > 0) {
        // Extract unique client names
        const uniqueClientNames = [...new Set(clients.map(client => client.name.trim()))]
          .filter(name => name && name.length > 0)
          .sort();
        
        console.log(`✅ Loaded ${uniqueClientNames.length} unique clients from work panel`);
        
        // Merge with existing options (avoid duplicates)
        const mergedClients = [...new Set([
          ...clientOptions,
          ...uniqueClientNames
        ])].sort();
        
        setClientOptions(mergedClients);
        setWorkPanelClients(clients);
      } else {
        console.log('⚠️ No work panel clients found');
      }
    } catch (error) {
      console.error('❌ Error loading work panel clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };

  // Function to get client details
  const getClientDetails = (clientName: string): ClientEntity | undefined => {
    return workPanelClients.find(client => 
      client.name.toLowerCase() === clientName.toLowerCase()
    );
  };

  // Function to get client type for display
  const getClientType = (clientName: string): string => {
    const client = getClientDetails(clientName);
    if (client) {
      return client.form_type || client.type || 'Work Panel';
    }
    return 'Manual Entry';
  };

  const timeToHours = (timeString: string): number => {
    if (!timeString) return 0;
    const parts = timeString.split(':');
    const hours = parseInt(parts[0] || '0', 10);
    const minutes = parseInt(parts[1] || '0', 10);
    return hours + (minutes / 60);
  };

  const hoursToTime = (hours: number): string => {
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:00`;
  };

  const handleInputChange = (index: number, field: keyof FormEntry, value: string): void => {
    setEntries(prev => prev.map(entry => 
      entry.id === index ? { ...entry, [field]: value } : entry
    ));
  };

  const handleCustomInput = (index: number, field: keyof FormEntry, value: string, type: 'client' | 'service'): void => {
    if (type === 'client' && value && !clientOptions.includes(value)) {
      setClientOptions(prev => [...prev, value]);
    } else if (type === 'service' && value && !serviceOptions.includes(value)) {
      setServiceOptions(prev => [...prev, value]);
    }
    
    handleInputChange(index, field, value);
  };

  const handleSubmit = async (): Promise<void> => {
    setError('');
    
    const filledEntries = entries.filter(entry => 
      entry.clientName && 
      entry.services &&
      entry.description.trim() && 
      entry.workDuration.trim()
    );
    
    if (filledEntries.length === 0) {
      setError('Please fill at least one complete entry before submitting.');
      return;
    }

    if (!currentUser) {
      setError('Please log in to submit MIS entries.');
      return;
    }

    setLoading(true);
    try {
      const totalHours = filledEntries.reduce((sum, entry) => {
        return sum + timeToHours(entry.workDuration);
      }, 0);

      // Create properly formatted MIS data
      const misData = {
        userId: currentUser.id,
        userName: currentUser.name || currentUser.email || 'Unknown User',
        date: currentDate,
        services: filledEntries.map(entry => `${entry.clientName} - ${entry.services}`).join(', '),
        description: filledEntries.map(entry => 
          `Client: ${entry.clientName}, Service: ${entry.services}, Work: ${entry.description}`
        ).join(' | '),
        achievements: `Completed ${filledEntries.length} task(s)`,
        challenges: filledEntries.length > 1 ? 'Managed multiple clients simultaneously' : '',
        hoursWorked: parseFloat(totalHours.toFixed(2)),
        clientNames: filledEntries.map(entry => entry.clientName),
        serviceTypes: filledEntries.map(entry => entry.services),
        workDescriptions: filledEntries.map(entry => entry.description),
        durations: filledEntries.map(entry => entry.workDuration + ':00') // Ensure HH:MM:SS format
      };

      console.log('Submitting MIS data:', misData);

      // Save to backend
      await saveMISEntry(misData);
      
      // Refresh entries
      const updatedEntries = await getMISEntriesByUser(currentUser.id);
      setMisEntries(updatedEntries || []);
      
      // Reset form
      setEntries([
        { id: 1, clientName: '', services: '', description: '', workDuration: '' },
        { id: 2, clientName: '', services: '', description: '', workDuration: '' },
        { id: 3, clientName: '', services: '', description: '', workDuration: '' },
        { id: 4, clientName: '', services: '', description: '', workDuration: '' }
      ]);
      
      alert('MIS entry submitted successfully!');
    } catch (error: any) {
      console.error('Error submitting MIS entry:', error);
      setError(`Error: ${error.message || 'Failed to submit MIS entry'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = (): void => {
    setEntries([
      { id: 1, clientName: '', services: '', description: '', workDuration: '' },
      { id: 2, clientName: '', services: '', description: '', workDuration: '' },
      { id: 3, clientName: '', services: '', description: '', workDuration: '' },
      { id: 4, clientName: '', services: '', description: '', workDuration: '' }
    ]);
    setError('');
  };

  const handleViewMIS = (): void => {
    setShowViewMIS(!showViewMIS);
  };

  if (showViewMIS) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Previous MIS Entries</h2>
              <button
                onClick={handleViewMIS}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Back to Form
              </button>
            </div>
            
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              {misEntries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No previous entries found.</p>
              ) : (
                misEntries.slice(-10).reverse().map((entry, index) => (
                  <div key={entry.id || index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-gray-800">
                        Date: {new Date(entry.date).toLocaleDateString()}
                      </h3>
                      <span className="text-sm text-gray-600">
                        Total Hours: {entry.hoursWorked}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="mb-2"><strong>Services:</strong> {entry.services}</p>
                        <p className="mb-2"><strong>Description:</strong> {entry.description}</p>
                      </div>
                      <div>
                        <p className="mb-2"><strong>Achievements:</strong> {entry.achievements}</p>
                        {entry.challenges && <p className="mb-2"><strong>Challenges:</strong> {entry.challenges}</p>}
                      </div>
                    </div>
                    {entry.clientNames && entry.clientNames.length > 0 && (
                      <div className="mt-3 p-2 bg-white rounded border">
                        <h4 className="font-semibold mb-2">Detailed Breakdown:</h4>
                        {entry.clientNames.map((client, idx) => (
                          <div key={idx} className="text-sm border-b last:border-b-0 py-1">
                            <strong>{client}</strong> - {entry.serviceTypes?.[idx]}: {entry.workDescriptions?.[idx]} ({entry.durations?.[idx]})
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      Submitted by: {entry.userName}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Date moved to top left corner */}
        <div className="mb-6 flex justify-between items-center">
          <div className="bg-white rounded-lg shadow-md px-6 py-3 inline-block">
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold text-red-600">Date:</span>
              <input
                type="date"
                value={currentDate}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-medium"
                readOnly
              />
            </div>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => setEntries(prev => [...prev, { 
                id: Math.max(...prev.map(e => e.id)) + 1, 
                clientName: '', 
                services: '', 
                description: '', 
                workDuration: '' 
              }])}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add More Rows
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">#</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Client Name</th>
                  {/* <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Client Type</th> */}
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Services</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Work Duration</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => {
                  const clientDetails = getClientDetails(entry.clientName);
                  const clientType = getClientType(entry.clientName);
                  
                  return (
                    <tr key={entry.id} className="border-b">
                      <td className="px-4 py-3 text-red-600 font-semibold">{index + 1}</td>
                      
                      {/* Client Name Column with Work Panel Integration */}
                      <td className="px-4 py-3">
                        <div className="space-y-2">
                          <select
                            value={entry.clientName}
                            onChange={(e) => {
                              if (e.target.value === 'ADD_CUSTOM') {
                                const customValue = prompt('Enter new client name:');
                                if (customValue && customValue.trim()) {
                                  handleCustomInput(entry.id, 'clientName', customValue.trim(), 'client');
                                }
                              } else {
                                handleInputChange(entry.id, 'clientName', e.target.value);
                              }
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Client</option>
                            
                            {/* Work Panel Clients Group */}
                         
                                {workPanelClients
                                  .filter(client => client.name && client.name.trim())
                                  .map((client, idx) => (
                                    <option 
                                      key={`wp-${client.id}-${idx}`} 
                                      value={client.name}
                                      className="text-600"
                                    >
                                      {client.name}
                                    </option>
                                  ))
                                }
                            
                            
                            {/* Manual Clients Group */}
                              {clientOptions
                                .filter(client => 
                                  client && 
                                  client.trim() && 
                                  !workPanelClients.some(wp => 
                                    wp.name && wp.name.toLowerCase() === client.toLowerCase()
                                  )
                                )
                                .map((option, idx) => (
                                  <option 
                                    key={`manual-${option}-${idx}`} 
                                    value={option}
                                  >
                                    {option}
                                  </option>
                                ))
                              }
                            
                            {/* <option value="ADD_CUSTOM" className="font-semibold text-blue-600 bg-blue-50">
                              ➕ Add New Client
                            </option> */}
                          </select>
                          
                          {/* Display client info if selected from work panel
                          {clientDetails && (
                            <div className="text-xs space-y-1">
                              <div className="flex flex-wrap gap-1">
                                <span className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded">
                                  {clientDetails.form_type || clientDetails.type || 'Work Panel'}
                                </span>
                                {clientDetails.pan_number && (
                                  <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                    PAN: {clientDetails.pan_number}
                                  </span>
                                )}
                              </div>
                              <div className="text-gray-500 italic">
                                Auto-filled from Work Panel database
                              </div>
                            </div>
                          )} */}
                        </div>
                      </td>

                      
                      {/* Services Column */}
                      <td className="px-4 py-3">
                        <select
                          value={entry.services}
                          onChange={(e) => {
                            if (e.target.value === 'ADD_CUSTOM') {
                              const customValue = prompt('Enter new service:');
                              if (customValue && customValue.trim()) {
                                handleCustomInput(entry.id, 'services', customValue.trim(), 'service');
                              }
                            } else {
                              handleInputChange(entry.id, 'services', e.target.value);
                            }
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Service</option>
                          {serviceOptions.map(option => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                          <option value="ADD_CUSTOM" className="font-semibold text-blue-600">
                            ➕ Add New Service
                          </option>
                        </select>
                      </td>
                      
                      {/* Description Column */}
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={entry.description}
                          onChange={(e) => handleInputChange(entry.id, 'description', e.target.value)}
                          placeholder="Enter work description..."
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      
                      {/* Work Duration Column */}
                      <td className="px-4 py-3">
                        <input
                          type="time"
                          step="1"
                          value={entry.workDuration}
                          onChange={(e) => handleInputChange(entry.id, 'workDuration', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      
                      {/* Actions Column */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setEntries(prev => prev.filter(e => e.id !== entry.id))}
                          className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                          disabled={entries.length <= 1}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 font-semibold"
            >
              {loading ? 'Submitting...' : 'Submit MIS'}
            </button>
            
            <button
              onClick={handleReset}
              className="px-8 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
            >
              Reset Form
            </button>
            
            <button
              onClick={handleViewMIS}
              className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
            >
              View My MIS
            </button>
          </div>
        </div>

        {/* Summary Panel */}

        
        {/* Loading indicator for work panel clients */}
        {loadingClients && (
          <div className="fixed bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg border flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
            <span className="text-sm text-gray-600">Loading work panel clients...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMISForm;