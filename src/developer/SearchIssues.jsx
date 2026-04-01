import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function SearchIssues({ projectId }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [savedFilters, setSavedFilters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSaveFilter, setShowSaveFilter] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  const [advancedFilters, setAdvancedFilters] = useState({
    status: '',
    assignee: '',
    priority: '',
    type: '',
    createdAfter: '',
    createdBefore: ''
  });

  useEffect(() => {
    fetchSavedFilters();
  }, [projectId]);

  const fetchSavedFilters = async () => {
    try {
      const response = await api.get(`/developer/projects/${projectId}/saved-filters`);
      setSavedFilters(response.data.filters);
    } catch (error) {
      console.error('Failed to fetch saved filters:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        projectId,
        query: searchQuery,
        ...advancedFilters
      });

      const response = await api.get(`/developer/search?${params}`);
      setResults(response.data.issues);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFilter = async () => {
    try {
      await api.post('/developer/saved-filters', {
        projectId,
        name: filterName,
        filterCriteria: {
          query: searchQuery,
          ...advancedFilters
        },
        isPublic
      });

      alert('Filter saved successfully!');
      setShowSaveFilter(false);
      setFilterName('');
      fetchSavedFilters();
    } catch (error) {
      console.error('Failed to save filter:', error);
      alert('Failed to save filter');
    }
  };

  const loadSavedFilter = (filter) => {
    const criteria = filter.filter_criteria;
    setSearchQuery(criteria.query || '');
    setAdvancedFilters({
      status: criteria.status || '',
      assignee: criteria.assignee || '',
      priority: criteria.priority || '',
      type: criteria.type || '',
      createdAfter: criteria.createdAfter || '',
      createdBefore: criteria.createdBefore || ''
    });
    handleSearch();
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'bug': return 'bg-red-100 text-red-800';
      case 'story': return 'bg-green-100 text-green-800';
      case 'task': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'highest':
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Search Issues</h1>
        <p className="text-gray-600 mt-1">Search and filter issues across the project</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <div className="flex space-x-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search by title, description, or issue key..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <h3 className="font-semibold text-gray-900 mb-3">Advanced Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <select
              value={advancedFilters.status}
              onChange={(e) => setAdvancedFilters({ ...advancedFilters, status: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Testing">Testing</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Priority</label>
            <select
              value={advancedFilters.priority}
              onChange={(e) => setAdvancedFilters({ ...advancedFilters, priority: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              <option value="highest">Highest</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="lowest">Lowest</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
            <select
              value={advancedFilters.type}
              onChange={(e) => setAdvancedFilters({ ...advancedFilters, type: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All</option>
              <option value="task">Task</option>
              <option value="story">Story</option>
              <option value="bug">Bug</option>
              <option value="epic">Epic</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Created After</label>
            <input
              type="date"
              value={advancedFilters.createdAfter}
              onChange={(e) => setAdvancedFilters({ ...advancedFilters, createdAfter: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Created Before</label>
            <input
              type="date"
              value={advancedFilters.createdBefore}
              onChange={(e) => setAdvancedFilters({ ...advancedFilters, createdBefore: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end">
            <Button onClick={() => setShowSaveFilter(true)} variant="secondary" className="w-full">
              💾 Save Filter
            </Button>
          </div>
        </div>
      </div>

      {/* Saved Filters */}
      {savedFilters.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-3">Saved Filters</h3>
          <div className="flex flex-wrap gap-2">
            {savedFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => loadSavedFilter(filter)}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm flex items-center space-x-2"
              >
                <span>{filter.name}</span>
                {filter.is_public && (
                  <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">Public</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">
            Results {results.length > 0 && `(${results.length})`}
          </h3>
        </div>
        <div className="p-6">
          {results.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {loading ? 'Searching...' : 'No results. Try searching above.'}
            </p>
          ) : (
            <div className="space-y-3">
              {results.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => navigate(`/developer/issues/${issue.id}`)}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs font-semibold text-gray-500">{issue.key}</span>
                        <span className={`text-xs px-2 py-0.5 rounded ${getTypeColor(issue.type)}`}>
                          {issue.type}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(issue.priority)}`}>
                          {issue.priority}
                        </span>
                        {issue.labels?.map((label) => (
                          <span key={label} className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                            {label}
                          </span>
                        ))}
                      </div>
                      <h4 className="font-medium text-gray-900">{issue.title}</h4>
                      {issue.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {issue.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-2">
                        <span>Project: {issue.project_name}</span>
                        {issue.assignee_name && <span>Assignee: {issue.assignee_name}</span>}
                        <span>Created: {new Date(issue.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      issue.status === 'To Do' ? 'bg-gray-100 text-gray-800' :
                      issue.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                      issue.status === 'Testing' ? 'bg-yellow-100 text-yellow-800' :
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

      {/* Save Filter Modal */}
      {showSaveFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Save Filter</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Filter Name *
              </label>
              <input
                type="text"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="e.g., High Priority Bugs"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">
                  Make this filter public (visible to all team members)
                </span>
              </label>
            </div>
            <div className="flex space-x-3">
              <Button onClick={handleSaveFilter} className="flex-1">
                Save Filter
              </Button>
              <Button onClick={() => setShowSaveFilter(false)} variant="secondary" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}