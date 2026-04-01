import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function DeveloperTicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [assignableMembers, setAssignableMembers] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  const fetchTicketDetails = async () => {
    try {
      const response = await api.get(`/developer/tickets/${ticketId}`);
      setTicket(response.data.ticket);
      setComments(response.data.comments || []);

      if (response.data.ticket.project_id) {
        const membersRes = await api.get(`/developer/projects/${response.data.ticket.project_id}/settings`);
        setAssignableMembers(membersRes.data.assignableMembers || []);
      }
    } catch (error) {
      console.error('Failed to fetch ticket details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendComment = async () => {
    if (!newComment.trim()) return;

    setSending(true);
    try {
      await api.post(`/developer/tickets/${ticketId}/comments`, {
        comment: newComment,
        isInternal
      });
      setNewComment('');
      setIsInternal(false);
      fetchTicketDetails();
    } catch (error) {
      console.error('Failed to send comment:', error);
      alert('Failed to send comment');
    } finally {
      setSending(false);
    }
  };

  const handleConvertToIssue = async () => {
    if (!confirm('Convert this ticket to an issue on the board?')) return;

    try {
      const response = await api.post(`/developer/tickets/${ticketId}/convert`);
      alert(`Ticket converted to issue ${response.data.issue.key}!`);
      navigate(`/developer/projects/${ticket.project_id}/board`);
    } catch (error) {
      console.error('Failed to convert ticket:', error);
      alert('Failed to convert ticket to issue');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Ticket not found</p>
        <Button onClick={() => navigate('/developer/tickets')} className="mt-4">
          Back to Tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="text-blue-600 hover:text-blue-700 mb-4 flex items-center"
        >
          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm font-semibold text-gray-500">
                  {ticket.ticket_number}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${getStatusColor(ticket.status)}`}>
                  {ticket.status.replace('_', ' ')}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{ticket.title}</h1>
              {ticket.description && (
                <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-gray-600">Type:</span>
                <span className="ml-2 font-medium capitalize">
                  {ticket.ticket_type.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Priority:</span>
                <span className="ml-2 font-medium capitalize">{ticket.priority}</span>
              </div>
              <div>
                <span className="text-gray-600">Raised by:</span>
                <span className="ml-2 font-medium">{ticket.raised_by_name}</span>
              </div>
              <div>
                <span className="text-gray-600">Email:</span>
                <span className="ml-2 font-medium">{ticket.raised_by_email}</span>
              </div>
              <div>
                <span className="text-gray-600">Project:</span>
                <span className="ml-2 font-medium">{ticket.project_name}</span>
              </div>
              <div>
                <span className="text-gray-600">Assigned to:</span>
                <span className="ml-2 font-medium">
                  {ticket.assigned_to_name || 'Unassigned'}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Created:</span>
                <span className="ml-2 font-medium">
                  {new Date(ticket.created_at).toLocaleString()}
                </span>
              </div>
              {ticket.resolved_at && (
                <div>
                  <span className="text-gray-600">Resolved:</span>
                  <span className="ml-2 font-medium">
                    {new Date(ticket.resolved_at).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {ticket.resolution_notes && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">Resolution:</h4>
                <p className="text-green-800 text-sm">{ticket.resolution_notes}</p>
              </div>
            )}

            {ticket.converted_issue_key && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">
                  ✅ Converted to Issue: {ticket.converted_issue_key}
                </h4>
                <Button
                  onClick={() => navigate(`/developer/projects/${ticket.project_id}/board`)}
                  variant="secondary"
                  className="mt-2"
                >
                  View on Board
                </Button>
              </div>
            )}
          </div>

          <div className="flex space-x-3 mt-6 pt-4 border-t border-gray-200">
            <Button onClick={() => setShowUpdateModal(true)}>
              Update Ticket
            </Button>
            {!ticket.converted_issue_key && ticket.status !== 'closed' && (
              <Button onClick={handleConvertToIssue} variant="secondary">
                🔄 Convert to Issue
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Discussion</h2>

        <div className="space-y-4 mb-6">
          {comments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No comments yet</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className={`border-l-4 pl-4 py-2 ${
                  comment.is_internal ? 'border-red-500 bg-red-50' : 'border-blue-500'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{comment.user_name}</span>
                    {comment.is_internal && (
                      <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">
                        Internal Note
                      </span>
                    )}
                    <span className="text-xs text-gray-500 capitalize">
                      ({comment.user_role})
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{comment.comment}</p>
              </div>
            ))
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Add Comment
          </label>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows="3"
            placeholder="Reply to client or add internal note..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="mt-2 flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">
                Internal note (not visible to client)
              </span>
            </label>
            <Button onClick={handleSendComment} disabled={sending || !newComment.trim()}>
              {sending ? 'Sending...' : 'Send Comment'}
            </Button>
          </div>
        </div>
      </div>

      {showUpdateModal && (
        <UpdateTicketModal
          ticket={ticket}
          assignableMembers={assignableMembers}
          onClose={() => setShowUpdateModal(false)}
          onUpdated={() => {
            setShowUpdateModal(false);
            fetchTicketDetails();
          }}
        />
      )}
    </div>
  );
}

// Update Ticket Modal
function UpdateTicketModal({ ticket, assignableMembers, onClose, onUpdated }) {
  const [formData, setFormData] = useState({
    assignedTo: ticket.assigned_to || '',
    status: ticket.status,
    priority: ticket.priority,
    resolutionNotes: ticket.resolution_notes || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.put(`/developer/tickets/${ticket.id}`, formData);
      alert('Ticket updated successfully!');
      onUpdated();
    } catch (error) {
      console.error('Failed to update ticket:', error);
      alert('Failed to update ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Update Ticket</h2>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assign To
              </label>
              <select
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Unassigned</option>
                {assignableMembers.map((member) => (
                  <option key={member.user_id} value={member.user_id}>
                    {member.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {(formData.status === 'resolved' || formData.status === 'closed') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resolution Notes
                </label>
                <textarea
                  value={formData.resolutionNotes}
                  onChange={(e) => setFormData({ ...formData, resolutionNotes: e.target.value })}
                  rows="3"
                  placeholder="Explain how this was resolved..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div className="flex space-x-3 mt-6">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Updating...' : 'Update Ticket'}
            </Button>
            <Button type="button" onClick={onClose} variant="secondary" className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}