import React, { useState, useEffect, useMemo } from 'react';
import { Flame, Zap, Star, Award, RotateCcw, ArrowRight } from 'lucide-react';
import WorldMap from '../quiz/WorldMap.jsx';
import QuestionRenderer from '../quiz/QuestionRenderer.jsx';
import FeedbackOverlay from '../shared/FeedbackOverlay.jsx';
import { WORLDS } from '../../engine/blueprints.js';
import { generateWorld } from '../../engine/generateWorld.js';
import { Frac, isCorrectAnswer, isLowestTerms } from '../../engine/fraction.js';
import { calcXP, calcTotalStars, calcWorldStars } from '../../utils/scoring.js';
import { narrate, prefetchQuestionAudio, playChime, playBuzz } from '../../utils/audio.js';
import { correctNarration, incorrectNarration } from '../../utils/narration.js';

export default function PracticePhase({
  state,
  dispatch,
  onNext,
}) {
  const {
    sessionSeed,
    worldRun,
    worldProgress,
    worldScores,
    currentWorld,
    xp,
    streak,
    badges,
    audioEnabled,
    probFormat,
  } = state;

  const [attemptCount, setAttemptCount] = useState(0);
  const [lastMisconception, setLastMisconception] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const runIndex = worldRun[currentWorld] || 0;
  const progress = worldProgress[currentWorld] || { qIndex: 0, results: [], done: false };
  const qIndex = progress.qIndex || 0;

  const worldQuestions = useMemo(
    () => generateWorld({ world: currentWorld, sessionSeed, runIndex }),
    [currentWorld, sessionSeed, runIndex]
  );

  const currentQuestion = worldQuestions[qIndex] || worldQuestions[0];
  const worldMeta = WORLDS[currentWorld] || WORLDS[0];

  useEffect(() => {
    if (qIndex + 1 < worldQuestions.length) {
      prefetchQuestionAudio(worldQuestions[qIndex + 1]);
    }
  }, [qIndex, worldQuestions]);

  const checkAnswer = ({ option, raw }) => {
    if (!currentQuestion) return { ok: false, nudge: null, misconception: null };

    if (currentQuestion.answerMode === 'fraction') {
      const ok = isCorrectAnswer(raw, currentQuestion.correct, currentQuestion.rounding);
      const nudge = ok && !isLowestTerms(raw) ? 'Accepted! Can you also simplify that fraction to lowest terms?' : null;
      return { ok, nudge, misconception: null };
    }

    if (currentQuestion.answerMode === 'number') {
      const parsed = Number(String(raw).trim());
      const ok = Number.isFinite(parsed) && parsed === Number(currentQuestion.correct);
      return { ok, nudge: null, misconception: null };
    }

    // mcq / trueFalse
    let ok = false;
    if (currentQuestion.correct instanceof Frac && option?.value instanceof Frac) {
      ok = option.value.eq(currentQuestion.correct);
    } else {
      ok = option?.value === currentQuestion.correct;
    }
    const misconception = !ok && option?.id ? currentQuestion.misconceptionByOption?.[option.id] || null : null;
    return { ok, nudge: null, misconception };
  };

  const handleSelectAnswer = (payload) => {
    const { ok, nudge, misconception } = checkAnswer(payload);

    if (ok) {
      playChime();
      const attemptNum = attemptCount + 1;
      const xpEarned = calcXP(attemptNum, attemptCount, streak);
      dispatch({
        type: 'ANSWER_QUESTION',
        world: currentWorld,
        isCorrect: true,
        xpEarned,
        isTheoryQ: currentQuestion.tags?.includes('theory') || currentQuestion.tags?.includes('expected_frequency'),
      });
      narrate(correctNarration(), audioEnabled);
      setFeedback({
        isCorrect: true,
        xpEarned,
        nudge,
        explanation: currentQuestion.explanation,
      });
    } else {
      playBuzz();
      const nextAttempt = attemptCount + 1;
      setAttemptCount(nextAttempt);
      setLastMisconception(misconception);
      dispatch({
        type: 'ANSWER_QUESTION',
        world: currentWorld,
        isCorrect: false,
        xpEarned: 0,
      });
      narrate(incorrectNarration(nextAttempt), audioEnabled);

      if (nextAttempt >= 3) {
        setFeedback({
          isCorrect: false,
          xpEarned: 0,
          nudge: misconception,
          explanation: currentQuestion.explanation,
        });
      }
    }
  };

  const handleContinueFeedback = () => {
    setFeedback(null);
    setAttemptCount(0);
    setLastMisconception(null);

    if (qIndex < worldQuestions.length - 1) {
      dispatch({ type: 'ADVANCE_QUESTION', world: currentWorld });
    } else {
      dispatch({ type: 'FINISH_WORLD', world: currentWorld });
    }
  };

  const totalStars = calcTotalStars(worldScores);
  const currentScore = worldScores[currentWorld] ?? 0;
  const worldStars = calcWorldStars(currentScore);
  const isWorldDone = Boolean(progress.done);

  return (
    <div className="phase-container practice-phase">
      <div className="glass-card phase-card">
        {/* Top Stats Bar */}
        <div className="play-stats-bar" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="stat-pill xp-pill">
            <Zap size={17} />
            <span>{xp} XP</span>
          </div>

          <div className="stat-pill streak-pill">
            <Flame size={17} className="flame-icon" />
            <span>{streak} Streak</span>
          </div>

          <div className="stat-pill" style={{ color: '#ffd54f' }}>
            <Star size={17} className="star-filled" />
            <span>{totalStars} / 30 Stars</span>
          </div>

          <div className="stat-pill" style={{ color: '#00e5ff' }}>
            <Award size={17} />
            <span>{badges.length}/8 Badges</span>
          </div>

          <button
            className="story-toggle-btn active"
            onClick={() => dispatch({ type: 'CYCLE_PROB_FORMAT' })}
            title="Switch probability display format"
            style={{ padding: '6px 12px', fontSize: '0.82rem' }}
          >
            Display: {probFormat === 'fraction' ? 'Fraction' : probFormat === 'decimal' ? 'Decimal' : 'Percent'}
          </button>

          <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Q{Math.min(qIndex + 1, 10)} of 10 ({worldMeta.landmark})
          </div>
        </div>

        {/* 10 World Map Selector */}
        <WorldMap
          worldScores={worldScores}
          currentWorld={currentWorld}
          onSelectWorld={(w) => {
            setAttemptCount(0);
            setLastMisconception(null);
            setFeedback(null);
            dispatch({ type: 'SELECT_WORLD', world: w });
          }}
        />

        {/* World Complete Card or Active Question */}
        {isWorldDone ? (
          <div className="glass-card" style={{ padding: 28, textAlign: 'center', marginTop: 18 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', marginBottom: 8 }}>
              {worldMeta.name} Complete! {worldMeta.flag}
            </h2>
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              Score: <strong style={{ color: '#00e5ff' }}>{currentScore}/10</strong> · Stars Earned:{' '}
              <strong style={{ color: '#ffd54f' }}>{'⭐'.repeat(worldStars) || '0'}</strong>
            </p>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              {currentScore >= 6
                ? 'Awesome work! The next world landmark is unlocked.'
                : 'Score at least 6/10 to unlock the next world. Replay for a fresh set of 10 questions!'}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setAttemptCount(0);
                  setLastMisconception(null);
                  dispatch({ type: 'START_WORLD', world: currentWorld });
                }}
              >
                <RotateCcw size={16} />
                <span>Replay World (New Questions)</span>
              </button>
              {currentWorld < 9 && currentScore >= 6 ? (
                <button
                  className="btn btn-primary"
                  onClick={() => dispatch({ type: 'SELECT_WORLD', world: currentWorld + 1 })}
                >
                  <span>Next World</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={onNext}>
                  <span>Continue to Reflect</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <QuestionRenderer
            question={currentQuestion}
            onSelectAnswer={handleSelectAnswer}
            attemptCount={attemptCount}
            lastMisconception={lastMisconception}
            probFormat={probFormat}
            audioEnabled={audioEnabled}
          />
        )}

        <FeedbackOverlay feedback={feedback} onContinue={handleContinueFeedback} />
      </div>
    </div>
  );
}

