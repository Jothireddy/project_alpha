import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';
import EnhancedIssueModal from './EnhancedIssueModal';

export default function Backlog() {
  const { projectId } = useParams();
  const [backlogIssues, setBacklogIssues] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const fetchData = async () => {
    try {
      const [backlogRes, sprintsRes] = await Promise.all([
        api.get(`/developer/projects/${projectId}/backlog`),
        api.get(`/developer/projects/${projectId}/sprints`)
      ]);

      setBacklogIssues(backlogRes.data.issues);
      setSprints(sprintsRes.data.sprints);
    } catch (error) {
      console.error('Failed to fetch backlog:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleIssueSelection = (issueId) => {
    if (selectedIssues.includes(issueId)) {
      setSelectedIssues(selectedIssues.filter(id => id !== issueId));
    } else {
      setSelectedIssues([...selectedIssues, issueId]);
    }
  };

  const moveToSprint = async (sprintId) => {
    if (selectedIssues.length === 0) {
      alert('Please select issues first');
      return;
    }

    try {
      await api.post(`/developer/sprints/${sprintId}/move-issues`, {
        issueIds: selectedIssues
      });

      alert(`${selectedIssues.length} issues moved to sprint!`);
      setSelectedIssues([]);
      fetchData();
    } catch (error) {
      console.error('Failed to move issues:', error);
      alert('Failed to move issues');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'bug': return 'bg-red-100 text-red-800';
      case 'story': return 'bg-green-100 text-green-800';
      case 'task': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Backlog</h1>
          <p className="text-gray-600 mt-1">
            Unscheduled issues • Drag to sprints or select and move
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          + Create Issue
        </Button>
      </div>

      {/* Bulk Actions */}
      {selectedIssues.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              {selectedIssues.length} issue{selectedIssues.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-blue-800">Move to sprint:</span>
              {sprints.filter(s => s.status === 'active' || s.status === 'planned').map((sprint) => (
                <button
                  key={sprint.id}
                  onClick={() => moveToSprint(sprint.id)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  {sprint.name}
                </button>
              ))}
              <button
                onClick={() => setSelectedIssues([])}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Backlog Issues */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">
            Backlog Issues ({backlogIssues.length})
          </h2>
        </div>
        <div className="p-6">
          {backlogIssues.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-gray-500 mt-2">Backlog is empty</p>
              <Button onClick={() => setShowCreateModal(true)} className="mt-4">
                Create First Issue
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {backlogIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedIssues.includes(issue.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => toggleIssueSelection(issue.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedIssues.includes(issue.id)}
                        onChange={() => toggleIssueSelection(issue.id)}
                        className="mt-1"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-xs font-semibold text-gray-500">{issue.key}</span>
                          <span className={`text-xs px-2 py-0.5 rounded ${getTypeColor(issue.type)}`}>
                            {issue.type}
                          </span>
                          {issue.priority !== 'low' && (
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              issue.priority === 'high' || issue.priority === 'highest'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {issue.priority}
                            </span>
                          )}
                          {issue.story_points && (
                            <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                              {issue.story_points} pts
                            </span>
                          )}
                        </div>
                        <h4 className="font-medium text-gray-900">{issue.title}</h4>
                        {issue.assignee_name && (
                          <p className="text-xs text-gray-500 mt-1">
                            Assigned to: {issue.assignee_name}
                          </p>
                        )}
                        {issue.subtask_count > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {issue.subtask_count} subtask{issue.subtask_count > 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Issue Modal */}
      {showCreateModal && (
        <EnhancedIssueModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}