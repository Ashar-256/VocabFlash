import { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, Trophy, Clock, XCircle } from 'lucide-react';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/reports/mastered/${user.USER_ID}`);
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user.USER_ID]);

  if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>Loading dashboard...</div>;

  const mastered = stats?.MASTERED_COUNT || 0;
  const inProgress = stats?.IN_PROGRESS_COUNT || 0;
  const notStarted = stats?.NOT_STARTED_COUNT || 0;
  const total = mastered + inProgress + notStarted;
  const progressPercent = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '12px', borderRadius: '12px' }}>
          <Target color="var(--primary)" size={28} />
        </div>
        <div>
          <h1>Your Progress Dashboard</h1>
          <p>Track your vocabulary mastery across all topics.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '30px', padding: '40px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>{progressPercent}% Mastery</h2>
        <div style={{ width: '100%', height: '12px', background: 'var(--surface-color)', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(to right, #3b82f6, #10b981)', transition: 'width 1s ease-out' }}></div>
        </div>
        <p style={{ marginTop: '15px', color: 'var(--text-secondary)' }}>You've mastered {mastered} out of {total} words.</p>
      </div>

      <div className="grid-3">
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '20px', borderRadius: '16px' }}>
            <Trophy color="var(--success)" size={32} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>{mastered}</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Mastered</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '20px', borderRadius: '16px' }}>
            <Clock color="#f59e0b" size={32} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#f59e0b' }}>{inProgress}</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>In Progress</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '20px', borderRadius: '16px' }}>
            <XCircle color="var(--danger)" size={32} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--danger)' }}>{notStarted}</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Not Started</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
