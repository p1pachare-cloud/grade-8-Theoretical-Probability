import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import Mascot from '../Mascot';
import { BADGES } from '../../utils/badgeEngine';
import { getExplorerTitle, calcTotalStars } from '../../utils/scoring';
import { generateExitQuiz } from '../../engine/generateWorld.js';
import { Frac, isCorrectAnswer } from '../../engine/fraction.js';
import { reflectNarration } from '../../utils/narration';
import { narrate, playChime, playBuzz } from '../../utils/audio';

const CHEAT_SHEET = [
  { title: 'Single Event', formula: 'P(E) = favourable ÷ total', ex: '3 red out of 8 → 3/8' },
  { title: 'Complement', formula: 'P(not E) = 1 − P(E)', ex: 'P(rain) = 0.35 → P(no rain) = 0.65' },
  { title: 'Independent ("AND")', formula: 'P(A and B) = P(A) × P(B)', ex: '1/2 × 1/3 = 1/6' },
  { title: 'Overlapping ("OR")', formula: 'P(A or B) = P(A) + P(B) − P(A and B)', ex: 'Subtract overlap once' },
  { title: 'Expected Frequency', formula: 'Expected = P(E) × trials', ex: '(1/6) × 600 = 100' },
];

export default function ReflectPhase({
  onRestart,
  onCompletePhase,
  audioEnabled,
  sessionSeed,
  xp,
  worldScores = [],
  unlockedBadges = [],
}) {
  const [reflectionText, setReflectionText] = useState('');
  const [saved, setSaved] = useState(false);
  const [exitIdx, setExitIdx] = useState(0);
  const [exitScore, setExitScore] = useState(0);
  const [exitDone, setExitDone] = useState(false);
  const [exitMsg, setExitMsg] = useState('');

  const exitQuestions = useMemo(() => generateExitQuiz(sessionSeed || 'reflect'), [sessionSeed]);

  useEffect(() => {
    narrate(reflectNarration(), audioEnabled);
    if (onCompletePhase) onCompletePhase();
  }, [audioEnabled]);

  const handleExitAnswer = (opt) => {
    const q = exitQuestions[exitIdx];
    let ok = false;
    if (q.correct instanceof Frac && opt.value instanceof Frac) {
      ok = opt.value.eq(q.correct);
    } else if (q.correct instanceof Frac) {
      ok = isCorrectAnswer(opt.label, q.correct);
    } else {
      ok = opt.value === q.correct;
    }

    if (ok) {
      playChime();
      setExitScore((s) => s + 1);
      setExitMsg('Correct! 🎉');
    } else {
      playBuzz();
      setExitMsg(`Close! ${q.explanation}`);
    }

    setTimeout(() => {
      setExitMsg('');
      if (exitIdx < exitQuestions.length - 1) {
        setExitIdx((i) => i + 1);
      } else {
        setExitDone(true);
      }
    }, 1000);
  };

  const handleSaveJournal = () => {
    playChime();
    setSaved(true);
  };

  const totalCorrect = worldScores.reduce((sum, ws) => sum + (ws || 0), 0);
  const totalStars = calcTotalStars(worldScores);
  const title = getExplorerTitle(xp);
  const currentExitQ = exitQuestions[exitIdx];

  return (
    <div className="phase-container reflect-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 5 — REFLECT</span>
            <h2>Lesson Summary, Exit Quiz &amp; Journal</h2>
          </div>
          <span style={{ color: '#ffd54f', fontWeight: 800 }}>
            World Game Fair Verified! 🎲
          </span>
        </div>

        <div className="completion-certificate-card glass-card">
          <div className="cert-header">
            <Mascot mood="celebrating" size="large" />
            <div>
              <span className="phase-tag" style={{ background: 'rgba(255,193,7,0.2)', color: '#ffd54f' }}>
                {title}
              </span>
              <h1 className="cert-title">Global Chance Explorer!</h1>
              <p className="cert-subtitle">Theoretical Probability — Grade 8 Mathematics</p>
            </div>
          </div>

          <div className="cert-stats-row">
            <div className="cert-stat-box">
              <span className="stat-value">{xp}</span>
              <span className="stat-label">Total XP Earned</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value">{totalStars}/30</span>
              <span className="stat-label">Stars Earned</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value">{totalCorrect}/100</span>
              <span className="stat-label">Questions Correct</span>
            </div>
            <div className="cert-stat-box">
              <span className="stat-value">{unlockedBadges.length}/{BADGES.length}</span>
              <span className="stat-label">Badges Unlocked</span>
            </div>
          </div>

          {/* Probability Cheat Sheet */}
          <div style={{ marginTop: 22, width: '100%' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#00e5ff', fontSize: '1.25rem', marginBottom: 10 }}>
              📐 Probability Cheat Sheet
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {CHEAT_SHEET.map((item) => (
                <div key={item.title} style={{ padding: 12, borderRadius: 14, background: 'rgba(10,10,46,0.55)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <div style={{ color: '#ffd54f', fontWeight: 800, fontSize: '0.9rem' }}>{item.title}</div>
                  <div style={{ color: '#ffffff', fontFamily: 'var(--font-display)', fontSize: '0.95rem', margin: '4px 0' }}>{item.formula}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{item.ex}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Question Random Exit Quiz */}
          <div style={{ marginTop: 24, width: '100%', padding: 18, borderRadius: 16, background: 'rgba(10,10,46,0.5)', border: '1px solid rgba(0,229,255,0.25)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.2rem', marginBottom: 8 }}>
              ⚡ Quick 5-Question Exit Quiz ({exitDone ? `${exitScore}/5` : `Q${exitIdx + 1} of 5`})
            </h3>
            {exitDone ? (
              <p style={{ color: '#81c784', fontWeight: 700 }}>
                Exit Quiz Complete! You scored {exitScore} out of 5.
              </p>
            ) : currentExitQ ? (
              <div>
                <p style={{ color: '#ffffff', fontWeight: 700, marginBottom: 12 }}>{currentExitQ.stem}</p>
                <div className="mcq-options-grid">
                  {(currentExitQ.options || []).map((opt, idx) => (
                    <button
                      key={opt.id}
                      className="mcq-option-btn"
                      onClick={() => handleExitAnswer(opt)}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + idx)}.</span>
                      <span className="option-text">{opt.label}</span>
                    </button>
                  ))}
                </div>
                {exitMsg && <p style={{ marginTop: 10, color: '#ffd54f', fontWeight: 700 }}>{exitMsg}</p>}
              </div>
            ) : null}
          </div>

          {/* Badges Panel */}
          <div className="badges-grid-container">
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.3rem' }}>
              🏅 Explorer Badges
            </h3>
            <div className="badges-flex-row">
              {BADGES.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`badge-chip-card ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}`}
                    title={badge.description}
                  >
                    <span>{badge.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reflection Journal */}
          <div className="reflection-journal-box">
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.25rem' }}>
              📓 Chance Explorer's Journal
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              "Think of a game you play. Is it fair? Which outcomes would you count to find out?"
            </p>
            <textarea
              className="journal-textarea"
              rows="4"
              placeholder="Write your reflections here..."
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
              <button
                className="btn btn-primary"
                onClick={handleSaveJournal}
                disabled={!reflectionText.trim() || saved}
              >
                {saved ? <CheckCircle2 size={16} /> : <Sparkles size={16} />}
                <span>{saved ? 'Journal Saved! ✓' : 'Save to Journal'}</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <button className="btn btn-secondary" onClick={onRestart}>
              <RotateCcw size={16} />
              <span>Start New Session (Fresh Questions)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

