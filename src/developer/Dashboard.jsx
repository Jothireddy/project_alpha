import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../shared/services/api';

export default function DeveloperDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ticketStats, setTicketStats] = useState({ open: 0, assigned: 0 });

  useEffect(() => {
    fetchDashboard();
    fetchTicketStats();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/developer/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketStats = async () => {
    try {
      const response = await api.get('/developer/tickets');
      const tickets = response.data.tickets;
      setTicketStats({
        open: tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length,
        assigned: tickets.filter(t => t.status !== 'closed' && t.status !== 'resolved').length
      });
    } catch (error) {
      console.error('Failed to fetch ticket stats:', error);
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
    <div className="p-6 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#003D6B]">My Dashboard</h1>
        <p className="text-[#1E5F8C] mt-2">Welcome back! Here's your work overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1E5F8C]">To Do</p>
              <p className="text-3xl font-bold text-[#003D6B] mt-2">
                {data?.stats?.todo_count || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-gradient-to-br from-[#E8F4F8] to-[#4FC3DC]/20 rounded-full flex items-center justify-center">
              <svg className="h-6 w-6 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1E5F8C]">In Progress</p>
              <p className="text-3xl font-bold text-[#4FC3DC] mt-2">
                {data?.stats?.in_progress_count || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-gradient-to-br from-[#4FC3DC]/20 to-[#4FC3DC]/40 rounded-full flex items-center justify-center">
              <svg className="h-6 w-6 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1E5F8C]">Done</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {data?.stats?.done_count || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1E5F8C]">Client Tickets</p>
              <p className="text-3xl font-bold text-[#003D6B] mt-2">{ticketStats.open}</p>
              <p className="text-sm text-[#1E5F8C]/70 mt-1">Open tickets</p>
            </div>
            <div className="h-12 w-12 bg-gradient-to-br from-[#1E5F8C]/20 to-[#003D6B]/20 rounded-full flex items-center justify-center">
              <svg className="h-6 w-6 text-[#003D6B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
          </div>
          <Link
            to="/developer/tickets"
            className="mt-4 inline-block text-sm text-[#1E5F8C] hover:text-[#4FC3DC] font-medium transition-colors"
          >
            View all tickets →
          </Link>
        </div>
      </div>

      {/* My Projects */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 mb-8">
        <div className="px-6 py-4 border-b border-[#4FC3DC]/20">
          <h2 className="text-lg font-semibold text-[#003D6B]">My Projects</h2>
        </div>
        <div className="p-6">
          {data?.projects?.length === 0 ? (
            <p className="text-[#1E5F8C] text-center py-8">No projects assigned yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.projects?.map((project) => (
                <Link
                  key={project.id}
                  to={`/developer/projects/${project.id}/board`}
                  className="p-4 border-2 border-[#4FC3DC]/30 rounded-xl hover:border-[#4FC3DC] hover:bg-gradient-to-br hover:from-[#4FC3DC]/5 hover:to-[#1E5F8C]/5 transition-all hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#1E5F8C] bg-[#E8F4F8] px-2 py-1 rounded">
                      {project.key}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      project.project_role === 'admin' 
                        ? 'bg-gradient-to-r from-[#003D6B]/10 to-[#1E5F8C]/10 text-[#003D6B]' 
                        : 'bg-gradient-to-r from-[#4FC3DC]/10 to-[#1E5F8C]/10 text-[#1E5F8C]'
                    }`}>
                      {project.project_role}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#003D6B]">{project.name}</h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* My Issues */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20">
        <div className="px-6 py-4 border-b border-[#4FC3DC]/20">
          <h2 className="text-lg font-semibold text-[#003D6B]">My Active Issues</h2>
        </div>
        <div className="p-6">
          {data?.issues?.length === 0 ? (
            <p className="text-[#1E5F8C] text-center py-8">No active issues assigned</p>
          ) : (
            <div className="space-y-3">
              {data?.issues?.map((issue) => (
                <div
                  key={issue.id}
                  className="p-4 border border-[#4FC3DC]/30 rounded-xl hover:bg-gradient-to-br hover:from-[#4FC3DC]/5 hover:to-[#1E5F8C]/5 transition-all hover:border-[#4FC3DC] hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs font-semibold text-[#1E5F8C]">
                          {issue.key}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                          issue.type === 'bug' ? 'bg-red-100 text-red-800' :
                          issue.type === 'story' ? 'bg-green-100 text-green-800' :
                          'bg-[#4FC3DC]/20 text-[#1E5F8C]'
                        }`}>
                          {issue.type}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                          issue.priority === 'high' || issue.priority === 'highest' ? 'bg-red-100 text-red-800' :
                          issue.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-[#E8F4F8] text-[#1E5F8C]'
                        }`}>
                          {issue.priority}
                        </span>
                      </div>
                      <h4 className="font-medium text-[#003D6B]">{issue.title}</h4>
                      <p className="text-sm text-[#1E5F8C] mt-1">{issue.project_name}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      issue.status === 'To Do' ? 'bg-[#E8F4F8] text-[#1E5F8C]' :
                      issue.status === 'In Progress' ? 'bg-[#4FC3DC]/20 text-[#1E5F8C]' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {issue.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}