// front/src/components/admin/Expense/ExpenseManagement.tsx - UPDATED VERSION
import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Download, CheckCircle, XCircle, DollarSign, 
  Plus, User, Calendar, Eye, MoreVertical, CreditCard, 
  TrendingUp, Users, FileText, Wallet, ArrowUpRight, ArrowDownRight,
  ChevronRight, Receipt, Clock, AlertCircle, Check, X
} from 'lucide-react';
import { getAllUsers } from '../../../utils/api';
import { getCurrentUser } from '../../../utils/auth';
import { useNavigate } from 'react-router-dom';

// Custom API call function
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  try {
    const token = localStorage.getItem('token');
    const company = JSON.parse(localStorage.getItem('selectedCompany') || '{}');
    const companyToken = localStorage.getItem('companyToken');

    if (!company) {
      throw new Error('No company selected');
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-Company-Database': company.databaseName,
      ...(companyToken && { 'X-Company-Token': companyToken }),
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`http://tasktracker.claud/api${endpoint}`, {
      headers,
      ...options,
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { error: `${response.status} ${response.statusText}` };
      }
      
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`❌ API call error for ${endpoint}:`, error);
    throw error;
  }
};

// API functions
const getExpenseSummaries = async (filters?: any): Promise<any> => {
  try {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });
    }
    
    const url = `/expenses${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return await apiCall(url);
  } catch (error) {
    console.error('Error fetching expense summaries:', error);
    throw error;
  }
};

const getExpenseSummary = async (): Promise<any> => {
  try {
    return await apiCall('/expenses/summary');
  } catch (error) {
    console.error('Error fetching expense summary:', error);
    return { success: true, summary: {} };
  }
};

const allocateFundsToUser = async (data: any): Promise<any> => {
  return apiCall('/expenses/allocate', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

const payUserExpenses = async (data: any): Promise<any> => {
  return apiCall('/expenses/pay-user', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// NEW FUNCTION: Pay ALL expenses for a user
const payAllUserExpenses = async (data: any): Promise<any> => {
  return apiCall('/expenses/pay-all-user-expenses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

const getUserExpenses = async (userId: string, filters?: any): Promise<any> => {
  try {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });
    }
    
    const url = `/expenses/user/${userId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return await apiCall(url);
  } catch (error) {
    console.error('Error fetching user expenses:', error);
    throw error;
  }
};

const updateExpenseStatus = async (expenseId: string, status: 'paid' | 'rejected', reason?: string): Promise<any> => {
  return apiCall(`/expenses/${expenseId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, reason }),
  });
};

interface UserSummary {
  user_id: string;
  user_name: string;
  user_email: string;
  total_expenses: number;
  total_amount: number;
  pending_amount: number;
  paid_amount: number;
  rejected_amount: number;
  pending_count: number;
  paid_count: number;
  rejected_count: number;
  total_allocated: number;
  total_spent: number;
  total_reimbursed: number;
  current_balance: number;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  status: 'pending' | 'paid' | 'rejected';
  expense_date: string;
  category: string;
  receipt_url: string | null;
  payment_date?: string | null;
  payment_reference?: string | null;
  rejection_reason?: string | null;
}

interface Balance {
  total_allocated: number;
  total_spent: number;
  total_reimbursed: number;
  current_balance: number;
}

const ExpenseManagement: React.FC = () => {
  const [userSummaries, setUserSummaries] = useState<UserSummary[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    startDate: '',
    endDate: '',
    search: ''
  });
  
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showPayAllModal, setShowPayAllModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
  const [userExpenses, setUserExpenses] = useState<Expense[]>([]);
  const [userBalance, setUserBalance] = useState<Balance | null>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [expenseToReject, setExpenseToReject] = useState<Expense | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  
  const [allocationData, setAllocationData] = useState({
    user_id: '',
    amount: '',
    purpose: '',
    reference_number: '',
    payment_method: 'bank_transfer'
  });
  
  const [paymentData, setPaymentData] = useState({
    payment_date: new Date().toISOString().split('T')[0],
    payment_reference: '',
    payment_method: 'bank_transfer',
    notes: ''
  });

  const currentUser = getCurrentUser();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      console.log('🔄 Fetching expense data...');
      
      // Fetch user expense summaries
      const summariesData = await getExpenseSummaries(filters);
      console.log('📊 User summaries:', summariesData);
      setUserSummaries(summariesData.userSummaries || []);
      
      // Fetch all users for dropdown
      const usersData = await getAllUsers();
      setUsers(usersData);
      
      // Fetch summary dashboard
      const summaryData = await getExpenseSummary();
      setSummary(summaryData.summary || {});
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setUserSummaries([]);
      setSummary({});
    } finally {
      setLoading(false);
    }
  };

  const fetchUserExpenses = async (userId: string) => {
    try {
      const data = await getUserExpenses(userId);
      setUserExpenses(data.expenses || []);
      setUserBalance(data.balance);
    } catch (error) {
      console.error('Error fetching user expenses:', error);
      setUserExpenses([]);
      setUserBalance(null);
    }
  };

  const handleViewUserDetails = (user: UserSummary) => {
    setSelectedUser(user);
    fetchUserExpenses(user.user_id);
    setShowUserDetails(true);
  };

  const handlePayExpense = async (expense: Expense) => {
    if (!confirm(`Pay ₹${expense.amount.toLocaleString()} for "${expense.description}"?`)) {
      return;
    }
    
    try {
      await updateExpenseStatus(expense.id, 'paid');
      alert('Expense paid successfully!');
      fetchData();
      if (selectedUser) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error paying expense:', error);
      alert('Failed to pay expense');
    }
  };

  const handleRejectExpense = async () => {
    if (!expenseToReject) return;
    
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    
    try {
      await updateExpenseStatus(expenseToReject.id, 'rejected', rejectReason);
      alert('Expense rejected successfully!');
      setShowRejectModal(false);
      setRejectReason('');
      setExpenseToReject(null);
      fetchData();
      if (selectedUser) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error rejecting expense:', error);
      alert('Failed to reject expense');
    }
  };

  const handleUnpayExpense = async (expense: Expense) => {
    if (!confirm(`Reject/Unpay this expense? This will mark it as rejected and adjust the user's balance.`)) {
      return;
    }
    
    try {
      const reason = prompt('Enter reason for rejection:');
      if (reason === null) return;
      
      await updateExpenseStatus(expense.id, 'rejected', reason);
      alert('Expense rejected successfully!');
      fetchData();
      if (selectedUser) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error rejecting paid expense:', error);
      alert('Failed to reject expense');
    }
  };

  const handleAllocateFunds = async () => {
    if (!allocationData.user_id || !allocationData.amount) {
      alert('Please select user and enter amount');
      return;
    }

    try {
      await allocateFundsToUser(allocationData);
      
      alert('Funds allocated successfully!');
      setShowAllocateModal(false);
      setAllocationData({
        user_id: '',
        amount: '',
        purpose: '',
        reference_number: '',
        payment_method: 'bank_transfer'
      });
      fetchData();
      
      // Refresh user details if currently viewing
      if (selectedUser && selectedUser.user_id === allocationData.user_id) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error allocating funds:', error);
      alert('Failed to allocate funds');
    }
  };

  const handleBulkPay = async () => {
    if (!selectedUser || selectedExpenses.length === 0) {
      alert('Please select expenses to pay');
      return;
    }

    try {
      await payUserExpenses({
        user_id: selectedUser.user_id,
        expense_ids: selectedExpenses,
        ...paymentData
      });
      
      alert(`${selectedExpenses.length} expenses paid successfully!`);
      setShowPayModal(false);
      setSelectedExpenses([]);
      fetchData();
      if (selectedUser) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error paying expenses:', error);
      alert('Failed to pay expenses');
    }
  };

  const handlePayAllExpenses = async () => {
    if (!selectedUser) {
      alert('Please select a user');
      return;
    }

    if (userExpenses.filter(e => e.status === 'pending').length === 0) {
      alert('No pending expenses found for this user');
      return;
    }

    if (!confirm(`Pay ALL pending expenses (${userExpenses.filter(e => e.status === 'pending').length}) for ${selectedUser.user_name}?`)) {
      return;
    }

    try {
      await payAllUserExpenses({
        user_id: selectedUser.user_id,
        ...paymentData
      });
      
      alert(`All pending expenses paid successfully!`);
      setShowPayAllModal(false);
      fetchData();
      if (selectedUser) {
        fetchUserExpenses(selectedUser.user_id);
      }
    } catch (error) {
      console.error('Error paying all expenses:', error);
      alert('Failed to pay all expenses');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getBalanceColor = (balance: number) => {
    if (balance > 0) return 'text-green-600';
    if (balance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getBalanceIcon = (balance: number) => {
    if (balance > 0) return <ArrowUpRight className="h-4 w-4 text-green-500" />;
    if (balance < 0) return <ArrowDownRight className="h-4 w-4 text-red-500" />;
    return null;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading expense data...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Expense Settlement</h1>
        <p className="text-gray-600">Manage user expenses and allocate funds</p>
        <p className="text-sm text-gray-500 mt-1">
          <span className="font-medium">Note:</span> Expenses are auto-approved. Admin can Pay or Reject any expense.
        </p>
      </div>

 

      {/* Filters and Actions */}
      <div className="bg-white p-4 rounded-lg shadow border mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          
    
          
          <button
            onClick={() => setShowAllocateModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Allocate Funds
          </button>
        </div>
      </div>

      {/* User Expense Summary Table */}
      <div className="bg-white rounded-lg shadow border overflow-hidden mb-6">       
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Expenses
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Allocated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {userSummaries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <Wallet className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg mb-2">No expense data found</p>
                      <p className="text-sm">Users haven't submitted any expenses yet</p>
                    </div>
                  </td>
                </tr>
              ) : (
                userSummaries.map((user) => (
                  <tr key={user.user_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{user.user_name}</p>
                        <p className="text-sm text-gray-500">{user.user_email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {formatCurrency(user.total_amount)}
                        </p>
                        <p className="text-sm text-gray-500">{user.total_expenses} expenses</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`${user.pending_amount > 0 ? 'text-yellow-600' : 'text-gray-500'}`}>
                        <p className="font-medium">{formatCurrency(user.pending_amount)}</p>
                        <p className="text-sm">{user.pending_count} pending</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`${user.paid_amount > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                        <p className="font-medium">{formatCurrency(user.paid_amount)}</p>
                        <p className="text-sm">{user.paid_count} paid</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center ${getBalanceColor(user.current_balance)}`}>
                        {getBalanceIcon(user.current_balance)}
                        <p className="font-medium ml-1">{formatCurrency(user.current_balance)}</p>
                        {user.current_balance < 0 && (
                          <AlertCircle className="h-4 w-4 text-red-500 ml-1" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">
                        {formatCurrency(user.total_allocated)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Spent: {formatCurrency(user.total_spent)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewUserDetails(user)}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 flex items-center text-sm"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View & Pay
                        </button>
                        {user.pending_amount > 0 && (
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              fetchUserExpenses(user.user_id);
                              setShowPayAllModal(true);
                            }}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 flex items-center text-sm"
                          >
                            <CreditCard className="h-3 w-3 mr-1" />
                            Pay All
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{selectedUser.user_name}</h3>
                <p className="text-sm text-gray-600">{selectedUser.user_email}</p>
                <p className="text-xs text-gray-500 mt-1">
                  You can Pay or Reject any expense, even if already paid.
                </p>
              </div>
              <button
                onClick={() => setShowUserDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>
            
            {/* User Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-blue-700">Current Balance</p>
                <p className={`text-2xl font-bold ${getBalanceColor(userBalance?.current_balance || 0)}`}>
                  {formatCurrency(userBalance?.current_balance || 0)}
                </p>
                {userBalance && userBalance.current_balance < 0 && (
                  <p className="text-xs text-red-600 mt-1">Negative balance</p>
                )}
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-green-700">Total Allocated</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(userBalance?.total_allocated || 0)}
                </p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-orange-700">Total Spent</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(userBalance?.total_spent || 0)}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-purple-700">Reimbursed</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(userBalance?.total_reimbursed || 0)}
                </p>
              </div>
            </div>
            
            {/* Quick Action Bar */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-wrap gap-3">
                {userExpenses.filter(e => e.status === 'pending').length > 0 && (
                  <>
                    <button
                      onClick={() => {
                        const pendingIds = userExpenses
                          .filter(e => e.status === 'pending')
                          .map(e => e.id);
                        setSelectedExpenses(pendingIds);
                        setShowPayModal(true);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay Selected Pending
                    </button>
                    <button
                      onClick={() => setShowPayAllModal(true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Pay ALL Pending ({userExpenses.filter(e => e.status === 'pending').length})
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {/* All Expenses */}
            <div className="mb-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">All Expenses</h4>
              {userExpenses.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No expenses found</p>
              ) : (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="font-medium">Select pending expenses for bulk payment:</p>
                      <p className="text-sm text-gray-600">
                        Pending total: {formatCurrency(
                          userExpenses
                            .filter(e => e.status === 'pending')
                            .reduce((sum, e) => sum + e.amount, 0)
                        )}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const pendingExpenseIds = userExpenses
                          .filter(e => e.status === 'pending')
                          .map(e => e.id);
                        setSelectedExpenses(
                          selectedExpenses.length === pendingExpenseIds.length ? [] : pendingExpenseIds
                        );
                      }}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      {selectedExpenses.length === userExpenses.filter(e => e.status === 'pending').length ? 'Deselect All' : 'Select All Pending'}
                    </button>
                  </div>
                  
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {userExpenses.map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between bg-white p-3 rounded border">
                        <div className="flex items-center">
                          {expense.status === 'pending' && (
                            <input
                              type="checkbox"
                              checked={selectedExpenses.includes(expense.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedExpenses([...selectedExpenses, expense.id]);
                                } else {
                                  setSelectedExpenses(selectedExpenses.filter(id => id !== expense.id));
                                }
                              }}
                              className="mr-3"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-start">
                              <div>
                                <p className="font-medium">{expense.description}</p>
                                <p className="text-sm text-gray-600">
                                  {new Date(expense.expense_date).toLocaleDateString()} • {expense.category}
                                </p>
                                {expense.status === 'paid' && expense.payment_date && (
                                  <p className="text-xs text-green-600">
                                    Paid on: {new Date(expense.payment_date).toLocaleDateString()}
                                    {expense.payment_reference && ` • Ref: ${expense.payment_reference}`}
                                  </p>
                                )}
                                {expense.status === 'rejected' && expense.rejection_reason && (
                                  <p className="text-xs text-red-600">
                                    Reason: {expense.rejection_reason}
                                  </p>
                                )}
                              </div>
                              <span className={`ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(expense.status)}`}>
                                {getStatusIcon(expense.status)}
                                <span className="ml-1">{expense.status}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{formatCurrency(expense.amount)}</p>
                          <div className="flex gap-1">
                            {expense.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handlePayExpense(expense)}
                                  className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                                  title="Pay"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setExpenseToReject(expense);
                                    setShowRejectModal(true);
                                  }}
                                  className="p-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                                  title="Reject"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            {(expense.status === 'paid' || expense.status === 'rejected') && (
                              <button
                                onClick={() => {
                                  if (expense.status === 'paid') {
                                    handleUnpayExpense(expense);
                                  } else {
                                    handlePayExpense(expense);
                                  }
                                }}
                                className={`p-1 ${expense.status === 'paid' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'} rounded`}
                                title={expense.status === 'paid' ? 'Reject/Unpay' : 'Mark as Paid'}
                              >
                                {expense.status === 'paid' ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {selectedExpenses.length > 0 && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg flex justify-between items-center">
                      <div>
                        <p className="font-medium text-green-800">
                          {selectedExpenses.length} pending expenses selected
                        </p>
                        <p className="text-sm text-green-600">
                          Total: {formatCurrency(
                            selectedExpenses
                              .map(id => userExpenses.find(e => e.id === id)?.amount || 0)
                              .reduce((a, b) => a + b, 0)
                          )}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowPayModal(true)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Pay Selected
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="flex justify-end">
              <button
                onClick={() => setShowUserDetails(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && expenseToReject && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Reject Expense</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Expense: {expenseToReject.description}</p>
                  <p className="font-medium">Amount: {formatCurrency(expenseToReject.amount)}</p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(expenseToReject.expense_date).toLocaleDateString()}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason for Rejection *
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border rounded-lg"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Enter reason for rejection..."
                    rows={3}
                    required
                  />
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectReason('');
                      setExpenseToReject(null);
                    }}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRejectExpense}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    disabled={!rejectReason.trim()}
                  >
                    Reject Expense
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Allocate Funds Modal */}
      {showAllocateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Allocate Funds to User</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select User
                  </label>
                  <select
                    className="w-full px-3 py-2 border rounded-lg"
                    value={allocationData.user_id}
                    onChange={(e) => setAllocationData({...allocationData, user_id: e.target.value})}
                  >
                    <option value="">Select a user</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={allocationData.amount}
                    onChange={(e) => setAllocationData({...allocationData, amount: e.target.value})}
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Purpose
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={allocationData.purpose}
                    onChange={(e) => setAllocationData({...allocationData, purpose: e.target.value})}
                    placeholder="Purpose of allocation"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference Number (Optional)
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={allocationData.reference_number}
                    onChange={(e) => setAllocationData({...allocationData, reference_number: e.target.value})}
                    placeholder="Reference number"
                  />
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowAllocateModal(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAllocateFunds}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Allocate Funds
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay Selected Modal */}
      {showPayModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Pay Selected Expenses for {selectedUser.user_name}
              </h3>
              
              <div className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">
                    {selectedExpenses.length} expenses selected • Total: {formatCurrency(
                      selectedExpenses
                        .map(id => userExpenses.find(e => e.id === id)?.amount || 0)
                        .reduce((a, b) => a + b, 0)
                    )}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_date}
                    onChange={(e) => setPaymentData({...paymentData, payment_date: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference Number
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_reference}
                    onChange={(e) => setPaymentData({...paymentData, payment_reference: e.target.value})}
                    placeholder="Payment reference"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_method}
                    onChange={(e) => setPaymentData({...paymentData, payment_method: e.target.value})}
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="cheque">Cheque</option>
                    <option value="upi">UPI</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({...paymentData, notes: e.target.value})}
                    placeholder="Additional notes"
                    rows={2}
                  />
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowPayModal(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkPay}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Confirm Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay All Modal */}
      {showPayAllModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Pay ALL Pending Expenses for {selectedUser.user_name}
              </h3>
              
              <div className="space-y-4">
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    You are about to pay ALL pending expenses for {selectedUser.user_name}
                  </p>
                </div>
                
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-sm text-green-800 font-medium">
                    Total Pending Expenses: {userExpenses.filter(e => e.status === 'pending').length}
                  </p>
                  <p className="text-lg font-bold text-green-800">
                    Total Amount: {formatCurrency(
                      userExpenses
                        .filter(e => e.status === 'pending')
                        .reduce((sum, e) => sum + e.amount, 0)
                    )}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_date}
                    onChange={(e) => setPaymentData({...paymentData, payment_date: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference Number
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_reference}
                    onChange={(e) => setPaymentData({...paymentData, payment_reference: e.target.value})}
                    placeholder="Payment reference"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.payment_method}
                    onChange={(e) => setPaymentData({...paymentData, payment_method: e.target.value})}
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="cheque">Cheque</option>
                    <option value="upi">UPI</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border rounded-lg"
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({...paymentData, notes: e.target.value})}
                    placeholder="Additional notes"
                    rows={2}
                  />
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowPayAllModal(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePayAllExpenses}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Pay ALL Expenses
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseManagement;