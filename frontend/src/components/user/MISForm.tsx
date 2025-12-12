// src/components/user/MISForm.tsx
import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../utils/auth';
import { getMISEntriesByUser, saveMISEntry } from '../../utils/api';
import { getAllClientEntities } from '../../utils/workPanelClientsApi';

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

interface ClientEntity {
  id: number;
  name: string;
  type: string;
  form_type: string;
  pan_number?: string;
  created_at: string;
}

const MISForm: React.FC = () => {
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

  // UPDATED: Combine work panel clients with static options
  const [clientOptions, setClientOptions] = useState<string[]>([
    'Other'
  ]);
  
  const [serviceOptions, setServiceOptions] = useState<string[]>([
    'Consulting', 'Development', 'Support', 'Training', 'Analysis', 'Other'
  ]);

  // ADD: State for work panel clients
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
    
    // ADD: Load work panel clients
    loadWorkPanelClients();
  }, []);

  // ADD: Function to load work panel clients
  const loadWorkPanelClients = async () => {
    try {
      setLoadingClients(true);
      console.log('🔄 Loading work panel clients...');
      
      const clients = await getAllClientEntities();
      
      if (clients && clients.length > 0) {
        // Extract unique client names
        const uniqueClientNames = [...new Set(clients.map(client => client.name.trim()))]
          .filter(name => name && name.length > 0)
          .sort();
        
        console.log(`✅ Loaded ${uniqueClientNames.length} unique clients from work panel`);
        console.log('📋 Sample clients:', uniqueClientNames.slice(0, 5));
        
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
      // Continue with existing client options
    } finally {
      setLoadingClients(false);
    }
  };

  // ADD: Function to search for client details
  const getClientDetails = (clientName: string): ClientEntity | undefined => {
    return workPanelClients.find(client => 
      client.name.toLowerCase() === clientName.toLowerCase()
    );
  };

  // ADD: Function to get client type for display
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

  // UPDATED: Enhanced handleSubmit to include client details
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

      // Create arrays for detailed tracking
      const clientNames = filledEntries.map(entry => entry.clientName);
      const serviceTypes = filledEntries.map(entry => entry.services);
      const workDescriptions = filledEntries.map(entry => entry.description);
      const durations = filledEntries.map(entry => entry.workDuration + ':00');
      
      // Get additional client details from work panel
      const clientDetails = filledEntries.map(entry => {
        const details = getClientDetails(entry.clientName);
        return {
          clientName: entry.clientName,
          clientType: getClientType(entry.clientName),
          panNumber: details?.pan_number || 'N/A',
          source: details ? 'Work Panel' : 'Manual Entry'
        };
      });

      // Create properly formatted MIS data with enhanced client information
      const misData = {
        userId: currentUser.id,
        userName: currentUser.name || currentUser.email || 'Unknown User',
        date: currentDate,
        services: filledEntries.map(entry => `${entry.clientName} - ${entry.services}`).join(', '),
        description: filledEntries.map(entry => 
          `Client: ${entry.clientName} (${getClientType(entry.clientName)}), Service: ${entry.services}, Work: ${entry.description}`
        ).join(' | '),
        achievements: `Completed ${filledEntries.length} task(s) for ${filledEntries.length} client(s)`,
        challenges: filledEntries.length > 1 ? 'Managed multiple clients simultaneously' : '',
        hoursWorked: parseFloat(totalHours.toFixed(2)),
        clientNames: clientNames,
        serviceTypes: serviceTypes,
        workDescriptions: workDescriptions,
        durations: durations,
        // Add client details for reporting
        metadata: JSON.stringify({
          clientDetails: clientDetails,
          submissionTime: new Date().toISOString(),
          source: 'MIS Form'
        })
      };

      console.log('Submitting MIS data with client details:', {
        ...misData,
        clientDetails: clientDetails
      });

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

  // Function to format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Function to calculate total hours from durations array
  const calculateTotalHoursFromEntry = (entry: MISEntry) => {
    if (entry.hoursWorked) return entry.hoursWorked;
    
    // Calculate from durations if hoursWorked is not available
    if (entry.durations && entry.durations.length > 0) {
      const totalMinutes = entry.durations.reduce((total, duration) => {
        const [hours, minutes] = duration.split(':').map(Number);
        return total + (hours * 60) + (minutes || 0);
      }, 0);
      return parseFloat((totalMinutes / 60).toFixed(2));
    }
    
    return 0;
  };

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

        {/* MIS Entry Form */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">#</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Client Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Services</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Work Duration</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-red-600 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => {
                  const clientType = getClientType(entry.clientName);
                  const clientDetails = getClientDetails(entry.clientName);
                  
                  return (
                    <tr key={entry.id} className="border-b">
                      <td className="px-4 py-3 text-red-600 font-semibold">{index + 1}</td>
                      
                      {/* UPDATED: Client Name Column with enhanced display */}
                      <td className="px-4 py-3">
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
                          
                          {/* Group clients by source */}
                          {clientOptions
                            .filter(client => workPanelClients.some(wp => wp.name === client))
                            .map(option => (
                              <option key={`wp-${option}`} value={option}>
                                {option}
                              </option>
                            ))
                          }
                          
                          {clientOptions
                            .filter(client => !workPanelClients.some(wp => wp.name === client))
                            .map(option => (
                              <option key={`manual-${option}`} value={option}>
                                {option}
                              </option>
                            ))
                          }
                        </select>
                                          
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
              {showViewMIS ? 'Hide My MIS' : 'View My MIS'}
            </button>
          </div>
        </div>

        {/* MIS Entries Table - Only shown when showViewMIS is true */}
        {showViewMIS && misEntries.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-red-600">My MIS Entries ({misEntries.length})</h3>
              <p className="text-sm text-gray-600">Total entries: {misEntries.length} | Click on View Details to see full entry</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Clients</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Services</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Total Hours</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Submitted On</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {misEntries.map((entry, index) => (
                    <tr key={entry.id} className={`border-b ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                      <td className="px-4 py-3">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-4 py-3">
                        {entry.clientNames && entry.clientNames.length > 0 ? (
                          <div className="max-w-xs">
                            {entry.clientNames.slice(0, 3).map((client, idx) => (
                              <div key={idx} className="text-sm">
                                {client}
                              </div>
                            ))}
                            {entry.clientNames.length > 3 && (
                              <div className="text-xs text-gray-500">
                                +{entry.clientNames.length - 3} more
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">No clients</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {entry.serviceTypes && entry.serviceTypes.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {entry.serviceTypes.slice(0, 3).map((service, idx) => (
                              <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                {service}
                              </span>
                            ))}
                            {entry.serviceTypes.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                                +{entry.serviceTypes.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">No services</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                          {calculateTotalHoursFromEntry(entry)} hrs
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {formatDate(entry.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => {
                            // Show detailed view modal or expand row
                            alert(`MIS Entry Details:\n\nDate: ${formatDate(entry.date)}\nClients: ${entry.clientNames?.join(', ') || 'None'}\nServices: ${entry.serviceTypes?.join(', ') || 'None'}\nDescription: ${entry.description}\nHours: ${calculateTotalHoursFromEntry(entry)}\nAchievements: ${entry.achievements || 'None'}\nChallenges: ${entry.challenges || 'None'}`);
                          }}
                          className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {misEntries.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-gray-500">No MIS entries found. Submit your first entry above!</p>
              </div>
            )}
          </div>
        )}

        {showViewMIS && misEntries.length === 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No MIS Entries Found</h3>
            <p className="text-gray-500 mb-4">You haven't submitted any MIS entries yet.</p>
            <p className="text-sm text-gray-400">Fill out the form above and click "Submit MIS" to create your first entry.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MISForm;