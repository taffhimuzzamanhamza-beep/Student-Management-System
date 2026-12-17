import React from 'react';
import { Award, Building2, TrendingUp, Users } from 'lucide-react';

const AnalyticsView = ({ students }) => {
  if (!students.length) {
    return (
      <div className="empty-card">
        <TrendingUp size={36} />
        <h3>No data to analyze yet</h3>
        <p>Add students or adjust filters to view department and marks insights.</p>
      </div>
    );
  }

  // Group stats by department
  const deptMap = students.reduce((acc, st) => {
    const dept = st.department || 'Other';
    if (!acc[dept]) {
      acc[dept] = { count: 0, totalMarks: 0, topScore: 0 };
    }
    acc[dept].count += 1;
    acc[dept].totalMarks += st.marks;
    acc[dept].topScore = Math.max(acc[dept].topScore, st.marks);
    return acc;
  }, {});

  const deptStats = Object.entries(deptMap)
    .map(([dept, val]) => ({
      dept,
      count: val.count,
      avgMarks: (val.totalMarks / val.count).toFixed(1),
      topScore: val.topScore,
    }))
    .sort((a, b) => Number(b.avgMarks) - Number(a.avgMarks));

  const topPerformers = [...students]
    .sort((a, b) => b.marks - a.marks)
    .slice(0, 5);

  const cityMap = students.reduce((acc, st) => {
    const city = st.city || 'Unknown';
    acc[city] = (acc[city] || 0) + 1;
    return acc;
  }, {});

  const cityList = Object.entries(cityMap).sort((a, b) => b[1] - a[1]);

  return (
    <div className="analytics-grid">
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h3>Department Performance</h3>
            <p>Average marks & student count per department</p>
          </div>
          <Building2 size={20} className="muted-icon" />
        </div>

        <div className="dept-bars">
          {deptStats.map((item) => (
            <div key={item.dept} className="dept-bar-row">
              <div className="dept-bar-meta">
                <span className="dept-pill">{item.dept}</span>
                <span className="dept-subtext">
                  {item.count} {item.count === 1 ? 'student' : 'students'} • Avg{' '}
                  <strong>{item.avgMarks}%</strong>
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, Number(item.avgMarks))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h3>Top Performers</h3>
            <p>Highest scoring students in current dataset</p>
          </div>
          <Award size={20} className="muted-icon" />
        </div>

        <div className="leaderboard-list">
          {topPerformers.map((st, idx) => (
            <div key={st._id} className="leaderboard-item">
              <div className="rank-badge">#{idx + 1}</div>
              <div className="leaderboard-info">
                <strong>{st.name}</strong>
                <span>
                  {st.department} • {st.city}
                </span>
              </div>
              <div className="leaderboard-score">{st.marks}%</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card analytics-wide">
        <div className="panel-header">
          <div>
            <h3>City Distribution</h3>
            <p>Geographic spread of enrolled students</p>
          </div>
          <Users size={20} className="muted-icon" />
        </div>
        <div className="city-chips">
          {cityList.map(([city, count]) => (
            <div key={city} className="city-chip">
              <span>{city}</span>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
