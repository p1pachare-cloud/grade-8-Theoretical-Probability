import React, { useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import { DiagramFor } from '../shared/RandomizerVisuals.jsx';
import FractionPad from '../shared/FractionPad.jsx';
import HintOverlay from './HintOverlay.jsx';
import { formatProb } from '../../engine/fraction.js';
import { narrate } from '../../utils/audio.js';
import { questionNarration } from '../../utils/narration.js';

export default function QuestionRenderer({
  question,
  onSelectAnswer,
  attemptCount = 0,
  lastMisconception = null,
  probFormat = 'fraction',
  audioEnabled = true,
}) {
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    setSelectedId(null);
  }, [question?.id]);

  if (!question) return null;

  const handleListen = () => {
    narrate(questionNarration(question), true);
  };

  const effectiveMode = question.displayMode || probFormat;

  return (
    <div className="question-renderer-card glass-card">
      <div className="question-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div className="question-type-badge">
          <span>{question.type} • Level {question.difficulty || 1}</span>
        </div>

        <button
          className="listen-btn"
          onClick={handleListen}
          title="Listen to question narration"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 999,
            padding: '6px 14px',
            color: '#ffd54f',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 700,
          }}
        >
          <Volume2 size={16} />
          <span>Listen</span>
        </button>
      </div>

      <h3 className="question-text-title">{question.stem}</h3>

      {question.visual && question.visual.kind !== 'none' && (
        <div className="question-visual-scaffold">
          <DiagramFor visual={question.visual} />
        </div>
      )}

      {question.answerMode === 'fraction' || question.answerMode === 'number' ? (
        <FractionPad
          onSubmit={(raw) => onSelectAnswer({ raw })}
          placeholder={question.answerMode === 'number' ? 'Enter a whole number' : 'e.g. 3/8, 0.375, or 37.5%'}
        />
      ) : (
        <div className="mcq-options-grid">
          {(question.options || []).map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const displayLabel =
              opt.value && typeof opt.value === 'object' && opt.value.n !== undefined
                ? formatProb(opt.value, effectiveMode)
                : opt.label;
            return (
              <button
                key={opt.id}
                className={`mcq-option-btn ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedId(opt.id);
                  onSelectAnswer({ option: opt });
                }}
              >
                <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                <span className="option-text">{displayLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      <HintOverlay
        hints={question.hints}
        attemptCount={attemptCount}
        lastMisconception={lastMisconception}
      />

      <div style={{ marginTop: 12, fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', textAlign: 'right' }}>
        Seed: #{question.seed}
      </div>
    </div>
  );
}

