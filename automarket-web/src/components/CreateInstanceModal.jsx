import { useState } from 'react';

export default function CreateInstanceModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const result = await onCreate(name);
      // If onCreate returns the API key, show it
      if (result?.apiKey) {
        setApiKey(result.apiKey);
      } else {
        onClose();
      }
    } catch (err) {
      alert('Failed to create instance');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    alert('API key copied to clipboard!');
  };

  if (apiKey) {
    return (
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
        onClick={onClose}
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
          }}>
            {apiKey}
          </div>

          <div className="flex gap-2">
            <button
              className="btn btn-primary"
              onClick={copyToClipboard}
              style={{ flex: 1 }}
            >
              📋 Copy API Key
            </button>
            <button
              className="btn btn-secondary"
              onClick={onClose}
              style={{ flex: 1 }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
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
      onClick={onClose}
    >
      <div 
        className="card" 
        style={{ 
          width: '90%', 
          maxWidth: '400px',
          margin: '2rem',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginBottom: '1.5rem' }}>Create New Instance</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Instance Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Main PC - Warrior"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              autoFocus
            />
            <small className="text-muted">
              A friendly name to identify this instance
            </small>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Creating...
                </>
              ) : (
                'Create'
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
