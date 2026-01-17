import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI, controlAPI } from '../services/api';
import InstanceCard from '../components/InstanceCard';
import CreateInstanceModal from '../components/CreateInstanceModal';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [newApiKey, setNewApiKey] = useState(null);
  const [error, setError] = useState('');

  const loadInstances = async () => {
    try {
      const data = await authAPI.getInstances();
      console.log('API response:', data);
      console.log('Instances:', data.instances);
      setInstances(data.instances || []);
      setError('');
    } catch (err) {
      setError('Failed to load instances');
      console.error('Load instances error:', err);
      setInstances([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstances();
    // Refresh instances every 5 seconds
    const interval = setInterval(loadInstances, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateInstance = async (name) => {
    try {
      const result = await authAPI.createInstance(name);
      setShowCreateModal(false);
      await loadInstances();
      
      // Show the API key in a modal
      if (result.apiKey) {
        setNewApiKey(result.apiKey);
        setShowApiKeyModal(true);
      }
    } catch (err) {
      setError('Failed to create instance');
      console.error(err);
    }
  };

  const handleDeleteInstance = async (instanceId) => {
    if (!confirm('Are you sure you want to delete this instance?')) {
      return;
    }

    try {
      await authAPI.deleteInstance(instanceId);
      await loadInstances();
    } catch (err) {
      setError('Failed to delete instance');
      console.error(err);
    }
  };

  return (
    <div>
      {/* Navbar */}
      <div className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">AutoMarket</div>
          <div className="navbar-nav">
            <span className="text-muted">Welcome, {user?.username}</span>
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="flex-between mb-3">
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Instances
            </h1>
            <p className="text-muted">
              Manage your AutoMarket plugin instances
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            + New Instance
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center" style={{ padding: '3rem' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <p className="text-muted mt-2">Loading instances...</p>
          </div>
        ) : instances.length === 0 ? (
          <div className="card text-center" style={{ padding: '3rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>No instances yet</h3>
            <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
              Create your first instance to get started
            </p>
            <button
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              Create Instance
            </button>
          </div>
        ) : (
          <div className="grid grid-2">
            {instances.map((instance) => (
              <InstanceCard
                key={instance.instanceId}
                instance={instance}
                onDelete={() => handleDeleteInstance(instance.instanceId)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Instance Modal */}
      {showCreateModal && (
        <CreateInstanceModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateInstance}
        />
      )}

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={() => setShowApiKeyModal(false)}
        >
          <div 
            className="card" 
            style={{ 
              width: '90%', 
              maxWidth: '500px',
              margin: '2rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: '1rem' }}>Instance Created!</h2>
            
            <div className="alert alert-success">
              Your instance has been created successfully.
            </div>

            <p className="text-muted mb-2">
              Copy this API key and add it to your plugin configuration. 
              You won't be able to see it again!
            </p>

            <div style={{
              background: 'var(--bg-tertiary)',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              fontFamily: 'monospace',
              wordBreak: 'break-all',
              fontSize: '0.875rem',
              userSelect: 'all',
              cursor: 'text',
            }}>
              {newApiKey}
            </div>

            <div className="flex gap-2">
              <button
                className="btn btn-primary"
                onClick={() => {
                  navigator.clipboard.writeText(newApiKey);
                  alert('API key copied to clipboard!');
                }}
                style={{ flex: 1 }}
              >
                📋 Copy API Key
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowApiKeyModal(false)}
                style={{ flex: 1 }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
