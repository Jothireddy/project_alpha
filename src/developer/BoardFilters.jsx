import { useState, useEffect } from 'react';
import api from '../shared/services/api';

export default function BoardFilters({ projectId, onFilterChange, currentFilters }) {
  const [assignableMembers, setAssignableMembers] = useState([]);
  const [labels, setLabels] = useState([]);
  const [components, setComponents] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchFilterData();
  }, [projectId]);

  const fetchFilterData = async () => {
    try {
      const [membersRes, labelsRes, componentsRes, sprintsRes] = await Promise.all([
        api.get(`/developer/projects/${projectId}/settings`),
        api.get(`/developer/projects/${projectId}/labels`),
        api.get(`/developer/projects/${projectId}/components`),
        api.get(`/developer/projects/${projectId}/sprints`)
      ]);

      setAssignableMembers(membersRes.data.assignableMembers || []);
      setLabels(labelsRes.data.labels || []);
      setComponents(componentsRes.data.components || []);
      setSprints(sprintsRes.data.sprints || []);
    } catch (error) {
      console.error('Failed to fetch filter data:', error);
    }
  };

  const handleFilterChange = (filterType, value) => {
    onFilterChange({
      ...currentFilters,
      [filterType]: value
    });
  };

  const clearFilters = () => {
    onFilterChange({});
  };

  const activeFilterCount = Object.keys(currentFilters).filter(
    (key) => currentFilters[key] && currentFilters[key] !== ''
  ).length;

  return (
    <div className="bg-white rounded-lg shadow mb-4">
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          type="button"
          className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {activeFilterCount}
            </span>
          )}
        </button>

        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            type="button"
            className="text-sm text-red-600 hover:text-red-700"
          >
            Clear All
          </button>
        )}
      </div>

      {showFilters && (
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Quick Filters
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleFilterChange('assignee', 'me')}
                type="button"
                className={`px-3 py-1 rounded-full text-sm ${
                  currentFilters.assignee === 'me'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                My Issues
              </button>
              <button
                onClick={() => handleFilterChange('assignee', 'unassigned')}
                type="button"
                className={`px-3 py-1 rounded-full text-sm ${
                  currentFilters.assignee === 'unassigned'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Unassigned
              </button>
              <button
                onClick={() => handleFilterChange('priority', 'high')}
                type="button"
                className={`px-3 py-1 rounded-full text-sm ${
                  currentFilters.priority === 'high'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                High Priority
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Sprint
            </label>
            <select
              value={currentFilters.sprintId || ''}
              onChange={(e) => handleFilterChange('sprintId', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Sprints</option>
              <option value="backlog">Backlog (No Sprint)</option>
              {sprints.map((sprint) => (
                <option key={sprint.id} value={sprint.id}>
                  {sprint.name} ({sprint.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Assignee
            </label>
            <select
              value={currentFilters.assignee || ''}
              onChange={(e) => handleFilterChange('assignee', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Assignees</option>
              <option value="unassigned">Unassigned</option>
              {assignableMembers.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.full_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={currentFilters.type || ''}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Types</option>
                <option value="task">Task</option>
                <option value="story">Story</option>
                <option value="bug">Bug</option>
                <option value="epic">Epic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={currentFilters.priority || ''}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Priorities</option>
                <option value="highest">Highest</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="lowest">Lowest</option>
              </select>
            </div>
          </div>

          {labels.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Labels
              </label>
              <div className="flex flex-wrap gap-2">
                {labels.map((label) => (
                  <button
                    key={label.id}
                    onClick={() => {
                      const currentLabels = currentFilters.labels ? currentFilters.labels.split(',') : [];
                      const newLabels = currentLabels.includes(label.name)
                        ? currentLabels.filter((l) => l !== label.name)
                        : [...currentLabels, label.name];
                      handleFilterChange('labels', newLabels.join(','));
                    }}
                    type="button"
                    className={`px-2 py-1 rounded text-xs ${
                      currentFilters.labels?.includes(label.name)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {label.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {components.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Components
              </label>
              <div className="flex flex-wrap gap-2">
                {components.map((component) => (
                  <button
                    key={component.id}
                    onClick={() => {
                      const currentComponents = currentFilters.components ? currentFilters.components.split(',') : [];
                      const newComponents = currentComponents.includes(component.name)
                        ? currentComponents.filter((c) => c !== component.name)
                        : [...currentComponents, component.name];
                      handleFilterChange('components', newComponents.join(','));
                    }}
                    type="button"
                    className={`px-2 py-1 rounded text-xs ${
                      currentFilters.components?.includes(component.name)
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {component.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}