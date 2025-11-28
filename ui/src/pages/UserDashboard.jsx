// ui/src/pages/UserDashboard.jsx

function UserDashboard() {
  return (
    <div className="card user-card">
      <div className="card-title-row">
        <div>
          <div className="card-title">Your recent alerts</div>
          <div className="card-caption">
            High-risk actions and blocked items will show here. Detailed logs are only
            visible to your security admin.
          </div>
        </div>
      </div>

      <div className="user-placeholder">
        No recent alerts. Continue working normally – risky actions (USB copy, large zip
        exports, unsafe Wi-Fi) will be flagged here.
      </div>
    </div>
  );
}

export default UserDashboard;
