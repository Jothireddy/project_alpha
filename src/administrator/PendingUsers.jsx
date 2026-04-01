import { useState, useEffect } from 'react';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function PendingUsers() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('developer');
  const [processing, setProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users/pending');
      setPendingUsers(response.data.users);
      setError('');
    } catch (err) {
      setError('Failed to fetch pending users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      setProcessing(true);
      await api.post(`/admin/users/${userId}/approve`, { 
        role: selectedRole 
      });
      
      // Remove user from list
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
      setSelectedUser(null);
      setSelectedRole('developer');
      
      alert('User approved successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to approve user');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (userId) => {
    try {
      setProcessing(true);
      await api.post(`/admin/users/${userId}/reject`, { 
        reason: rejectionReason 
      });
      
      // Remove user from list
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
      setSelectedUser(null);
      setRejectionReason('');
      
      alert('User rejected');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reject user');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pending User Approvals</h1>
        <p className="text-gray-600 mt-1">Review and approve new user registrations</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {pendingUsers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
            <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Users</h3>
          <p className="text-gray-500">All user registrations have been processed.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registered
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium">
                          {user.full_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.full_name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button
                      onClick={() => setSelectedUser(user)}
                      variant="primary"
                      className="mr-2"
                    >
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Approval Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Review User Registration
            </h2>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Name:</p>
              <p className="font-medium text-gray-900">{selectedUser.full_name}</p>
              
              <p className="text-sm text-gray-600 mt-2">Email:</p>
              <p className="font-medium text-gray-900">{selectedUser.email}</p>
              
              <p className="text-sm text-gray-600 mt-2">Registered:</p>
              <p className="font-medium text-gray-900">
                {new Date(selectedUser.created_at).toLocaleString()}
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assign Role *
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="developer">Developer</option>
                <option value="client">Client</option>
                <option value="admin">Administrator</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {selectedRole === 'developer' && '• Can create issues, work on projects, access team features'}
                {selectedRole === 'client' && '• Can submit requests, view progress, upload documents'}
                {selectedRole === 'admin' && '• Full system access, can manage users and projects'}
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={() => handleApprove(selectedUser.id)}
                disabled={processing}
                variant="success"
                className="flex-1"
              >
                {processing ? 'Processing...' : 'Approve'}
              </Button>
              
              <Button
                onClick={() => {
                  const reason = prompt('Enter rejection reason (optional):');
                  if (reason !== null) {
                    setRejectionReason(reason);
                    handleReject(selectedUser.id);
                  }
                }}
                disabled={processing}
                variant="danger"
                className="flex-1"
              >
                Reject
              </Button>
            </div>

            <Button
              onClick={() => {
                setSelectedUser(null);
                setSelectedRole('developer');
              }}
              variant="secondary"
              className="w-full mt-3"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}