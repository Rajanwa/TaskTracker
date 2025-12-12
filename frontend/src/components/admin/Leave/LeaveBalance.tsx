// components/leave/LeaveBalance.tsx
import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Download,
  Users,
  Clock,
  User,
  Info
} from 'lucide-react';
import { calculateLeaveBalances, getLeaveStatistics, getAllUsers } from '../../../utils/api';
import { LeaveBalance as LeaveBalanceType, LeaveStatistics } from '../../../types/leave';

export const LeaveBalance: React.FC = () => {
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalanceType[]>([]);
  const [statistics, setStatistics] = useState<LeaveStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLeaveData();
  }, []);

  const loadLeaveData = async () => {
    try {
      setError(null);
      setLoading(true);
      
      // Load all users and calculate balances
      const [users, stats, balancesResponse] = await Promise.all([
        getAllUsers(),
        getLeaveStatistics(),
        calculateLeaveBalances()
      ]);
      
      console.log('📊 Loaded users:', users);
      
      if (balancesResponse.success && balancesResponse.data) {
        setLeaveBalances(balancesResponse.data);
      } else {
        throw new Error('Invalid response format from server');
      }
      
      setStatistics(stats);
    } catch (error: any) {
      console.error('Error loading leave data:', error);
      setError(error.message || 'Failed to load leave data');
      
      // Fallback to demo data if API fails
      const demoBalances = generateDemoLeaveBalances();
      setLeaveBalances(demoBalances);
      
      const demoStats = generateDemoStatistics(demoBalances);
      setStatistics(demoStats);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Generate demo data for fallback
  const generateDemoLeaveBalances = (): LeaveBalanceType[] => {
    const departments = ['HR', 'IT', 'Finance', 'Marketing', 'Operations', 'Compliance'];
    const positions = ['Manager', 'Executive', 'Senior Developer', 'Analyst', 'Specialist'];
    const demoData: LeaveBalanceType[] = [];
    
    for (let i = 1; i <= 20; i++) {
      const dept = departments[Math.floor(Math.random() * departments.length)];
      const baseEntitlement = dept === 'Compliance' ? 2.5 : 2.0; // Compliance staff get 2.5 days
      const carriedForward = Math.floor(Math.random() * 5); // 0-4 days carried forward
      const usedThisMonth = parseFloat((Math.random() * baseEntitlement).toFixed(1));
      const remainingThisMonth = parseFloat(Math.max(0, baseEntitlement - usedThisMonth).toFixed(1));
      const pendingRequests = Math.floor(Math.random() * 3);
      
      demoData.push({
        id: `emp${i}`,
        userId: `EMP00${i}`,
        userName: `Employee ${i}`,
        email: `employee${i}@company.com`,
        department: dept,
        position: positions[Math.floor(Math.random() * positions.length)],
        monthlyEntitlement: baseEntitlement,
        usedThisMonth: usedThisMonth,
        remainingThisMonth: remainingThisMonth,
        carriedForward: carriedForward,
        totalAvailable: parseFloat((remainingThisMonth + carriedForward).toFixed(1)),
        pendingRequests: pendingRequests,
        complianceStaff: dept === 'Compliance',
        joinDate: `2023-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        leaveHistory: [
          {
            month: 'January 2024',
            used: Math.floor(Math.random() * 3),
            earned: baseEntitlement
          },
          {
            month: 'December 2023',
            used: Math.floor(Math.random() * 3),
            earned: baseEntitlement
          }
        ]
      });
    }
    
    return demoData;
  };

  const generateDemoStatistics = (balances: LeaveBalanceType[]): LeaveStatistics => {
    const totalEmployees = balances.length;
    const totalLeaveDays = balances.reduce((sum, balance) => sum + balance.usedThisMonth, 0);
    const averageUtilization = parseFloat(((totalLeaveDays / (balances.reduce((sum, b) => sum + b.monthlyEntitlement, 0))) * 100).toFixed(1));
    const employeesOnLeave = balances.filter(b => b.usedThisMonth > 0).length;
    const leaveRequestsThisMonth = balances.reduce((sum, b) => sum + b.pendingRequests, 0);
    
    // Find most common department
    const deptCount: { [key: string]: number } = {};
    balances.forEach(balance => {
      deptCount[balance.department] = (deptCount[balance.department] || 0) + 1;
    });
    
    const mostCommonDepartment = Object.keys(deptCount).reduce((a, b) => 
      deptCount[a] > deptCount[b] ? a : b, balances[0]?.department || ''
    );

    return {
      totalEmployees,
      totalLeaveDays: parseFloat(totalLeaveDays.toFixed(1)),
      averageUtilization,
      leaveRequestsThisMonth,
      totalLeaves: balances.reduce((sum, b) => sum + b.usedThisMonth + b.pendingRequests, 0),
      approvedLeaves: balances.reduce((sum, b) => sum + b.usedThisMonth, 0),
      pendingLeaves: leaveRequestsThisMonth,
      rejectedLeaves: Math.floor(Math.random() * 5),
      monthlyUtilization: averageUtilization,
      mostCommonLeaveType: 'Sick Leave',
      employeesOnLeave,
      mostCommonDepartment
    };
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLeaveData();
  };

  const handleExport = async () => {
    try {
      // Create CSV content
      const headers = [
        'Employee ID',
        'Name',
        'Department',
        'Position',
        'Monthly Entitlement',
        'Used This Month',
        'Remaining This Month',
        'Carried Forward',
        'Total Available',
        'Pending Requests',
        'Status'
      ].join(',');

      const csvContent = leaveBalances.map(balance => 
        [
          balance.userId,
          `"${balance.userName}"`,
          `"${balance.department}"`,
          `"${balance.position}"`,
          balance.monthlyEntitlement,
          balance.usedThisMonth.toFixed(1),
          balance.remainingThisMonth.toFixed(1),
          balance.carriedForward,
          balance.totalAvailable.toFixed(1),
          balance.pendingRequests,
          getLeaveStatus(balance)
        ].join(',')
      ).join('\n');

      const fullCsv = [headers, csvContent].join('\n');
      
      // Create and download blob
      const blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `leave-balances-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting leave balances:', error);
      alert('Failed to export leave balances');
    }
  };

  const filteredBalances = leaveBalances.filter(balance => {
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = 
      balance.userName?.toString().toLowerCase().includes(searchLower) ||
      balance.department?.toString().toLowerCase().includes(searchLower) ||
      balance.userId?.toString().toLowerCase().includes(searchLower) ||
      (balance.email && balance.email.toString().toLowerCase().includes(searchLower)) ||
      (balance.position && balance.position.toString().toLowerCase().includes(searchLower));
    
    const matchesDepartment = filterDepartment === 'all' || balance.department === filterDepartment;
    
    return matchesSearch && matchesDepartment;
  });

  const departments = Array.from(new Set(leaveBalances.map(balance => balance.department)));

  const getStatusColor = (remaining: number, entitlement: number) => {
    const percentage = (remaining / entitlement) * 100;
    if (percentage >= 50) return 'text-green-600 bg-green-100 border-green-200';
    if (percentage >= 25) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const getStatusIcon = (remaining: number, entitlement: number) => {
    const percentage = (remaining / entitlement) * 100;
    if (percentage >= 50) return <CheckCircle2 className="h-4 w-4" />;
    if (percentage >= 25) return <AlertCircle className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4 text-red-600" />;
  };

  const getUtilizationPercentage = (used: number, entitlement: number) => {
    return entitlement > 0 ? Math.round((used / entitlement) * 100) : 0;
  };

  const getLeaveStatus = (balance: LeaveBalanceType) => {
    if (balance.remainingThisMonth <= 0) {
      return 'Limit Reached';
    } else if (balance.remainingThisMonth < balance.monthlyEntitlement * 0.25) {
      return 'Low Balance';
    } else if (balance.pendingRequests > 0) {
      return 'Pending Review';
    } else {
      return 'Good Standing';
    }
  };

  // Helper to format current date in dd/mm/yyyy
  const formatCurrentDate = () => {
    const date = new Date();
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (loading && !refreshing) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leave Balance</h1>
          <p className="text-gray-600 mt-1">Track employee leave entitlements and usage</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className={`flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors ${refreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600 mr-4" />
              <div>
                <p className="text-sm text-gray-500">Total Employees</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.totalEmployees}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-green-600 mr-4" />
              <div>
                <p className="text-sm text-gray-500">Leave Days This Month</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.totalLeaveDays?.toFixed(1)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600 mr-4" />
              <div>
                <p className="text-sm text-gray-500">Average Utilization</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.averageUtilization?.toFixed(1)}%</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600 mr-4" />
              <div>
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.leaveRequestsThisMonth}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
            <div>
              <p className="text-yellow-800 font-medium">Note: Using demo data</p>
              <p className="text-yellow-700 text-sm mt-1">Real data couldn't be loaded. {error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, ID, department, or position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {departments.length > 0 && (
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            )}
          </div>
          <div className="text-sm text-gray-500">
            Showing {filteredBalances.length} of {leaveBalances.length} employees
          </div>
        </div>
      </div>

      {/* Leave Balance Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Entitlement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Used
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Remaining
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Carried Over
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Available
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBalances.map((balance) => (
                <tr key={balance.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{balance.userName}</div>
                        <div className="text-sm text-gray-500">
                          <div>{balance.userId}</div>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                              {balance.department}
                            </span>
                            {balance.complianceStaff && (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded">
                                Compliance
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{balance.monthlyEntitlement} days</div>
                    <div className="text-xs text-gray-500">
                      {balance.complianceStaff ? '2.5 days (Compliance)' : '2.0 days (Standard)'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{balance.usedThisMonth.toFixed(1)} days</div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-red-600 h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${Math.min(100, getUtilizationPercentage(balance.usedThisMonth, balance.monthlyEntitlement))}%` 
                          }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {getUtilizationPercentage(balance.usedThisMonth, balance.monthlyEntitlement)}% utilized
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(balance.remainingThisMonth, balance.monthlyEntitlement)}`}>
                      {getStatusIcon(balance.remainingThisMonth, balance.monthlyEntitlement)}
                      <span className="ml-1">{balance.remainingThisMonth.toFixed(1)} days</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{balance.carriedForward} days</div>
                    <div className="text-xs text-gray-500">From previous month</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-lg font-semibold text-gray-900">
                      {balance.totalAvailable.toFixed(1)} days
                    </div>
                    <div className="text-xs text-gray-500">
                      Current + carried
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-2">
                      <span className={`inline-flex justify-center items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        getLeaveStatus(balance) === 'Good Standing' ? 'bg-green-100 text-green-800' :
                        getLeaveStatus(balance) === 'Low Balance' ? 'bg-yellow-100 text-yellow-800' :
                        getLeaveStatus(balance) === 'Pending Review' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {getLeaveStatus(balance)}
                      </span>
                      {balance.pendingRequests > 0 && (
                        <span className="inline-flex justify-center items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          {balance.pendingRequests} pending
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBalances.length === 0 && (
          <div className="px-4 py-12 text-center">
            <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">No employees found</p>
            <p className="text-gray-500">Try adjusting your search terms or filters</p>
          </div>
        )}
      </div>

      {/* Data Last Updated */}
      <div className="text-center text-sm text-gray-500">
        Data last updated: {formatCurrentDate()}
        {refreshing && <span className="ml-2 text-blue-600">Updating...</span>}
      </div>

      {/* Footer Notes */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Info className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-blue-800 font-medium mb-2">Leave Management Notes:</p>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• Compliance staff receive 2.5 leave days per month</li>
              <li>• Standard employees receive 2.0 leave days per month</li>
              <li>• Maximum 5 days can be carried forward to next month</li>
              <li>• Leave requests require 24-hour advance notice</li>
              <li>• All leave applications must be approved before taking leave</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveBalance;