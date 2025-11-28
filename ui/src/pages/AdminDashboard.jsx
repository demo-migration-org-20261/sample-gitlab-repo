// ui/src/pages/AdminDashboard.jsx
import { useEffect, useState } from 'react';

function AdminDashboard() {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceLogs, setDeviceLogs] = useState([]);
  const [error, setError] = useState('');

  // Devices list load
  useEffect(() => {
    async function loadDevices() {
      try {
        if (!window.desktopAPI || !window.desktopAPI.fetchDevices) {
          setError('Desktop API not available (fetchDevices).');
          return;
        }

        const result = await window.desktopAPI.fetchDevices();
        setDevices(result || []);
        setError('');
      } catch (e) {
        console.error('loadDevices error:', e);
        setError(`Error: ${e.message || String(e)}`);
      }
    }

    loadDevices();
  }, []);

  // When device selected → fetch its logs
  async function handleSelectDevice(device) {
    setSelectedDevice(device);
    setDeviceLogs([]);

    try {
      if (!window.desktopAPI || !window.desktopAPI.fetchDeviceLogs) {
        setError('Desktop API not available (fetchDeviceLogs).');
        return;
      }

      const logs = await window.desktopAPI.fetchDeviceLogs(device.deviceId);
      setDeviceLogs(logs || []);
      setError('');
    } catch (e) {
      console.error('fetchDeviceLogs error:', e);
      setError(`Error loading logs: ${e.message || String(e)}`);
    }
  }

  return (
    <div className="admin-grid">
      {/* Right column card – Organisation devices */}
      <div className="card">
        <div className="card-title-row">
          <div>
            <div className="card-title">Organisation devices</div>
            <div className="card-caption">
              All agents reporting into your organisation. Click a device to inspect logs,
              risk and network posture.
            </div>
          </div>
        </div>

        {error && (
          <div style={{ color: '#f97373', fontSize: 12, marginTop: 8 }}>
            {error}
          </div>
        )}

        {!error && devices.length === 0 && (
          <div style={{ marginTop: 12, fontSize: 12, color: '#9ca3af' }}>
            No devices registered yet. This demo backend returns a fake list.
          </div>
        )}

        {!error && devices.length > 0 && (
          <div className="device-list">
            {devices.map((d) => (
              <div
                key={d.deviceId}
                className={`device-row ${
                  selectedDevice?.deviceId === d.deviceId ? 'device-row--active' : ''
                }`}
                onClick={() => handleSelectDevice(d)}
              >
                <div className="device-row-main">
                  <div className="device-row-title">
                    {d.deviceId}{' '}
                    <span className="device-tag">{d.owner}</span>
                  </div>
                  <div className="device-row-sub">
                    {d.os} · {d.location}
                  </div>
                </div>
                <div className="device-row-meta">
                  <div className={`risk-chip risk-chip--${d.riskLevel.toLowerCase()}`}>
                    {d.riskLevel} · score {d.riskScore}
                  </div>
                  <div className="device-row-sub">
                    Last seen {d.lastSeen}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Selected device logs (simple view) */}
        {selectedDevice && (
          <div className="device-logs-panel">
            <div className="panel-title">
              Activity for {selectedDevice.deviceId}
            </div>
            <div className="panel-subtitle">
              Showing last {deviceLogs.length} events from this agent.
            </div>

            <div className="logs-table">
              <div className="logs-header">
                <span>Time</span>
                <span>Action</span>
                <span>Path</span>
              </div>
              <div className="logs-body">
                {deviceLogs.map((log, idx) => (
                  <div key={idx} className="logs-row">
                    <span>{new Date(log.time).toLocaleString()}</span>
                    <span>{log.action}</span>
                    <span className="logs-path">{log.filePath}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
