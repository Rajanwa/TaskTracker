// components/mis/FormHistory.tsx
import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../../utils/auth';
import { getMISEntriesByUser } from '../../../utils/api';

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

const FormHistory: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [misEntries, setMisEntries] = useState<MISEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterClient, setFilterClient] = useState<string>('');
  const [filterService, setFilterService] = useState<string>('');

  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = getCurrentUser();
        setCurrentUser(user);
        
        if (user) {
          const userEntries = await getMISEntriesByUser(user.id);
          console.log('Fetched MIS entries for history:', userEntries);
          // Sort entries by date (newest first) when setting state
          const sortedEntries = (userEntries || []).sort((a, b) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );
          setMisEntries(sortedEntries);
        }
      } catch (error) {
        console.error('Error loading MIS history:', error);
        setError('Failed to load MIS history');
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, []);

  // Get unique clients and services for filters
  const uniqueClients = Array.from(new Set(misEntries.flatMap(entry => entry.clientNames || [])));
  const uniqueServices = Array.from(new Set(misEntries.flatMap(entry => entry.serviceTypes || [])));

  // Filter entries based on filter criteria and sort by date (newest first)
  const filteredEntries = misEntries
    .filter(entry => {
      const matchesDate = !filterDate || entry.date === filterDate;
      const matchesClient = !filterClient || (entry.clientNames && entry.clientNames.includes(filterClient));
      const matchesService = !filterService || (entry.serviceTypes && entry.serviceTypes.includes(filterService));
      
      return matchesDate && matchesClient && matchesService;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const clearFilters = (): void => {
    setFilterDate('');
    setFilterClient('');
    setFilterService('');
  };

  // CORRECTED: Calculate total hours from actual hoursWorked values
  const calculateTotalHours = (entries: MISEntry[]): number => {
    if (!entries || !Array.isArray(entries) || entries.length === 0) return 0;
    
    const total = entries.reduce((sum, entry) => {
      // Use the actual hoursWorked value from the entry
      const hours = entry.hoursWorked;
      console.log(`Entry ${entry.id} hours:`, hours);
      return sum + (typeof hours === 'number' ? hours : 0);
    }, 0);
    
    console.log('Total hours calculated:', total);
    return parseFloat(total.toFixed(2));
  };

  // CORRECTED: Calculate average hours per entry
  const calculateAverageHours = (entries: MISEntry[]): number => {
    if (!entries || entries.length === 0) return 0;
    const total = calculateTotalHours(entries);
    const average = total / entries.length;
    console.log('Average hours calculated:', average);
    return parseFloat(average.toFixed(2));
  };

  // CORRECTED: Get entries count for a specific period
  const getEntriesCount = (entries: MISEntry[]): number => {
    return entries?.length || 0;
  };

  // CORRECTED: Calculate total hours for a single entry from durations as fallback
  const calculateEntryTotalHours = (entry: MISEntry): number => {
    // First try to use the stored hoursWorked
    if (typeof entry.hoursWorked === 'number' && entry.hoursWorked > 0) {
      return entry.hoursWorked;
    }
    
    // Fallback: calculate from durations if hoursWorked is not available
    if (!entry.durations || !Array.isArray(entry.durations)) {
      return 0;
    }
    
    const totalMinutes = entry.durations.reduce((total, duration) => {
      if (!duration) return total;
      
      // Handle HH:MM:SS or HH:MM format
      const parts = duration.split(':');
      if (parts.length < 2) return total;
      
      const hours = parseInt(parts[0] || '0', 10);
      const minutes = parseInt(parts[1] || '0', 10);
      
      return total + (hours * 60) + minutes;
    }, 0);
    
    const totalHours = totalMinutes / 60;
    return parseFloat(totalHours.toFixed(2));
  };

  // Calculate statistics for display
  const totalHoursAll = calculateTotalHours(misEntries);
  const averageHoursAll = calculateAverageHours(misEntries);
  const totalHoursFiltered = calculateTotalHours(filteredEntries);
  const averageHoursFiltered = calculateAverageHours(filteredEntries);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 text-center">
            <p className="text-gray-600">Loading your MIS history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Form History</h1>
          <p className="text-gray-600">View and manage your previous MIS submissions</p>
        </div>


        {/* Filters */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
 
            
            <div className="flex-1">
              <label className="block text-sm font-semibold text-purple-600 mb-2">Filter by Client</label>
              <select
                value={filterClient}
                onChange={(e) => setFilterClient(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Clients</option>
                {uniqueClients.map(client => (
                  <option key={client} value={client}>{client}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-semibold text-purple-600 mb-2">Filter by Service</label>
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Services</option>
                {uniqueServices.map(service => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>

          {/* Filter Stats */}
          {filteredEntries.length !== misEntries.length && (
            <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
              <p className="text-sm text-blue-700">
                Showing {filteredEntries.length} of {misEntries.length} entries
                {totalHoursFiltered > 0 && (
                  <span> • Total hours: {totalHoursFiltered} • Average: {averageHoursFiltered} hours/entry</span>
                )}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* MIS Entries List - NEWEST AT TOP */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">My MIS Submissions</h2>
          
          {filteredEntries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg mb-4">
                {misEntries.length === 0 ? 'No MIS entries found.' : 'No entries match your filters.'}
              </p>
              {misEntries.length === 0 && (
                <p className="text-gray-400">Start by submitting your first MIS form!</p>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* REMOVED .reverse() - Now showing newest at top by default */}
              {filteredEntries.map((entry, index) => {
                // Use the actual hoursWorked value for display
                const entryTotalHours = calculateEntryTotalHours(entry);
                
                return (
                  <div key={entry.id || index} className="border border-gray-200 rounded-lg p-6 bg-gray-50 hover:bg-white transition-colors">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2 md:mb-0">
                     {new Date(entry.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </h3>
                      <div className="flex items-center space-x-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          Total Hours: {entryTotalHours.toFixed(2)}
                        </span>
                        <span className="text-sm text-gray-500">
                          Submitted: {new Date(entry.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Services & Description</h4>
                        <p className="text-gray-600 mb-3"><strong>Services:</strong> {entry.services}</p>
                        <p className="text-gray-600"><strong>Description:</strong> {entry.description}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Achievements & Challenges</h4>
                        <p className="text-gray-600 mb-3"><strong>Achievements:</strong> {entry.achievements}</p>
                        {entry.challenges && (
                          <p className="text-gray-600"><strong>Challenges:</strong> {entry.challenges}</p>
                        )}
                      </div>
                    </div>
                    
                    {entry.clientNames && entry.clientNames.length > 0 && (
                      <div className="mt-4 p-4 bg-white rounded border">
                        <div className="space-y-2">
                         
                          
                          {/* Total hours summary for this MIS */}
                          <div className="flex justify-between items-center border-gray-200">
                            <div className="font-semibold text-gray-800">Total for this MIS:</div>
                            <div className="font-bold text-blue-600">
                              {entryTotalHours.toFixed(2)} hours
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FormHistory;