import { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Plus, BookOpen, Layers } from 'lucide-react';

const AdminPanel = ({ user }) => {
  const [topics, setTopics] = useState([]);
  
  // Flashcard Form State
  const [topicId, setTopicId] = useState('');
  const [term, setTerm] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('Noun');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [synonyms, setSynonyms] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const [studentProgress, setStudentProgress] = useState([]);

  useEffect(() => {
    fetchTopics();
    fetchStudentProgress();
  }, []);

  const fetchStudentProgress = async () => {
    try {
      const res = await axios.get('http://localhost:3000/reports/student-topics');
      setStudentProgress(res.data);
    } catch (err) {
      console.error('Error fetching student progress', err);
    }
  };

  const fetchTopics = async () => {
    try {
      const res = await axios.get('http://localhost:3000/topics');
      setTopics(res.data);
      if (res.data.length > 0 && !topicId) {
        setTopicId(res.data[0].TOPIC_ID);
      }
    } catch (err) {
      console.error('Error fetching topics', err);
    }
  };

  const handleAddFlashcard = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: 'Adding flashcard...', type: 'info' });
    try {
      await axios.post('http://localhost:3000/flashcards', {
        topic_id: topicId,
        term,
        part_of_speech: partOfSpeech,
        definition,
        example,
        synonyms,
        difficulty
      });
      setStatusMsg({ text: 'Flashcard added successfully!', type: 'success' });
      // Reset form fields mostly
      setTerm('');
      setDefinition('');
      setExample('');
      setSynonyms('');
    } catch (err) {
      setStatusMsg({ text: err.response?.data?.error || 'Failed to add flashcard', type: 'error' });
    }
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '12px', borderRadius: '12px' }}>
          <Settings color="var(--primary)" size={28} />
        </div>
        <div>
          <h1>Admin Control Panel</h1>
          <p>Manage topics and add new flashcards to the global database.</p>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        
        {/* Left Col: Topics List */}
        <div className="glass-panel" style={{ alignSelf: 'start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Layers color="var(--primary)" />
            <h2 style={{ margin: 0 }}>Available Topics</h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {topics.map(t => (
              <div key={t.TOPIC_ID} style={{ padding: '15px', background: 'var(--surface-hover)', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                <div style={{ fontWeight: 600 }}>{t.TOPIC_NAME}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.FLASHCARD_COUNT} cards | {t.SUBJECT}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Add Flashcard Form */}
        <div className="glass-panel" style={{ alignSelf: 'start' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Plus color="var(--success)" />
            <h2 style={{ margin: 0 }}>Add New Flashcard</h2>
          </div>

          {statusMsg.text && (
            <div style={{ 
              padding: '12px', 
              borderRadius: '8px', 
              marginBottom: '20px', 
              background: statusMsg.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
              color: statusMsg.type === 'error' ? 'var(--danger)' : 'var(--success)',
              border: `1px solid ${statusMsg.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
            }}>
              {statusMsg.text}
            </div>
          )}
          
          <form onSubmit={handleAddFlashcard}>
            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Select Topic</label>
              <select 
                className="input-field" 
                value={topicId} 
                onChange={(e) => setTopicId(e.target.value)}
                style={{ appearance: 'none' }}
              >
                {topics.map(t => (
                  <option key={t.TOPIC_ID} value={t.TOPIC_ID}>{t.TOPIC_NAME}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Term</label>
              <input 
                type="text" 
                className="input-field" 
                value={term} 
                onChange={(e) => setTerm(e.target.value)}
                placeholder="e.g. Constraint"
                required
              />
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Part of Speech</label>
              <select 
                className="input-field" 
                value={partOfSpeech} 
                onChange={(e) => setPartOfSpeech(e.target.value)}
                style={{ appearance: 'none' }}
              >
                <option value="Noun">Noun</option>
                <option value="Verb">Verb</option>
                <option value="Adjective">Adjective</option>
                <option value="Adverb">Adverb</option>
                <option value="Pronoun">Pronoun</option>
                <option value="Preposition">Preposition</option>
                <option value="Conjunction">Conjunction</option>
                <option value="Interjection">Interjection</option>
                <option value="Phrase">Phrase</option>
              </select>
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Definition</label>
              <textarea 
                className="input-field" 
                value={definition} 
                onChange={(e) => setDefinition(e.target.value)}
                placeholder="Detailed definition..."
                rows="3"
                required
              ></textarea>
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Synonyms (Optional)</label>
              <input 
                type="text" 
                className="input-field" 
                value={synonyms} 
                onChange={(e) => setSynonyms(e.target.value)}
                placeholder="e.g. restriction, limitation"
              />
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Example (Optional)</label>
              <textarea 
                className="input-field" 
                value={example} 
                onChange={(e) => setExample(e.target.value)}
                placeholder="An example of the term in use..."
                rows="2"
              ></textarea>
            </div>

            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Difficulty</label>
              <select 
                className="input-field" 
                value={difficulty} 
                onChange={(e) => setDifficulty(e.target.value)}
                style={{ appearance: 'none' }}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <button type="submit" className="btn btn-success" style={{ width: '100%', marginTop: '10px' }}>
              <BookOpen size={18} /> Create Flashcard
            </button>
          </form>
        </div>

      </div>
      
      {/* Student Progress Overview Section */}
      <div style={{ marginTop: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Layers color="var(--primary)" />
          <h2 style={{ margin: 0 }}>Student Progress Overview</h2>
        </div>
        
        {studentProgress.length === 0 ? (
          <p>No student progress recorded yet.</p>
        ) : (
          <div className="grid-3">
            {studentProgress.map((sp, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <span style={{ fontWeight: 600 }}>{sp.USERNAME}</span>
                  <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.2)', color: 'var(--primary)' }}>{sp.TOPIC_NAME}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Mastered:</span>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>{sp.MASTERED_COUNT}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>In Progress:</span>
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>{sp.IN_PROGRESS_COUNT}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Not Started:</span>
                  <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{sp.NOT_STARTED_COUNT}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderTop: '1px solid var(--border)', paddingTop: '8px', marginTop: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Total Cards:</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{sp.TOTAL_CARDS}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminPanel;
