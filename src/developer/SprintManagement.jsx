import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function SprintManagement() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchSprints();
  }, [projectId]);

  const fetchSprints = async () => {
    try {
      const response = await api.get(`/developer/projects/${projectId}/sprints`);
      setSprints(response.data.sprints);
    } catch (error) {
      console.error('Failed to fetch sprints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSprint = async (sprintId) => {
    try {
      await api.put(`/developer/sprints/${sprintId}`, { status: 'active' });
      fetchSprints();
    } catch (error) {
      console.error('Failed to start sprint:', error);
      alert('Failed to start sprint');
    }
  };

  const handleCompleteSprint = async (sprintId) => {
    if (!confirm('Are you sure you want to complete this sprint?')) return;
    
    try {
      await api.put(`/developer/sprints/${sprintId}`, { status: 'completed' });
      fetchSprints();
    } catch (error) {
      console.error('Failed to complete sprint:', error);
      alert('Failed to complete sprint');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E5F8C]"></div>
      </div>
    );
  }

  const activeSprint = sprints.find(s => s.status === 'active');
  const plannedSprints = sprints.filter(s => s.status === 'planned');
  const completedSprints = sprints.filter(s => s.status === 'completed');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-[#003D6B]">Sprint Management</h1>
            <p className="text-[#1E5F8C] mt-1">Plan, track, and complete your sprints</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="shadow-lg">
            <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create Sprint
          </Button>
        </div>

        {/* Sprint Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-xl shadow-md border border-[#4FC3DC]/20 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#1E5F8C]">Active Sprint</p>
                <p className="text-3xl font-bold text-[#4FC3DC] mt-1">{activeSprint ? '1' : '0'}</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center">
                <svg className="h-6 w-6 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-[#4FC3DC]/20 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#1E5F8C]">Planned</p>
                <p className="text-3xl font-bold text-[#003D6B] mt-1">{plannedSprints.length}</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-br from-[#E8F4F8] to-[#4FC3DC]/20 rounded-full flex items-center justify-center">
                <svg className="h-6 w-6 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-[#4FC3DC]/20 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#1E5F8C]">Completed</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{completedSprints.length}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Sprint Section */}
      {activeSprint && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-[#003D6B] mb-4 flex items-center">
            <span className="h-2 w-2 bg-[#4FC3DC] rounded-full mr-2 animate-pulse"></span>
            Active Sprint
          </h2>
          <SprintCard 
            sprint={activeSprint} 
            onStart={handleStartSprint}
            onComplete={handleCompleteSprint}
            onUpdate={fetchSprints}
            navigate={navigate}
            projectId={projectId}
          />
        </div>
      )}

      {/* Planned Sprints Section */}
      {plannedSprints.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-[#003D6B] mb-4">Planned Sprints</h2>
          <div className="space-y-4">
            {plannedSprints.map((sprint) => (
              <SprintCard 
                key={sprint.id}
                sprint={sprint} 
                onStart={handleStartSprint}
                onComplete={handleCompleteSprint}
                onUpdate={fetchSprints}
                navigate={navigate}
                projectId={projectId}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Sprints Section */}
      {completedSprints.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-[#003D6B] mb-4">Completed Sprints</h2>
          <div className="space-y-4">
            {completedSprints.map((sprint) => (
              <SprintCard 
                key={sprint.id}
                sprint={sprint} 
                onStart={handleStartSprint}
                onComplete={handleCompleteSprint}
                onUpdate={fetchSprints}
                navigate={navigate}
                projectId={projectId}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {sprints.length === 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-[#4FC3DC]/20 p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="mx-auto h-24 w-24 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-6">
              <svg className="h-12 w-12 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-[#003D6B] mb-3">No Sprints Yet</h3>
            <p className="text-[#1E5F8C] mb-6">Get started by creating your first sprint to organize and track your work</p>
            <Button onClick={() => setShowCreateModal(true)} className="shadow-lg">
              <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Your First Sprint
            </Button>
          </div>
        </div>
      )}

      {/* Create Sprint Modal */}
      {showCreateModal && (
        <CreateSprintModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onCreated={(newSprint) => {
            setSprints([newSprint, ...sprints]);
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

// Sprint Card Component
function SprintCard({ sprint, onStart, onComplete, onUpdate, navigate, projectId }) {
  const getStatusColor = () => {
    switch (sprint.status) {
      case 'active':
        return 'border-[#4FC3DC] bg-gradient-to-br from-[#4FC3DC]/5 to-[#1E5F8C]/5';
      case 'completed':
        return 'border-green-500 bg-green-50/50';
      default:
        return 'border-[#4FC3DC]/30 bg-white';
    }
  };

  const getStatusBadge = () => {
    switch (sprint.status) {
      case 'active':
        return 'bg-gradient-to-r from-[#4FC3DC] to-[#1E5F8C] text-white';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-[#E8F4F8] text-[#1E5F8C]';
    }
  };

  return (
    <div className={`rounded-xl shadow-md border-2 ${getStatusColor()} p-6 transition-all hover:shadow-lg`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <h3 className="text-xl font-bold text-[#003D6B]">{sprint.name}</h3>
            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${getStatusBadge()}`}>
              {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
            </span>
          </div>
          
          {sprint.goal && (
            <p className="text-[#1E5F8C] mb-4 leading-relaxed">{sprint.goal}</p>
          )}
          
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center text-[#1E5F8C]">
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {new Date(sprint.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            <span className="text-[#4FC3DC]">→</span>
            <div className="flex items-center text-[#1E5F8C]">
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {new Date(sprint.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            
            {sprint.days_remaining !== null && sprint.status === 'active' && (
              <div className="flex items-center font-semibold text-[#4FC3DC] bg-[#4FC3DC]/10 px-3 py-1 rounded-full">
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {sprint.days_remaining} days left
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="ml-6 flex flex-col space-y-2 min-w-[140px]">
          {sprint.status === 'planned' && (
            <Button onClick={() => onStart(sprint.id)} className="w-full">
              <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Start Sprint
            </Button>
          )}
          
          {sprint.status === 'active' && (
            <>
              <Button 
                onClick={() => navigate(`/developer/projects/${projectId}/sprints/${sprint.id}/board`)}
                className="w-full"
              >
                <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
                View Board
              </Button>
              <Button onClick={() => onComplete(sprint.id)} variant="success" className="w-full">
                <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Complete
              </Button>
              <ExtendSprintButton sprintId={sprint.id} currentEndDate={sprint.end_date} onUpdate={onUpdate} />
            </>
          )}
          
          {sprint.status === 'completed' && (
            <div className="px-4 py-2.5 bg-green-100 text-green-800 rounded-lg text-sm font-semibold text-center">
              <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Completed
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Extend Sprint Button Component
function ExtendSprintButton({ sprintId, currentEndDate, onUpdate }) {
  const [showModal, setShowModal] = useState(false);
  const [newEndDate, setNewEndDate] = useState('');

  const handleExtend = async () => {
    try {
      await api.put(`/developer/sprints/${sprintId}`, {
        endDate: newEndDate
      });
      alert('Sprint timeline extended successfully!');
      setShowModal(false);
      onUpdate();
    } catch (error) {
      console.error('Failed to extend sprint:', error);
      alert('Failed to extend sprint');
    }
  };

  return (
    <>
      <Button onClick={() => setShowModal(true)} variant="secondary" className="w-full">
        <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Extend
      </Button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-[#4FC3DC]/20">
            <div className="flex items-center mb-4">
              <div className="h-10 w-10 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mr-3">
                <svg className="h-5 w-5 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-[#003D6B]">Extend Sprint Timeline</h2>
            </div>
            
            <div className="bg-[#E8F4F8] rounded-lg p-3 mb-4">
              <p className="text-sm text-[#1E5F8C]">
                <span className="font-medium">Current end date:</span> {new Date(currentEndDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-[#003D6B] mb-2">
                New End Date *
              </label>
              <input
                type="date"
                value={newEndDate}
                onChange={(e) => setNewEndDate(e.target.value)}
                min={new Date(currentEndDate).toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all"
                required
              />
            </div>

            <div className="flex space-x-3">
              <Button onClick={handleExtend} className="flex-1">
                Extend Sprint
              </Button>
              <Button onClick={() => setShowModal(false)} variant="secondary" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Create Sprint Modal
function CreateSprintModal({ projectId, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/developer/sprints', {
        projectId,
        name,
        goal,
        startDate,
        endDate
      });
      onCreated(response.data.sprint);
    } catch (error) {
      console.error('Failed to create sprint:', error);
      alert('Failed to create sprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-[#4FC3DC]/20">
        <div className="flex items-center mb-6">
          <div className="h-12 w-12 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mr-4">
            <svg className="h-6 w-6 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#003D6B]">Create New Sprint</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#003D6B] mb-2">
              Sprint Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sprint 1, Q1 Sprint, Feature Launch Sprint"
              className="w-full px-4 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all"
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-[#003D6B] mb-2">
              Sprint Goal
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What do you want to achieve in this sprint?"
              rows="3"
              className="w-full px-4 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#003D6B] mb-2">
                Start Date *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#003D6B] mb-2">
                End Date *
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-4 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all"
                required
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                'Create Sprint'
              )}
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