import { useState, useEffect } from 'react';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function EnhancedIssueModal({ issue, projectId, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    assigneeId: '',
    labels: [],
    components: [],
    storyPoints: '',
    originalEstimate: '',
    dueDate: '',
    fixVersion: '',
    affectsVersion: ''
  });

  const [assignableMembers, setAssignableMembers] = useState([]);
  const [availableLabels, setAvailableLabels] = useState([]);
  const [availableComponents, setAvailableComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    if (issue) {
      setFormData({
        title: issue.title || '',
        description: issue.description || '',
        type: issue.type || 'task',
        priority: issue.priority || 'medium',
        assigneeId: issue.assignee_id || '',
        labels: issue.labels || [],
        components: issue.components || [],
        storyPoints: issue.story_points || '',
        originalEstimate: issue.original_estimate || '',
        dueDate: issue.due_date || '',
        fixVersion: issue.fix_version || '',
        affectsVersion: issue.affects_version || ''
      });
    }

    fetchProjectData();
  }, [issue, projectId]);

  const fetchProjectData = async () => {
    try {
      const [membersRes, labelsRes, componentsRes] = await Promise.all([
        api.get(`/developer/projects/${projectId}/settings`),
        api.get(`/developer/projects/${projectId}/labels`),
        api.get(`/developer/projects/${projectId}/components`)
      ]);

      setAssignableMembers(membersRes.data.assignableMembers || []);
      setAvailableLabels(labelsRes.data.labels || []);
      setAvailableComponents(componentsRes.data.components || []);
    } catch (error) {
      console.error('Failed to fetch project data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (issue) {
        await api.put(`/developer/issues/${issue.id}`, {
          ...formData,
          assigneeId: formData.assigneeId || null
        });
      } else {
        await api.post('/developer/issues', {
          ...formData,
          projectId,
          assigneeId: formData.assigneeId || null
        });
      }

      onSaved();
      onClose();
    } catch (error) {
      console.error('Failed to save issue:', error);
      alert(error.response?.data?.error || 'Failed to save issue');
    } finally {
      setLoading(false);
    }
  };

  const toggleLabel = (label) => {
    setFormData((prev) => ({
      ...prev,
      labels: prev.labels.includes(label)
        ? prev.labels.filter((l) => l !== label)
        : [...prev.labels, label]
    }));
  };

  const toggleComponent = (component) => {
    setFormData((prev) => ({
      ...prev,
      components: prev.components.includes(component)
        ? prev.components.filter((c) => c !== component)
        : [...prev.components, component]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {issue ? `Edit Issue: ${issue.key}` : 'Create New Issue'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 px-6">
            <button
              onClick={() => setActiveTab('details')}
              type="button"
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'details'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Details
            </button>
            <button
              onClick={() => setActiveTab('planning')}
              type="button"
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'planning'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Planning
            </button>
            <button
              onClick={() => setActiveTab('time')}
              type="button"
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'time'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Time Tracking
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {/* DETAILS TAB */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="task">Task</option>
                      <option value="story">Story</option>
                      <option value="bug">Bug</option>
                      <option value="epic">Epic</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority *
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="lowest">Lowest</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="highest">Highest</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assignee
                  </label>
                  <select
                    value={formData.assigneeId}
                    onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {assignableMembers.map((member) => (
                      <option key={member.user_id} value={member.user_id}>
                        {member.full_name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Only active team developers/admins are assignable.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Labels
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableLabels.map((label) => (
                      <button
                        key={label.id}
                        type="button"
                        onClick={() => toggleLabel(label.name)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          formData.labels.includes(label.name)
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {label.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Components
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableComponents.map((component) => (
                      <button
                        key={component.id}
                        type="button"
                        onClick={() => toggleComponent(component.name)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          formData.components.includes(component.name)
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {component.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fix Version
                    </label>
                    <input
                      type="text"
                      value={formData.fixVersion}
                      onChange={(e) => setFormData({ ...formData, fixVersion: e.target.value })}
                      placeholder="e.g., v1.0.0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Affects Version
                    </label>
                    <input
                      type="text"
                      value={formData.affectsVersion}
                      onChange={(e) => setFormData({ ...formData, affectsVersion: e.target.value })}
                      placeholder="e.g., v0.9.0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PLANNING TAB */}
            {activeTab === 'planning' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Story Points
                    </label>
                    <input
                      type="number"
                      value={formData.storyPoints}
                      onChange={(e) => setFormData({ ...formData, storyPoints: e.target.value })}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Estimate effort using Fibonacci style sizing.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TIME TRACKING TAB */}
            {activeTab === 'time' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Original Estimate (minutes)
                  </label>
                  <input
                    type="number"
                    value={formData.originalEstimate}
                    onChange={(e) => setFormData({ ...formData, originalEstimate: e.target.value })}
                    min="0"
                    placeholder="e.g., 480"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {issue && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Time Spent (minutes)
                      </label>
                      <p className="text-2xl font-bold text-blue-600">
                        {issue.time_spent || 0} minutes
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Remaining Estimate (minutes)
                      </label>
                      <p className="text-2xl font-bold text-orange-600">
                        {issue.remaining_estimate || 0} minutes
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex space-x-3">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Saving...' : issue ? 'Update Issue' : 'Create Issue'}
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