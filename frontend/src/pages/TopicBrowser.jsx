import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Layers, GraduationCap } from 'lucide-react';

const TopicBrowser = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get('http://localhost:3000/topics');
        setTopics(res.data);
      } catch (err) {
        console.error('Failed to load topics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '12px', borderRadius: '12px' }}>
          <Layers color="var(--primary)" size={28} />
        </div>
        <div>
          <h1>Topic Browser</h1>
          <p>Select a topic below to start your study session.</p>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading topics...</div>
      ) : (
        <div className="grid-3">
          {topics.map(topic => (
            <div 
              key={topic.TOPIC_ID} 
              className="glass-panel topic-card"
              onClick={() => navigate(`/study/${topic.TOPIC_ID}`)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{topic.TOPIC_NAME}</h2>
                  <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.2)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.4)' }}>
                    {topic.SUBJECT}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Created by: <span style={{ color: 'var(--text-primary)' }}>{topic.CREATED_BY_USERNAME}</span></p>
              </div>
              
              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <GraduationCap size={18} />
                  <span style={{ fontWeight: 600 }}>{topic.FLASHCARD_COUNT} Cards</span>
                </div>
                <button className="btn" style={{ padding: '6px 16px', fontSize: '0.85rem' }}>Study</button>
              </div>
            </div>
          ))}
          {topics.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', background: 'var(--surface-color)', borderRadius: '12px' }}>
              No topics found. Please ask an admin to add some.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TopicBrowser;
