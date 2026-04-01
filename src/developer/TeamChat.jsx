import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import socketService from '../shared/services/socket';
import { useAuth } from '../shared/context/AuthContext';

export default function TeamChat() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    
    // Join project room
    socketService.joinProject(projectId);

    // Listen for new messages
    socketService.on('new-team-message', handleNewMessage);

    // Cleanup
    return () => {
      socketService.off('new-team-message', handleNewMessage);
      socketService.leaveProject(projectId);
    };
  }, [projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleNewMessage = (message) => {
    setMessages(prev => {
      // Avoid duplicates
      if (prev.find(m => m.id === message.id)) {
        return prev;
      }
      return [...prev, message];
    });
  };

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/developer/projects/${projectId}/team-chat`);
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
      await api.post(`/developer/projects/${projectId}/team-chat`, {
        message: newMessage
      });
      setNewMessage('');
      // Message will be added via socket event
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
        <div className="flex items-center justify-between max-w-5xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold text-[#003D6B] flex items-center">
              <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Team Chat
            </h1>
            <div className="flex items-center space-x-4 mt-1">
              <p className="text-sm text-[#1E5F8C] flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                End-to-end encrypted
              </p>
              <span className="text-[#4FC3DC]">•</span>
              <p className="text-sm text-[#1E5F8C] flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Real-time updates
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-green-50 px-3 py-1.5 rounded-full">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-700">Live</span>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-[#1E5F8C] text-lg">No messages yet</p>
              <p className="text-[#1E5F8C]/70 text-sm mt-1">Start the conversation with your team!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isOwnMessage = message.user_id === user.id;
              const showAvatar = index === 0 || messages[index - 1].user_id !== message.user_id;

              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div className={`flex ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 max-w-xl`}>
                    <div className={`flex-shrink-0 ${!showAvatar && 'invisible'}`}>
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center ${
                        isOwnMessage 
                          ? 'bg-gradient-to-br from-[#003D6B] to-[#1E5F8C]' 
                          : 'bg-gradient-to-br from-[#4FC3DC] to-[#1E5F8C]'
                      }`}>
                        <span className="text-white text-sm font-semibold">
                          {message.user_name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className={`${isOwnMessage ? 'mr-2' : 'ml-2'}`}>
                      {showAvatar && !isOwnMessage && (
                        <p className="text-xs font-medium text-[#1E5F8C] mb-1.5 ml-3">{message.user_name}</p>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                          isOwnMessage
                            ? 'bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] text-white'
                            : 'bg-white text-[#003D6B] border border-[#4FC3DC]/30'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.message}</p>
                      </div>
                      <p className={`text-xs text-[#1E5F8C]/60 mt-1.5 ${isOwnMessage ? 'text-right mr-3' : 'ml-3'}`}>
                        {new Date(message.created_at).toLocaleTimeString([], { 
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
                placeholder="Type your message..."
                className="w-full px-5 py-3.5 pr-12 border border-[#4FC3DC]/30 rounded-full focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] focus:border-transparent transition-all bg-[#F5FAFE]"
                disabled={sending}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1E5F8C]/40">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                </svg>
              </div>
            </div>
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="px-6 py-3.5 bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] hover:from-[#1E5F8C] hover:to-[#4FC3DC] text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:transform-none"
            >
              {sending ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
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