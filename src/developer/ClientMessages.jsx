import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import { useAuth } from '../shared/context/AuthContext';

export default function ClientMessages() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/developer/projects/${projectId}/client-messages`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const response = await api.post(`/developer/projects/${projectId}/client-messages`, {
        message: newMessage
      });
      setMessages([...messages, response.data.message]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E5F8C]"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8]">
      {/* Header */}
      <div className="bg-white border-b border-[#4FC3DC]/20 px-6 py-4 shadow-sm">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-[#003D6B] flex items-center">
            <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Client Messages
          </h1>
          <div className="flex items-center space-x-4 mt-1">
            <p className="text-sm text-[#1E5F8C] flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              All team members can view & respond
            </p>
            <span className="text-[#4FC3DC]">•</span>
            <p className="text-sm text-[#1E5F8C] flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Auto-refresh every 3s
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
        <style jsx>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
        <div className="space-y-4 max-w-5xl mx-auto">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-4">
                <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <p className="text-[#1E5F8C] text-lg">No messages yet</p>
              <p className="text-[#1E5F8C]/70 text-sm mt-1">Start a conversation with your client</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isFromClient = message.is_from_client;
              const showAvatar = index === 0 || messages[index - 1].sender_id !== message.sender_id;

              return (
                <div
                  key={message.id}
                  className={`flex ${!isFromClient ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div className={`flex ${!isFromClient ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-xl`}>
                    {/* Avatar */}
                    <div className={`flex-shrink-0 ${!showAvatar && 'invisible'}`}>
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center ${
                        isFromClient 
                          ? 'bg-gradient-to-br from-green-400 to-green-600' 
                          : 'bg-gradient-to-br from-[#003D6B] to-[#1E5F8C]'
                      }`}>
                        <span className="text-white text-sm font-semibold">
                          {message.sender_name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Message */}
                    <div className={`${!isFromClient ? 'mr-2' : 'ml-2'}`}>
                      {showAvatar && (
                        <div className={`flex items-center space-x-2 mb-1.5 ${!isFromClient ? 'justify-end flex-row-reverse' : ''}`}>
                          <p className={`text-xs font-medium text-[#1E5F8C] ${!isFromClient ? 'mr-3' : 'ml-3'}`}>
                            {message.sender_name}
                          </p>
                          {isFromClient && (
                            <span className="text-xs bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full font-semibold flex items-center">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Client
                            </span>
                          )}
                        </div>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                          isFromClient
                            ? 'bg-white text-[#003D6B] border-2 border-green-300'
                            : 'bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] text-white'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.message}</p>
                      </div>
                      <p className={`text-xs text-[#1E5F8C]/60 mt-1.5 ${!isFromClient ? 'text-right mr-3' : 'ml-3'}`}>
                        {new Date(message.created_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-[#4FC3DC]/20 px-6 py-4 shadow-lg">
        <form onSubmit={handleSendMessage} className="max-w-5xl mx-auto">
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Reply to client..."
                className="w-full px-5 py-3.5 pr-12 border border-[#4FC3DC]/30 rounded-full focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] focus:border-transparent transition-all bg-[#F5FAFE]"
                disabled={sending}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1E5F8C]/40">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
            </div>
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="px-8 py-3.5 bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] hover:from-[#1E5F8C] hover:to-[#4FC3DC] text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:transform-none font-semibold"
            >
              {sending ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </span>
              ) : (
                'Send Reply'
              )}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}