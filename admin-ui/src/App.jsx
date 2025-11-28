// ui/src/App.jsx
import { useState, useEffect, useMemo } from 'react';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import './index.css';

function App() {
  const [role, setRole] = useState('user');
  const [riskSummary, setRiskSummary] = useState(null);
  const [zipAlert, setZipAlert] = useState(null);
  const deviceId = 'XE-GGN-IT-04055';

  useEffect(() => {
    if (window.desktopAPI?.getRiskSummary) {
      window.desktopAPI.getRiskSummary().then(setRiskSummary);
    } else {
      setRiskSummary({ level: 'Low', score: 10 });
    }

    if (window.desktopAPI?.onZipBlocked) {
      window.desktopAPI.onZipBlocked(({ filePath }) => {
        setZipAlert(`Compression blocked for protected file: ${filePath}`);
      });
    }
  }, []);

  // আগের riskConfig useMemo etc 그대로...

  return (
    <div className="app-shell">
      {/* উপরের header অংশ আগের মতই */}

      {/* Zip alert থাকলে উপরে ছোট banner দেখাই */}
      {zipAlert && (
        <div
          style={{
            margin: '8px 16px 0',
            padding: '8px 12px',
            borderRadius: 8,
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(248,113,113,0.8)',
            fontSize: 12,
            color: '#b91c1c',
          }}
        >
          {zipAlert}
        </div>
      )}

      {/* বাকি main layout আগের মতই */}
      {/* ... */}
    </div>
  );
}

export default App;
