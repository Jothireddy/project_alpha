import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchTicketDetails();
  }, [ticketId]);

  const fetchTicketDetails = async () => {
    try {
      const response = await api.get(`/client/tickets/${ticketId}`);
      setTicket(response.data.ticket);
      setComments(response.data.comments);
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
      await api.post(`/client/tickets/${ticketId}/comments`, {
        comment: newComment
      });
      setNewComment('');
      fetchTicketDetails();
    } catch (error) {
      console.error('Failed to send comment:', error);
      alert('Failed to send comment');
    } finally {
      setSending(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-gradient-to-r from-[#4FC3DC]/20 to-[#1E5F8C]/20 text-[#003D6B] border border-[#4FC3DC]/30';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
      case 'resolved': return 'bg-green-100 text-green-800 border border-green-300';
      case 'closed': return 'bg-gray-100 text-gray-700 border border-gray-300';
      case 'rejected': return 'bg-red-100 text-red-800 border border-red-300';
      default: return 'bg-gray-100 text-gray-700 border border-gray-300';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'bug':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />;
      case 'feature_request':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />;
      case 'question':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />;
      default:
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E5F8C]"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-6 text-center">
        <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-4">
          <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-[#1E5F8C] text-lg mb-4">Ticket not found</p>
        <Button onClick={() => navigate('/client/tickets')}>
          Back to Tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="text-[#1E5F8C] hover:text-[#4FC3DC] mb-6 flex items-center font-medium transition-colors group"
      >
        <svg className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Ticket Details Card */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 mb-6">
        <div className="p-6 border-b border-[#4FC3DC]/20 bg-gradient-to-br from-[#F5FAFE] to-white">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <span className="text-sm font-bold text-[#1E5F8C] bg-[#E8F4F8] px-3 py-1 rounded-full">
                  {ticket.ticket_number}
                </span>
                <span className={`text-xs px-3 py-1 rounded-full font-bold ${getStatusColor(ticket.status)}`}>
                  {ticket.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-[#003D6B] mb-3">{ticket.title}</h1>
              {ticket.description && (
                <div className="bg-[#F5FAFE] border-l-4 border-[#4FC3DC] rounded-r-lg p-4">
                  <p className="text-[#003D6B] whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ticket Metadata */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start space-x-3">
              <div className="h-10 w-10 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="h-5 w-5 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {getTypeIcon(ticket.ticket_type)}
                </svg>
              </div>
              <div>
                <span className="text-xs text-[#1E5F8C] font-medium">Type</span>
                <p className="text-[#003D6B] font-semibold capitalize">
                  {ticket.ticket_type.replace('_', ' ')}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                ticket.priority === 'critical' ? 'bg-red-100' :
                ticket.priority === 'high' ? 'bg-orange-100' :
                ticket.priority === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
              }`}>
                <svg className={`h-5 w-5 ${getPriorityColor(ticket.priority)}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <span className="text-xs text-[#1E5F8C] font-medium">Priority</span>
                <p className={`font-bold capitalize ${getPriorityColor(ticket.priority)}`}>
                  {ticket.priority}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="h-10 w-10 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="h-5 w-5 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <div>
                <span className="text-xs text-[#1E5F8C] font-medium">Project</span>
                <p className="text-[#003D6B] font-semibold">{ticket.project_name}</p>
              </div>
            </div>

            {ticket.assigned_to_name && (
              <div className="flex items-start space-x-3">
                <div className="h-10 w-10 bg-gradient-to-br from-[#4FC3DC] to-[#1E5F8C] rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">
                    {ticket.assigned_to_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#1E5F8C] font-medium">Assigned to</span>
                  <p className="text-[#003D6B] font-semibold">{ticket.assigned_to_name}</p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <div className="h-10 w-10 bg-[#E8F4F8] rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="h-5 w-5 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <span className="text-xs text-[#1E5F8C] font-medium">Created</span>
                <p className="text-[#003D6B] font-semibold text-sm">
                  {new Date(ticket.created_at).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {ticket.resolved_at && (
              <div className="flex items-start space-x-3">
                <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs text-green-600 font-medium">Resolved</span>
                  <p className="text-green-700 font-semibold text-sm">
                    {new Date(ticket.resolved_at).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {ticket.resolution_notes && (
            <div className="mt-6 p-5 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-xl">
              <div className="flex items-start space-x-3">
                <div className="h-8 w-8 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-green-900 mb-2 text-lg">Resolution</h4>
                  <p className="text-green-800 leading-relaxed">{ticket.resolution_notes}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6">
        <h2 className="text-2xl font-bold text-[#003D6B] mb-6 flex items-center">
          <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Discussion
        </h2>

        <div className="space-y-4 mb-6">
          {comments.length === 0 ? (
            <div className="text-center py-12 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-xl">
              <div className="mx-auto h-16 w-16 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-3">
                <svg className="h-8 w-8 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <p className="text-[#1E5F8C]">No comments yet</p>
              <p className="text-[#1E5F8C]/70 text-sm mt-1">Start the discussion by adding a comment</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="border-l-4 border-[#4FC3DC] bg-gradient-to-r from-[#F5FAFE] to-white pl-5 pr-4 py-4 rounded-r-xl hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 bg-gradient-to-br from-[#4FC3DC] to-[#1E5F8C] rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {comment.user_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-bold text-[#003D6B]">{comment.user_name}</span>
                  </div>
                  <span className="text-xs text-[#1E5F8C]">
                    {new Date(comment.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-[#003D6B] whitespace-pre-wrap leading-relaxed ml-10">{comment.comment}</p>
              </div>
            ))
          )}
        </div>

        {/* Add Comment */}
        {ticket.status !== 'closed' && (
          <div className="border-t border-[#4FC3DC]/20 pt-6">
            <label className="block text-sm font-bold text-[#003D6B] mb-3">
              Add Comment
            </label>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="4"
              placeholder="Reply to this ticket..."
              className="w-full px-4 py-3 border border-[#4FC3DC]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] focus:border-transparent transition-all bg-[#F5FAFE] text-[#003D6B]"
            />
            <div className="mt-3 flex justify-end">
              <Button onClick={handleSendComment} disabled={sending || !newComment.trim()}>
                {sending ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  </span>
                ) : (
                  'Send Comment'
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}