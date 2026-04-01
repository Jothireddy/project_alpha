import { useState, useEffect } from 'react';
import api from '../shared/services/api';
import Button from '../shared/components/Button';

export default function ProjectManagement() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [projectMembers, setProjectMembers] = useState([]);
  const [memberProject, setMemberProject] = useState(null);

  useEffect(() => {
    fetchData();
  }, [showArchived]);

  const fetchData = async () => {
    try {
      const [projectsRes, usersRes] = await Promise.all([
        api.get(`/admin/projects?archived=${showArchived}`),
        api.get('/admin/users?status=active')
      ]);

      setProjects(projectsRes.data.projects);
      setUsers(usersRes.data.users);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectMembers = async (projectId) => {
    try {
      const response = await api.get(`/admin/projects/${projectId}/members`);
      setProjectMembers(response.data.members);
    } catch (error) {
      console.error('Failed to fetch project members:', error);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/admin/projects/${projectId}`);
      alert('Project deleted successfully');
      fetchData();
    } catch (error) {
      console.error('Failed to delete project:', error);
      alert('Failed to delete project');
    }
  };

  const handleArchiveProject = async (projectId, isArchived) => {
    try {
      await api.put(`/admin/projects/${projectId}`, { isArchived: !isArchived });
      alert(`Project ${!isArchived ? 'archived' : 'unarchived'} successfully`);
      fetchData();
    } catch (error) {
      console.error('Failed to archive/unarchive project:', error);
      alert('Failed to update project');
    }
  };

  const handleManageMembers = async (project) => {
    setMemberProject(project);
    await fetchProjectMembers(project.id);
    setShowMembersModal(true);
  };

  const handleAddMember = async (userId, role) => {
    try {
      await api.post(`/admin/projects/${memberProject.id}/members`, {
        userId,
        role
      });
      fetchProjectMembers(memberProject.id);
      fetchData(); // Refresh to update member count
    } catch (error) {
      console.error('Failed to add member:', error);
      alert(error.response?.data?.error || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Remove this member from the project?')) return;

    try {
      await api.delete(`/admin/projects/${memberProject.id}/members/${memberId}`);
      fetchProjectMembers(memberProject.id);
      fetchData(); // Refresh to update member count
    } catch (error) {
      console.error('Failed to remove member:', error);
      alert('Failed to remove member');
    }
  };

  const handleUpdateMemberRole = async (memberId, newRole) => {
    try {
      await api.put(`/admin/projects/${memberProject.id}/members/${memberId}/role`, {
        role: newRole
      });
      fetchProjectMembers(memberProject.id);
    } catch (error) {
      console.error('Failed to update role:', error);
      alert('Failed to update member role');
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
          <h1 className="text-2xl font-bold text-gray-900">Project Management</h1>
          <p className="text-gray-600 mt-1">Create and manage all projects</p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={() => setShowArchived(!showArchived)} variant="secondary">
            {showArchived ? 'Show Active' : 'Show Archived'}
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            + Create Project
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`bg-white rounded-lg shadow-md p-6 ${
              project.is_archived ? 'opacity-60' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
                  {project.is_archived && (
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                      Archived
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded inline-block">
                  {project.key}
                </p>
              </div>
            </div>

            {project.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {project.description}
              </p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-200">
              <div className="text-center">
                <button
                  onClick={() => handleManageMembers(project)}
                  className="w-full hover:bg-gray-50 rounded transition-colors"
                >
                  <p className="text-2xl font-bold text-gray-900">{project.member_count || 0}</p>
                  <p className="text-xs text-gray-500">Members</p>
                </button>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{project.issue_count || 0}</p>
                <p className="text-xs text-gray-500">Issues</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{project.sprint_count || 0}</p>
                <p className="text-xs text-gray-500">Sprints</p>
              </div>
            </div>

            {/* Metadata */}
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <div className="flex items-center justify-between">
                <span>Type:</span>
                <span className="font-medium capitalize">{project.project_type}</span>
              </div>
              {project.lead_name && (
                <div className="flex items-center justify-between">
                  <span>Lead:</span>
                  <span className="font-medium">{project.lead_name}</span>
                </div>
              )}
              {project.category && (
                <div className="flex items-center justify-between">
                  <span>Category:</span>
                  <span className="font-medium">{project.category}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span>Created:</span>
                <span className="font-medium">{new Date(project.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedProject(project)}
                className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleArchiveProject(project.id, project.is_archived)}
                className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
              >
                {project.is_archived ? 'Unarchive' : 'Archive'}
              </button>
              <button
                onClick={() => handleDeleteProject(project.id)}
                className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            {showArchived ? 'No Archived Projects' : 'No Projects Yet'}
          </h3>
          <p className="mt-2 text-gray-500">
            {showArchived ? 'All projects are active' : 'Get started by creating a new project'}
          </p>
          {!showArchived && (
            <Button onClick={() => setShowCreateModal(true)} className="mt-4">
              Create First Project
            </Button>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {(showCreateModal || selectedProject) && (
        <ProjectModal
          project={selectedProject}
          users={users}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedProject(null);
          }}
          onSaved={() => {
            setShowCreateModal(false);
            setSelectedProject(null);
            fetchData();
          }}
        />
      )}

      {/* Members Management Modal */}
      {showMembersModal && memberProject && (
        <MembersModal
          project={memberProject}
          members={projectMembers}
          users={users}
          onAddMember={handleAddMember}
          onRemoveMember={handleRemoveMember}
          onUpdateRole={handleUpdateMemberRole}
          onClose={() => setShowMembersModal(false)}
        />
      )}
    </div>
  );
}

// Project Modal Component
function ProjectModal({ project, users, onClose, onSaved }) {
  const [formData, setFormData] = useState({
    name: '',
    key: '',
    description: '',
    projectType: 'kanban',
    leadId: '',
    category: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        key: project.key || '',
        description: project.description || '',
        projectType: project.project_type || 'kanban',
        leadId: project.lead_id || '',
        category: project.category || ''
      });
    }
  }, [project]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const projectData = {
        name: formData.name,
        key: formData.key.toUpperCase(),
        description: formData.description,
        projectType: formData.projectType,
        leadId: formData.leadId || null,
        category: formData.category
      };

      if (project) {
        await api.put(`/admin/projects/${project.id}`, projectData);
        alert('Project updated successfully');
      } else {
        await api.post('/admin/projects', projectData);
        alert('Project created successfully');
      }
      onSaved();
    } catch (error) {
      console.error('Failed to save project:', error);
      alert(error.response?.data?.error || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {project ? 'Edit Project' : 'Create New Project'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Key *
                </label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) => setFormData({ ...formData, key: e.target.value.toUpperCase() })}
                  placeholder="e.g., PROJ"
                  maxLength="10"
                  pattern="[A-Z]{2,10}"
                  title="2-10 uppercase letters only"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={!!project}
                />
                <p className="text-xs text-gray-500 mt-1">2-10 uppercase letters (e.g., PROJ, ECOM)</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Type
                </label>
                <select
                  value={formData.projectType}
                  onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kanban">Kanban</option>
                  <option value="scrum">Scrum</option>
                  <option value="bug_tracking">Bug Tracking</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Web, Mobile, Internal"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project Lead
              </label>
              <select
                value={formData.leadId}
                onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No Lead</option>
                {users.filter(u => u.role === 'admin' || u.role === 'developer').map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name} ({user.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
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

// Members Modal Component
function MembersModal({ project, members, users, onAddMember, onRemoveMember, onUpdateRole, onClose }) {
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRole, setSelectedRole] = useState('member');

  const availableUsers = users.filter(
    user => !members.find(m => m.user_id === user.id)
  );

  const handleAdd = () => {
    if (!selectedUser) return;
    onAddMember(selectedUser, selectedRole);
    setSelectedUser('');
    setSelectedRole('member');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Manage Members - {project.name}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Add developers and clients to this project
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Add Member Form */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Add Member</h3>
          <div className="flex gap-3">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a user...</option>
              {availableUsers.map(user => (
                <option key={user.id} value={user.id}>
                  {user.full_name} ({user.email}) - {user.role}
                </option>
              ))}
            </select>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
            <Button onClick={handleAdd} disabled={!selectedUser}>
              Add
            </Button>
          </div>
        </div>

        {/* Current Members */}
        <div>
          <h3 className="font-medium text-gray-900 mb-3">
            Current Members ({members.length})
          </h3>
          {members.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No members yet. Add some above!</p>
          ) : (
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-lg font-medium text-gray-600">
                        {member.full_name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{member.full_name}</div>
                      <div className="text-sm text-gray-500">{member.email}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          member.user_role === 'developer' ? 'bg-blue-100 text-blue-800' :
                          member.user_role === 'client' ? 'bg-green-100 text-green-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {member.user_role}
                        </span>
                        {member.added_by_name && (
                          <span className="text-xs text-gray-400">
                            Added by {member.added_by_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <select
                      value={member.role}
                      onChange={(e) => onUpdateRole(member.id, e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                      <option value="viewer">Viewer</option>
                    </select>
                    <button
                      onClick={() => onRemoveMember(member.id)}
                      className="text-red-600 hover:text-red-700 p-2"
                      title="Remove member"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose} variant="secondary">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}