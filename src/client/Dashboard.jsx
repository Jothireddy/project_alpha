import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../shared/services/api';

export default function ClientDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketStats, setTicketStats] = useState({ open: 0, total: 0 });

  useEffect(() => {
    fetchDashboard();
    fetchTicketStats();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/client/dashboard');
      setProjects(response.data.projects);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTicketStats = async () => {
    try {
      const response = await api.get('/client/tickets');
      const tickets = response.data.tickets;
      setTicketStats({
        open: tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length,
        total: tickets.length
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
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#003D6B]">My Projects</h1>
        <p className="text-[#1E5F8C] mt-2">Track your project progress and communicate with the team</p>
      </div>

      {/* Ticket Stats Card */}
      <div className="mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1E5F8C]">My Support Tickets</p>
              <div className="flex items-baseline mt-2">
                <p className="text-4xl font-bold text-[#003D6B]">{ticketStats.open}</p>
                <span className="text-2xl font-medium text-[#1E5F8C] mx-2">/</span>
                <p className="text-2xl font-semibold text-[#1E5F8C]">{ticketStats.total}</p>
              </div>
              <p className="text-sm text-[#1E5F8C]/70 mt-1">Open / Total tickets</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center">
              <svg className="h-8 w-8 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </div>
          </div>
          <Link
            to="/client/tickets"
            className="mt-4 inline-flex items-center text-sm text-[#1E5F8C] hover:text-[#4FC3DC] font-semibold transition-colors"
          >
            View all tickets
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-16 text-center">
          <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-6">
            <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-[#003D6B] mb-3">No Projects Yet</h3>
          <p className="text-[#1E5F8C] max-w-md mx-auto">
            You haven't been assigned to any projects yet. Contact your account manager for more information.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/client/projects/${project.id}`}
              className="block group"
            >
              <div className="bg-white rounded-xl shadow-lg border-2 border-[#4FC3DC]/20 hover:border-[#4FC3DC] hover:shadow-xl transition-all overflow-hidden">
                {/* Project Header */}
                <div className="p-6 border-b border-[#4FC3DC]/20 bg-gradient-to-br from-[#F5FAFE] to-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-[#1E5F8C] bg-[#E8F4F8] px-3 py-1.5 rounded-full">
                      {project.key}
                    </span>
                    {project.stats?.sprint_status === 'active' && (
                      <span className="text-xs font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full flex items-center">
                        <span className="h-2 w-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        Active Sprint
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-[#003D6B] group-hover:text-[#1E5F8C] transition-colors">
                    {project.name}
                  </h3>
                </div>

                {/* Sprint Info */}
                {project.stats?.sprint_name && (
                  <div className="px-6 py-4 bg-gradient-to-r from-[#4FC3DC]/10 to-[#1E5F8C]/10 border-b border-[#4FC3DC]/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#003D6B] flex items-center">
                          <svg className="w-4 h-4 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          {project.stats.sprint_name}
                        </p>
                        <p className="text-xs text-[#1E5F8C] mt-1">
                          {new Date(project.stats.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(project.stats.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      {project.stats.days_remaining !== null && (
                        <div className="text-center bg-white rounded-lg px-3 py-2 shadow-sm">
                          <div className="text-2xl font-bold text-[#4FC3DC]">
                            {project.stats.days_remaining}
                          </div>
                          <div className="text-xs text-[#1E5F8C] font-medium">days left</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Stats Grid */}
                <div className="p-6">
                  <div className="grid grid-cols-4 gap-3 mb-5">
                    <div className="text-center p-3 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-lg">
                      <div className="text-2xl font-bold text-[#1E5F8C]">
                        {project.stats?.todo_count || 0}
                      </div>
                      <div className="text-xs text-[#1E5F8C] mt-1 font-medium">To Do</div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-br from-[#4FC3DC]/10 to-[#1E5F8C]/10 rounded-lg">
                      <div className="text-2xl font-bold text-[#4FC3DC]">
                        {project.stats?.in_progress_count || 0}
                      </div>
                      <div className="text-xs text-[#1E5F8C] mt-1 font-medium">In Progress</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {project.stats?.testing_count || 0}
                      </div>
                      <div className="text-xs text-yellow-700 mt-1 font-medium">Testing</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {project.stats?.done_count || 0}
                      </div>
                      <div className="text-xs text-green-700 mt-1 font-medium">Done</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {project.stats?.total_issues > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#1E5F8C] mb-2">
                        <span className="font-medium">Overall Progress</span>
                        <span className="font-semibold">
                          {Math.round((project.stats.done_count / project.stats.total_issues) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-[#E8F4F8] rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#4FC3DC] to-[#1E5F8C] h-3 rounded-full transition-all duration-500 shadow-sm"
                          style={{
                            width: `${(project.stats.done_count / project.stats.total_issues) * 100}%`
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-[#1E5F8C]/70 mt-2">
                        {project.stats.done_count} of {project.stats.total_issues} tasks completed
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gradient-to-br from-[#F5FAFE] to-white border-t border-[#4FC3DC]/20">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#1E5F8C] font-medium group-hover:text-[#4FC3DC] transition-colors">
                      View project details
                    </span>
                    <svg className="h-5 w-5 text-[#4FC3DC] group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}