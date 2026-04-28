import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { BookOpen, User, LogOut, Code, LayoutDashboard } from 'lucide-react';

import Login from './pages/Login';
import TopicBrowser from './pages/TopicBrowser';
import StudyPage from './pages/StudyPage';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('vocab_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('vocab_user');
    setUser(null);
  };

  const TopNav = () => (
    <header className="glass-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '12px' }}>
          <BookOpen color="white" size={24} />
        </div>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'white' }}>VocabFlash</h2>
      </div>
      
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <nav style={{ display: 'flex', gap: '15px' }}>
            <a href="/topics" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Topics</a>
            {user.ROLE === 'student' && (
              <a href="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Dashboard</a>
            )}
            {user.ROLE === 'admin' && (
              <a href="/admin" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Admin Panel</a>
            )}
          </nav>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderLeft: '1px solid var(--border)', paddingLeft: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={16} color="var(--primary)" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.USERNAME}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
              <LogOut size={14} /> Exit
            </button>
          </div>
        </div>
      )}
    </header>
  );

  return (
    <Router>
      <TopNav />
      <main style={{ flexGrow: 1, position: 'relative' }}>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/topics" /> : <Login setUser={setUser} />} />
          <Route path="/topics" element={user ? <TopicBrowser /> : <Navigate to="/" />} />
          <Route path="/study/:topicId" element={user ? <StudyPage user={user} /> : <Navigate to="/" />} />
          <Route path="/dashboard" element={user && user.ROLE === 'student' ? <Dashboard user={user} /> : <Navigate to="/" />} />
          <Route path="/admin" element={user && user.ROLE === 'admin' ? <AdminPanel user={user} /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
