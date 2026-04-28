import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Check, RotateCcw } from 'lucide-react';

const StudyPage = ({ user }) => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/flashcards/${topicId}`);
        setCards(res.data);
      } catch (err) {
        console.error('Failed to load flashcards', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCards();
  }, [topicId]);

  const handleReview = async (action, newStatus) => {
    const card = cards[currentIndex];
    try {
      if (user.ROLE === 'student') {
        // Send to backend with manual transaction processing DB
        await axios.post('http://localhost:3000/review-log', {
          user_id: user.USER_ID,
          card_id: card.CARD_ID,
          action: action,
          new_status: newStatus
        });
      }
      nextCard();
    } catch (err) {
      console.error('Failed to log review', err);
      alert('Error updating progress.');
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        alert("You've completed all cards in this topic!");
        navigate('/topics');
      }
    }, 300); // Wait for flip animation to finish before changing data
  };

  if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>Loading flashcards...</div>;
  if (!cards.length) return (
    <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
      <h2>No cards found for this topic.</h2>
      <button className="btn" onClick={() => navigate('/topics')} style={{ marginTop: '20px' }}>Go Back</button>
    </div>
  );

  const currentCard = cards[currentIndex];

  return (
    <div className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '600px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => navigate('/topics')} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
          Card {currentIndex + 1} of {cards.length}
        </div>
      </div>

      <div className="card-scene" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`card-object ${isFlipped ? 'is-flipped' : ''}`}>
          
          <div className="card-face card-face-front">
            <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
               <span className={`badge badge-${currentCard.DIFFICULTY.toLowerCase()}`}>
                 {currentCard.DIFFICULTY}
               </span>
            </div>
            <div className="card-term">{currentCard.TERM}</div>
            {currentCard.PART_OF_SPEECH && (
              <div style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                {currentCard.PART_OF_SPEECH}
              </div>
            )}
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '40px' }}>Click to flip</div>
          </div>
          
          <div className="card-face card-face-back">
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', width: '100%', marginBottom: '20px', color: 'var(--primary)' }}>Definition</h3>
            <div className="card-definition">{currentCard.DEFINITION}</div>
            {currentCard.SYNONYMS && (
              <div style={{ width: '100%', textAlign: 'left', marginBottom: '15px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>SYNONYMS: </span>
                <span style={{ color: 'var(--text-primary)' }}>{currentCard.SYNONYMS}</span>
              </div>
            )}
            {currentCard.EXAMPLE && (
              <div style={{ width: '100%', textAlign: 'left', marginTop: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>Example</span>
                <div className="card-example">"{currentCard.EXAMPLE}"</div>
              </div>
            )}
          </div>
          
        </div>
      </div>

      {isFlipped && (
        <div className="study-controls animate-fade-in">
          <button 
            className="btn btn-danger" 
            onClick={(e) => { e.stopPropagation(); handleReview('again', 'in_progress'); }}
            style={{ padding: '12px 30px', fontSize: '1.1rem' }}
          >
            <RotateCcw size={18} /> Again
          </button>
          <button 
            className="btn btn-success" 
            onClick={(e) => { e.stopPropagation(); handleReview('known', 'mastered'); }}
            style={{ padding: '12px 30px', fontSize: '1.1rem' }}
          >
            <Check size={18} /> Known
          </button>
        </div>
      )}
    </div>
  );
};

export default StudyPage;
