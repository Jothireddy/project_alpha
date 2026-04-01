import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../shared/services/api';

export default function ProjectDetails() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  const fetchProjectDetails = async () => {
    try {
      const response = await api.get(`/client/projects/${projectId}`);
      setProject(response.data.project);
      setSprints(response.data.sprints);
    } catch (error) {
      console.error('Failed to fetch project details:', error);
    } finally {
      setLoading(false);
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
      {/* Header with Back Button */}
      <div className="mb-8">
        <Link 
          to="/client/dashboard" 
          className="inline-flex items-center text-[#1E5F8C] hover:text-[#4FC3DC] font-medium mb-4 transition-colors group"
        >
          <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Projects
        </Link>
        <h1 className="text-3xl font-bold text-[#003D6B]">{project?.project_name}</h1>
        <p className="text-[#1E5F8C] mt-2">Project overview and sprint details</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-[#1E5F8C]">To Do</div>
            <div className="h-10 w-10 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-[#1E5F8C]">{project?.todo_count || 0}</div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-[#4FC3DC]">In Progress</div>
            <div className="h-10 w-10 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-[#4FC3DC]">{project?.in_progress_count || 0}</div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-yellow-600">Testing</div>
            <div className="h-10 w-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-yellow-600">{project?.testing_count || 0}</div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-green-600">Done</div>
            <div className="h-10 w-10 bg-green-50 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-green-600">{project?.done_count || 0}</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to={`/client/projects/${projectId}/messages`}
          className="bg-white rounded-xl shadow-lg border-2 border-[#4FC3DC]/20 hover:border-[#4FC3DC] hover:shadow-xl transition-all group p-6"
        >
          <div className="flex items-center">
            <div className="h-14 w-14 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="h-7 w-7 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="ml-5">
              <h3 className="font-bold text-[#003D6B] text-lg group-hover:text-[#1E5F8C] transition-colors">Messages</h3>
              <p className="text-sm text-[#1E5F8C] mt-0.5">Chat with the development team</p>
            </div>
            <svg className="w-5 h-5 text-[#4FC3DC] ml-auto group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>

        <Link
          to={`/client/projects/${projectId}/documents`}
          className="bg-white rounded-xl shadow-lg border-2 border-[#4FC3DC]/20 hover:border-[#4FC3DC] hover:shadow-xl transition-all group p-6"
        >
          <div className="flex items-center">
            <div className="h-14 w-14 bg-green-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="h-7 w-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-5">
              <h3 className="font-bold text-[#003D6B] text-lg group-hover:text-[#1E5F8C] transition-colors">Documents</h3>
              <p className="text-sm text-[#1E5F8C] mt-0.5">Upload and view project files</p>
            </div>
            <svg className="w-5 h-5 text-[#4FC3DC] ml-auto group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </div>

      {/* Sprints Section */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20">
        <div className="px-6 py-5 border-b border-[#4FC3DC]/20">
          <h2 className="text-2xl font-bold text-[#003D6B] flex items-center">
            <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Sprints
          </h2>
          <p className="text-sm text-[#1E5F8C] mt-1">Track sprint progress and deliverables</p>
        </div>
        <div className="p-6">
          {sprints.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-4">
                <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <p className="text-[#1E5F8C] text-lg">No sprints created yet</p>
              <p className="text-[#1E5F8C]/70 text-sm mt-1">Sprints will appear here once the team creates them</p>
            </div>
          ) : (
            <div className="space-y-5">
              {sprints.map((sprint) => (
                <div
                  key={sprint.id}
                  className={`p-6 border-2 rounded-xl transition-all ${
                    sprint.status === 'active'
                      ? 'border-[#4FC3DC] bg-gradient-to-br from-[#4FC3DC]/5 to-[#1E5F8C]/5 shadow-lg'
                      : sprint.status === 'completed'
                      ? 'border-green-300 bg-green-50'
                      : 'border-[#4FC3DC]/20 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-[#003D6B]">{sprint.name}</h3>
                        <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                          sprint.status === 'active'
                            ? 'bg-gradient-to-r from-[#4FC3DC] to-[#1E5F8C] text-white'
                            : sprint.status === 'completed'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}>
                          {sprint.status === 'active' && (
                            <span className="inline-block h-2 w-2 bg-white rounded-full mr-2 animate-pulse"></span>
                          )}
                          {sprint.status.toUpperCase()}
                        </span>
                      </div>
                      {sprint.goal && (
                        <p className="text-sm text-[#1E5F8C] mb-3 bg-[#F5FAFE] px-3 py-2 rounded-lg inline-block">
                          🎯 {sprint.goal}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-[#1E5F8C]">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {new Date(sprint.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(sprint.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {sprint.days_remaining !== null && sprint.status === 'active' && (
                          <span className="font-semibold text-[#4FC3DC] flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {sprint.days_remaining} days remaining
                          </span>
                        )}
                      </div>
                    </div>
                    {sprint.status === 'active' && sprint.days_remaining !== null && (
                      <div className="ml-6 text-center bg-white rounded-xl px-4 py-3 shadow-md border-2 border-[#4FC3DC]">
                        <div className="text-3xl font-bold text-[#4FC3DC]">{sprint.days_remaining}</div>
                        <div className="text-xs text-[#1E5F8C] font-medium">days left</div>
                      </div>
                    )}
                  </div>

                  {/* Sprint Stats */}
                  <div className="grid grid-cols-4 gap-3 mb-5">
                    <div className="text-center p-3 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-lg">
                      <div className="text-2xl font-bold text-[#1E5F8C]">{sprint.todo_count || 0}</div>
                      <div className="text-xs text-[#1E5F8C] mt-1 font-medium">To Do</div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-br from-[#4FC3DC]/10 to-[#1E5F8C]/10 rounded-lg">
                      <div className="text-2xl font-bold text-[#4FC3DC]">{sprint.in_progress_count || 0}</div>
                      <div className="text-xs text-[#1E5F8C] mt-1 font-medium">In Progress</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{sprint.testing_count || 0}</div>
                      <div className="text-xs text-yellow-700 mt-1 font-medium">Testing</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{sprint.done_count || 0}</div>
                      <div className="text-xs text-green-700 mt-1 font-medium">Done</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {sprint.total_issues > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#1E5F8C] mb-2">
                        <span className="font-semibold">Sprint Progress</span>
                        <span className="font-bold">
                          {sprint.done_count} / {sprint.total_issues} completed ({Math.round((sprint.done_count / sprint.total_issues) * 100)}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E8F4F8] rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#4FC3DC] to-[#1E5F8C] h-3 rounded-full transition-all duration-500 shadow-sm"
                          style={{ width: `${(sprint.done_count / sprint.total_issues) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}