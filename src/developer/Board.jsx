import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import socketService from '../shared/services/socket';
import Button from '../shared/components/Button';
import BoardFilters from './BoardFilters';
import EnhancedIssueModal from './EnhancedIssueModal';

export default function Board() {
  const { projectId, sprintId } = useParams();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [draggedIssue, setDraggedIssue] = useState(null);
  const [filters, setFilters] = useState({});
  const [boardConfig, setBoardConfig] = useState(null);

  const defaultColumns = ['To Do', 'In Progress', 'Testing', 'Done'];

  useEffect(() => {
    fetchBoard();

    socketService.joinProject(projectId);

    const refreshBoard = () => fetchBoard();

    socketService.on('issue-updated', handleIssueUpdate);
    socketService.on('issue-created', refreshBoard);
    socketService.on('issue-deleted', refreshBoard);
    socketService.on('sprint-updated', refreshBoard);

    return () => {
      socketService.off('issue-updated', handleIssueUpdate);
      socketService.off('issue-created', refreshBoard);
      socketService.off('issue-deleted', refreshBoard);
      socketService.off('sprint-updated', refreshBoard);
      socketService.leaveProject(projectId);
    };
  }, [projectId, sprintId, filters]);

  const handleIssueUpdate = (updatedIssue) => {
    setIssues((prev) =>
      prev.map((issue) => (issue.id === updatedIssue.id ? updatedIssue : issue))
    );
  };

  const fetchBoard = async () => {
    try {
      const params = new URLSearchParams();
      if (sprintId) params.append('sprintId', sprintId);

      Object.keys(filters).forEach((key) => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });

      let response;
      try {
        response = await api.get(
          `/developer/projects/${projectId}/board-filtered?${params.toString()}`
        );
        setBoardConfig(response.data.boardConfig || null);
      } catch (err) {
        response = await api.get(`/developer/projects/${projectId}/board`);
        setBoardConfig(null);
      }

      setIssues(response.data.issues || []);
    } catch (error) {
      console.error('Failed to fetch board:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (issue) => {
    setDraggedIssue(issue);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (status) => {
    if (!draggedIssue || draggedIssue.status === status) {
      setDraggedIssue(null);
      return;
    }

    try {
      const response = await api.put(`/developer/issues/${draggedIssue.id}/status`, { status });
      const updatedIssue = response.data.issue;

      setIssues((prev) =>
        prev.map((issue) => (issue.id === draggedIssue.id ? updatedIssue : issue))
      );

      setDraggedIssue(null);
    } catch (error) {
      console.error('Failed to update issue status:', error);
      alert('Failed to update issue status');
    }
  };

  const getColumnStatuses = (columnName) => {
    const cfg = boardConfig?.columns?.find((c) => c.name === columnName);
    return cfg?.statuses?.length ? cfg.statuses : [columnName];
  };

  const getIssuesByColumn = (columnName) => {
    const allowedStatuses = getColumnStatuses(columnName);
    return issues.filter((issue) => allowedStatuses.includes(issue.status));
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'bug':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'story':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'task':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'epic':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'highest':
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const columns = useMemo(() => {
    return boardConfig?.columns ? boardConfig.columns.map((c) => c.name) : defaultColumns;
  }, [boardConfig]);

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
          <h1 className="text-2xl font-bold text-gray-900">
            {sprintId ? 'Sprint Board' : 'Project Board'}
          </h1>
          <p className="text-gray-600 mt-1">
            Drag and drop issues to update status • Real-time updates enabled
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          + Create Issue
        </Button>
      </div>

      <BoardFilters
        projectId={projectId}
        currentFilters={filters}
        onFilterChange={setFilters}
      />

      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(300px, 1fr))` }}
      >
        {columns.map((column) => {
          const columnIssues = getIssuesByColumn(column);
          const columnConfig = boardConfig?.columns?.find((c) => c.name === column);
          const wipLimit = columnConfig?.wip_limit;
          const isOverLimit = wipLimit && columnIssues.length > wipLimit;

          return (
            <div
              key={column}
              className={`bg-gray-50 rounded-lg p-4 ${isOverLimit ? 'border-2 border-red-500' : ''}`}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(column)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">{column}</h3>
                <div className="flex items-center space-x-2">
                  {wipLimit && (
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        isOverLimit ? 'bg-red-100 text-red-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      Limit: {wipLimit}
                    </span>
                  )}
                  <span className="text-sm text-gray-500 bg-gray-200 px-2 py-1 rounded">
                    {columnIssues.length}
                  </span>
                </div>
              </div>

              {isOverLimit && (
                <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                  ⚠️ WIP limit exceeded!
                </div>
              )}

              <div className="space-y-3 min-h-[400px]">
                {columnIssues.map((issue) => (
                  <div
                    key={issue.id}
                    draggable
                    onDragStart={() => handleDragStart(issue)}
                    onClick={() => setSelectedIssue(issue)}
                    className={`bg-white p-3 rounded-lg shadow-sm border-l-4 cursor-move hover:shadow-md transition-shadow ${getTypeColor(
                      issue.type
                    )}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500">
                        {issue.key}
                      </span>
                      <div className="flex space-x-1">
                        <span className={`text-xs px-2 py-0.5 rounded ${getTypeColor(issue.type)}`}>
                          {issue.type}
                        </span>
                        {issue.priority !== 'low' && (
                          <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(issue.priority)}`}>
                            {issue.priority}
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">
                      {issue.title}
                    </h4>

                    {issue.labels && issue.labels.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {issue.labels.map((label, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    )}

                    {issue.story_points && (
                      <div className="mb-2">
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded font-medium">
                          {issue.story_points} pts
                        </span>
                      </div>
                    )}

                    {issue.assignee_name && (
                      <div className="flex items-center text-xs text-gray-600 mb-2">
                        <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                          <span className="text-blue-600 font-medium">
                            {issue.assignee_name.charAt(0)}
                          </span>
                        </div>
                        {issue.assignee_name}
                      </div>
                    )}

                    <div className="mt-2 flex items-center space-x-3 text-xs text-gray-500">
                      {issue.subtask_count > 0 && <span>📋 {issue.subtask_count}</span>}
                      {issue.vote_count > 0 && <span>👍 {issue.vote_count}</span>}
                      {issue.watcher_count > 0 && <span>👁️ {issue.watcher_count}</span>}
                      {issue.due_date && (
                        <span
                          className={`${
                            new Date(issue.due_date) < new Date() ? 'text-red-600 font-semibold' : ''
                          }`}
                        >
                          📅 {new Date(issue.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showCreateModal && (
        <EnhancedIssueModal
          projectId={projectId}
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            fetchBoard();
          }}
        />
      )}

      {selectedIssue && (
        <EnhancedIssueModal
          issue={selectedIssue}
          projectId={projectId}
          onClose={() => setSelectedIssue(null)}
          onSaved={() => {
            setSelectedIssue(null);
            fetchBoard();
          }}
        />
      )}
    </div>
  );
}