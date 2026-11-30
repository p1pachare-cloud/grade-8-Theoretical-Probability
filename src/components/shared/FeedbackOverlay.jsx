import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import Mascot from '../Mascot';

export default function FeedbackOverlay({ feedback, onContinue }) {
  useEffect(() => {
    if (feedback?.isCorrect) {
      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.6 },
        });
      } catch {}
    }
  }, [feedback]);

  if (!feedback) return null;

  const { isCorrect, xpEarned, explanation, nudge } = feedback;

  return (
    <div className="feedback-overlay-backdrop" role="dialog" aria-modal="true">
      <div className={`feedback-modal-card ${isCorrect ? 'correct' : 'incorrect'}`}>
        <Mascot mood={isCorrect ? 'celebrating' : 'thinking'} size="large" />

        <h3 className="feedback-title">
          {isCorrect ? 'Spot-On Probability! 🎉' : 'Here Is How It Works 🤔'}
        </h3>

        {isCorrect && xpEarned > 0 && (
          <div className="feedback-xp-burst">
            <span>+{xpEarned} XP Earned! ⚡</span>
          </div>
        )}

        {nudge && (
          <p style={{ color: '#ffd54f', fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>
            💡 {nudge}
          </p>
        )}

        {explanation && (
          <p className="feedback-explanation">{explanation}</p>
        )}

        <button className="btn btn-primary" onClick={onContinue} style={{ minWidth: 180 }}>
          <span>Continue</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

