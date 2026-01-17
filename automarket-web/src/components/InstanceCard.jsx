import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { controlAPI } from '../services/api';

export default function InstanceCard({ instance, onDelete }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 3000);
    return () => clearInterval(interval);
  }, [instance.instanceId]);

  const loadStatus = async () => {
    try {
      const data = await controlAPI.getStatus(instance.instanceId);
      setStatus(data);
    } catch (err) {
      console.error('Failed to load status:', err);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      await controlAPI.start(instance.instanceId);
      setTimeout(loadStatus, 1000);
    } catch (err) {
      console.error('Failed to start:', err);
      alert('Failed to send start command');
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      await controlAPI.stop(instance.instanceId);
      setTimeout(loadStatus, 1000);
    } catch (err) {
      console.error('Failed to stop:', err);
      alert('Failed to send stop command');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    if (instance.status === 'offline') {
      return <span className="status-badge status-offline">● Offline</span>;
    }
    if (status?.isRunning) {
      return <span className="status-badge status-running">● Running</span>;
    }
    if (status?.isIdle) {
      return <span className="status-badge status-idle">● Idle</span>;
    }
    return <span className="status-badge status-online">● Online</span>;
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{instance.name}</h3>
          <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {instance.lastSeen 
              ? `Last seen: ${new Date(instance.lastSeen).toLocaleString()}`
              : 'Never connected'}
          </p>
        </div>
        {getStatusBadge()}
      </div>

      {status && status.status !== 'unknown' && (
        <div style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
          <div className="flex" style={{ gap: '2rem', fontSize: '0.875rem' }}>
            <div>
              <span className="text-muted">Phase:</span>{' '}
              <strong>{status.phase || 'N/A'}</strong>
            </div>
            {status.currentTime && (
              <div>
                <span className="text-muted">Time:</span>{' '}
                <strong>{status.currentTime}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          className="btn btn-success"
          onClick={handleStart}
          disabled={loading || status?.isRunning}
          style={{ flex: 1 }}
        >
          {loading ? <div className="spinner"></div> : '▶ Start'}
        </button>
        <button
          className="btn btn-danger"
          onClick={handleStop}
          disabled={loading || !status?.isRunning}
          style={{ flex: 1 }}
        >
          {loading ? <div className="spinner"></div> : '■ Stop'}
        </button>
        <button
          className="btn btn-primary"
          onClick={() => navigate(`/instance/${instance.instanceId}`)}
          style={{ flex: 1 }}
        >
          Details →
        </button>
      </div>

      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
        <button
          className="btn btn-secondary"
          onClick={onDelete}
          style={{ fontSize: '0.875rem' }}
        >
          Delete Instance
        </button>
      </div>
    </div>
  );
}
