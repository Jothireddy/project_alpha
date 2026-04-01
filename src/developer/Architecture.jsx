import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import Button from '../shared/components/Button';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

export default function Architecture() {
  const { projectId } = useParams();
  const [mainCanvases, setMainCanvases] = useState([]);
  const [personalCanvases, setPersonalCanvases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeCanvas, setActiveCanvas] = useState(null);
  const [excalidrawAPI, setExcalidrawAPI] = useState(null);

  useEffect(() => {
    fetchCanvases();
    loadPersonalCanvases();
  }, [projectId]);

  const fetchCanvases = async () => {
    try {
      const response = await api.get(`/developer/projects/${projectId}/canvases`);
      setMainCanvases(response.data.mainCanvases);
    } catch (error) {
      console.error('Failed to fetch canvases:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPersonalCanvases = () => {
    const stored = localStorage.getItem(`personal_canvases_${projectId}`);
    if (stored) {
      setPersonalCanvases(JSON.parse(stored));
    }
  };

  const savePersonalCanvases = (canvases) => {
    localStorage.setItem(`personal_canvases_${projectId}`, JSON.stringify(canvases));
    setPersonalCanvases(canvases);
  };

  const handleOpenCanvas = async (canvas, isReadOnly = false) => {
    if (canvas.isPersonal) {
      setActiveCanvas({
        ...canvas,
        data: canvas.data || {},
        isReadOnly: false
      });
    } else {
      try {
        const response = await api.get(`/developer/projects/${projectId}/canvases/${canvas.id}`);
        setActiveCanvas({
          ...canvas,
          data: response.data.canvas?.canvas_data || {},
          isReadOnly: true
        });
      } catch (error) {
        console.error('Failed to load canvas:', error);
        alert('Failed to load canvas. Please try again.');
      }
    }
  };

  const handleSaveCanvas = () => {
    if (!activeCanvas || activeCanvas.isReadOnly) return;

    const elements = excalidrawAPI.getSceneElements();
    const appState = excalidrawAPI.getAppState();

    const updatedCanvases = personalCanvases.map(c => 
      c.id === activeCanvas.id 
        ? {
            ...c,
            data: {
              elements,
              appState: {
                viewBackgroundColor: appState.viewBackgroundColor,
                currentItemStrokeColor: appState.currentItemStrokeColor,
                currentItemBackgroundColor: appState.currentItemBackgroundColor,
              }
            },
            updated_at: new Date().toISOString()
          }
        : c
    );

    savePersonalCanvases(updatedCanvases);
    alert('Canvas saved successfully!');
  };

  const handleCopyToPersonal = async (canvas) => {
    const newName = prompt('Enter a name for your copy:', `${canvas.name} (Copy)`);
    if (!newName) return;

    try {
      const response = await api.get(`/developer/projects/${projectId}/canvases/${canvas.id}`);
      const originalData = response.data.canvas?.canvas_data || {};

      const newCanvas = {
        id: Date.now().toString(),
        name: newName,
        data: originalData,
        isPersonal: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      savePersonalCanvases([...personalCanvases, newCanvas]);
      alert('Canvas copied to your personal boards!');
    } catch (error) {
      console.error('Failed to copy canvas:', error);
      alert('Failed to copy canvas. Please try again.');
    }
  };

  const handleDeleteCanvas = (canvasId) => {
    if (!confirm('Are you sure you want to delete this canvas?')) return;

    const updatedCanvases = personalCanvases.filter(c => c.id !== canvasId);
    savePersonalCanvases(updatedCanvases);
    alert('Canvas deleted successfully!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E5F8C]"></div>
      </div>
    );
  }

  // If canvas is active, show Excalidraw editor
  if (activeCanvas) {
    return (
      <div style={{ height: "calc(100vh - 8rem)", display: "flex", flexDirection: "column" }}>
        {/* Editor Header */}
        <div className="bg-white border-b border-[#4FC3DC]/20 px-6 py-4 shadow-sm" style={{ flexShrink: 0 }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveCanvas(null)}
                className="text-[#1E5F8C] hover:text-[#003D6B] transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h2 className="text-xl font-bold text-[#003D6B]">{activeCanvas.name}</h2>
                <p className="text-sm text-[#1E5F8C]">
                  {activeCanvas.isReadOnly ? '🔒 View Only - Official Architecture' : '✏️ Editable - Personal Board'}
                </p>
              </div>
            </div>
            {!activeCanvas.isReadOnly && (
              <Button onClick={handleSaveCanvas}>
                <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Canvas
              </Button>
            )}
          </div>
        </div>

        {/* Excalidraw Editor - Fixed Height Container */}
        <div style={{ height: "100%", width: "100%", flex: 1 }}>
          <Excalidraw
            excalidrawAPI={(api) => setExcalidrawAPI(api)}
            initialData={{
              elements: activeCanvas.data?.elements || [],
              appState: activeCanvas.data?.appState || {},
            }}
            viewModeEnabled={activeCanvas.isReadOnly}
            zenModeEnabled={false}
            gridModeEnabled={true}
          />
        </div>
      </div>
    );
  }

  // Main architecture listing view
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#003D6B]">Architecture & Design</h1>
        <p className="text-[#1E5F8C] mt-1">System architecture and design collaboration workspace</p>
      </div>

      {/* Main Architectures (Official) */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20 mb-8">
        <div className="px-6 py-4 border-b border-[#4FC3DC]/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#003D6B] flex items-center">
                <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                Main Architectures (Official)
              </h2>
              <p className="text-sm text-[#1E5F8C] mt-1">Official project architecture - View only for team members</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          {mainCanvases.length === 0 ? (
            <div className="text-center py-16 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-xl">
              <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-4">
                <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-[#1E5F8C] text-lg">No official architecture created yet</p>
              <p className="text-sm text-[#1E5F8C]/70 mt-1">Only project admins can create main architectures</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mainCanvases.map((canvas) => (
                <div
                  key={canvas.id}
                  className="p-5 border-2 border-[#4FC3DC]/40 rounded-xl hover:border-[#4FC3DC] hover:shadow-lg transition-all bg-gradient-to-br from-[#4FC3DC]/5 to-[#1E5F8C]/5"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs font-bold text-white bg-gradient-to-r from-[#003D6B] to-[#1E5F8C] px-3 py-1 rounded-full">
                      OFFICIAL
                    </span>
                    <span className="text-xs font-medium text-[#1E5F8C] bg-[#E8F4F8] px-2 py-1 rounded-full flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      View Only
                    </span>
                  </div>
                  <h3 className="font-bold text-[#003D6B] mb-2 text-lg">
                    {canvas.name}
                  </h3>
                  <p className="text-sm text-[#1E5F8C] mb-4">
                    Created by {canvas.owner_name}
                  </p>
                  <div className="flex space-x-2">
                    <Button 
                      onClick={() => handleOpenCanvas(canvas, true)} 
                      variant="primary" 
                      className="flex-1 text-sm"
                    >
                      <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </Button>
                    <Button 
                      onClick={() => handleCopyToPersonal(canvas)} 
                      variant="secondary" 
                      className="flex-1 text-sm"
                    >
                      <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </Button>
                  </div>
                  <p className="text-xs text-[#1E5F8C]/60 mt-3">
                    Last updated: {new Date(canvas.updated_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Personal Boards */}
      <div className="bg-white rounded-xl shadow-lg border border-[#4FC3DC]/20">
        <div className="px-6 py-4 border-b border-[#4FC3DC]/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#003D6B] flex items-center">
                <svg className="w-6 h-6 mr-2 text-[#4FC3DC]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                My Personal Boards
              </h2>
              <p className="text-sm text-[#1E5F8C] mt-1">Your private workspace for designs and experiments (stored locally)</p>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              New Personal Board
            </Button>
          </div>
        </div>
        <div className="p-6">
          {personalCanvases.length === 0 ? (
            <div className="text-center py-16 bg-gradient-to-br from-[#F5FAFE] to-[#E8F4F8] rounded-xl">
              <div className="mx-auto h-20 w-20 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mb-4">
                <svg className="h-10 w-10 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <p className="text-[#1E5F8C] text-lg">No personal boards yet</p>
              <p className="text-sm text-[#1E5F8C]/70 mt-1 mb-4">Create your first board to start designing</p>
              <Button onClick={() => setShowCreateModal(true)}>
                <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Your First Board
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {personalCanvases.map((canvas) => (
                <div
                  key={canvas.id}
                  className="p-5 border-2 border-[#4FC3DC]/30 rounded-xl hover:border-[#4FC3DC] hover:shadow-lg transition-all bg-white"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs font-bold text-[#1E5F8C] bg-[#E8F4F8] px-3 py-1 rounded-full">
                      MY BOARD
                    </span>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Editable
                    </span>
                  </div>
                  <h3 className="font-bold text-[#003D6B] mb-4 text-lg">
                    {canvas.name}
                  </h3>
                  <div className="flex space-x-2 mb-3">
                    <Button 
                      onClick={() => handleOpenCanvas(canvas, false)} 
                      variant="primary" 
                      className="flex-1 text-sm"
                    >
                      <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Edit
                    </Button>
                    <Button 
                      onClick={() => handleDeleteCanvas(canvas.id)} 
                      variant="danger" 
                      className="px-3 text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                  <p className="text-xs text-[#1E5F8C]/60">
                    Last edited: {new Date(canvas.updated_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateCanvasModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(newCanvas) => {
            savePersonalCanvases([...personalCanvases, newCanvas]);
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

function CreateCanvasModal({ onClose, onCreated }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const newCanvas = {
      id: Date.now().toString(),
      name,
      data: {},
      isPersonal: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    onCreated(newCanvas);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 border border-[#4FC3DC]/20">
        <div className="flex items-center mb-6">
          <div className="h-12 w-12 bg-gradient-to-br from-[#4FC3DC]/20 to-[#1E5F8C]/20 rounded-full flex items-center justify-center mr-4">
            <svg className="h-6 w-6 text-[#1E5F8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#003D6B]">Create Personal Board</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#003D6B] mb-2">
              Board Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Payment Flow Design, API Architecture Ideas"
              className="w-full px-4 py-2.5 border border-[#4FC3DC]/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4FC3DC] transition-all"
              required
            />
          </div>

          <div className="bg-gradient-to-r from-[#4FC3DC]/10 to-[#1E5F8C]/10 border-l-4 border-[#4FC3DC] rounded-r-lg p-4 mb-6">
            <p className="text-sm text-[#003D6B]">
              💡 This board is stored locally in your browser. It's your private workspace for experimenting with designs!
            </p>
          </div>

          <div className="flex space-x-3">
            <Button type="submit" className="flex-1">
              Create Board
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