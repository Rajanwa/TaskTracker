// src/components/admin/NoteCategories.tsx
import React, { useState, useEffect } from 'react';
import { FileText, PieChart, BarChart3, Users } from 'lucide-react';
import { getAllNotesAdmin, getAvailableParties, getAllUsers } from '../../../utils/api';

const NoteCategories: React.FC = () => {
  const [notes, setNotes] = useState<any[]>([]);
  const [parties, setParties] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalNotes: 0,
    byParty: {} as Record<string, number>,
    byType: {} as Record<string, number>,
    byUser: {} as Record<string, number>
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [notesData, partiesData, usersData] = await Promise.all([
        getAllNotesAdmin({}),
        getAvailableParties(),
        getAllUsers()
      ]);
      
      setNotes(notesData.data || []);
      setParties(partiesData.data || []);
      setUsers(usersData || []);
      calculateStats(notesData.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (notesData: any[]) => {
    const byParty: Record<string, number> = {};
    const byType: Record<string, number> = {};
    const byUser: Record<string, number> = {};

    notesData.forEach(note => {
      // Count by party
      byParty[note.party_name] = (byParty[note.party_name] || 0) + 1;
      
      // Count by type
      byType[note.note_type] = (byType[note.note_type] || 0) + 1;
      
      // Count by user
      byUser[note.created_by_name] = (byUser[note.created_by_name] || 0) + 1;
    });

    setStats({
      totalNotes: notesData.length,
      byParty,
      byType,
      byUser
    });
  };

  const getTopItems = (items: Record<string, number>, limit: number = 5) => {
    return Object.entries(items)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Note Categories & Analytics</h1>
          <p className="text-gray-600">Overview of notes distribution and categories</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Notes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalNotes}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Parties</p>
              <p className="text-2xl font-bold text-gray-900">{Object.keys(stats.byParty).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <PieChart className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-gray-900">{Object.keys(stats.byType).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{Object.keys(stats.byUser).length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notes by Party */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Users className="h-5 w-5 mr-2 text-blue-600" />
            Notes by Party
          </h3>
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {getTopItems(stats.byParty).map(([party, count]) => (
                <div key={party} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">{party}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ 
                          width: `${(count / stats.totalNotes) * 100}%` 
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes by Type */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <PieChart className="h-5 w-5 mr-2 text-green-600" />
            Notes by Type
          </h3>
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-500 mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {getTopItems(stats.byType).map(([type, count]) => (
                <div key={type} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">{type}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ 
                          width: `${(count / stats.totalNotes) * 100}%` 
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes by User */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
            Notes by User
          </h3>
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {getTopItems(stats.byUser).map(([user, count]) => (
                <div key={user} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">{user}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ 
                          width: `${(count / stats.totalNotes) * 100}%` 
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-orange-600" />
            Recent Notes
          </h3>
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500 mx-auto"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {notes.slice(0, 5).map((note) => (
                <div key={note.id} className="border-l-4 border-orange-500 pl-4 py-1">
                  <p className="text-sm font-medium text-gray-900">{note.party_name}</p>
                  <p className="text-sm text-gray-600 line-clamp-1">{note.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(note.created_at).toLocaleDateString()} • {note.note_type}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoteCategories;