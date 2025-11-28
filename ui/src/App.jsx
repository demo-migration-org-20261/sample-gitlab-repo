// ui/src/App.jsx
import { useState, useEffect, useMemo } from 'react';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import './index.css';

function App() {
  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [riskSummary, setRiskSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const deviceId = 'XE-GGN-IT-04055'; // later backend/OS theke asbe

  useEffect(() => {
    async function loadSummary() {
      try {
        // 1) Try backend API (backend-ready)
        const res = await fetch('/api/device-summary', { method: 'GET' });
        if (res.ok) {
          const data = await res.json();
          setRiskSummary(data);
          setSummaryLoading(false);
          return;
        }
      } catch (e) {
        // ignore, fallback use korbo
      }

      // 2) Fallback – Electron preload API (existing)
      if (window.desktopAPI?.getRiskSummary) {
        window.desktopAPI
          .getRiskSummary()
          .then((data) => {
            setRiskSummary(data);
            setSummaryLoading(false);
          })
          .catch(() => {
            setRiskSummary({ level: 'Low', score: 10 });
            setSummaryLoading(false);
          });
      } else {
        // 3) Last fallback – static
        setRiskSummary({ level: 'Low', score: 10 });
        setSummaryLoading(false);
      }
    }

    loadSummary();
  }, []);

  const riskConfig = useMemo(() => {
    const level = riskSummary?.level || 'Low';
    const score = riskSummary?.score ?? 0;

    let width = '25%';
    let label = 'Low';
    let dotClass = 'risk-dot risk-dot--low';

    if (level === 'Medium') {
      width = '55%';
      label = 'Medium';
      dotClass = 'risk-dot risk-dot--medium';
    } else if (level === 'High') {
      width = '85%';
      label = 'High';
      dotClass = 'risk-dot risk-dot--high';
    }

    return { width, label, dotClass, score };
  }, [riskSummary]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-wrap">
          <span className="app-logo-dot" />
          <div>
            <div className="app-title">Secure Desktop Agent</div>
            <div className="app-subtitle">
              Cross-platform project data guard for Mac &amp; Windows
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="app-subtitle">Device ID: {deviceId}</div>

          <div className="role-toggle">
            <button
              className={`role-button ${role === 'user' ? 'role-button--active' : ''}`}
              onClick={() => setRole('user')}
            >
              User View
            </button>
            <button
              className={`role-button ${role === 'admin' ? 'role-button--active' : ''}`}
              onClick={() => setRole('admin')}
            >
              Admin View
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* LEFT COLUMN – summary + description */}
        <section>
          {role === 'admin' ? (
            <>
              <div className="card">
                <div className="card-title-row">
                  <div>
                    <div className="card-title">Behaviour Risk Summary</div>
                    <div className="card-caption">
                      Lightweight rule-based scoring for this device
                    </div>
                  </div>

                  <div className="risk-pill">
                    {summaryLoading ? (
                      <span>Loading…</span>
                    ) : (
                      <>
                        <span className={riskConfig.dotClass} />
                        <span>{riskConfig.label} risk</span>
                        <span>· score {riskConfig.score}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="risk-meter">
                  <div className="risk-progress-track">
                    <div
                      className="risk-progress-bar"
                      style={{ '--risk-width': riskConfig.width }}
                    />
                  </div>
                  <div className="risk-legend">
                    <span>0–20 Low</span>
                    <span>21–40 Medium</span>
                    <span>41+ High</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div className="panel">
                  <div className="panel-title">Prototype scope</div>
                  <div className="panel-subtitle">
                    Monitors sensitive folders, USB usage and archive creation, with a clean
                    split between Admin and end-user experience. Organisation-wide view is
                    available only to admins.
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="card">
                <div className="card-title-row">
                  <div>
                    <div className="card-title">Device protection overview</div>
                    <div className="card-caption">
                      Your work folders are being monitored by your security team.
                    </div>
                  </div>
                  <div className="user-protected-pill">
                    <span className="user-protected-dot" />
                    <span>Protected</span>
                  </div>
                </div>

                <div className="user-info-text">
                  Security policies, risk scores and detailed logs are managed by your IT /
                  Security admin. You can see alerts but cannot change protection rules.
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div className="panel">
                  <div className="panel-title">What this agent does</div>
                  <div className="panel-subtitle">
                    Watches sensitive project folders, USB usage and archive creation. Blocks or
                    logs risky actions and prevents unsafe Wi-Fi / phishing-style connections as
                    per your organisation’s policy.
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* RIGHT COLUMN – per-role dashboards */}
        <section>{role === 'admin' ? <AdminDashboard /> : <UserDashboard />}</section>
      </main>
    </div>
  );
}

export default App;
