import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, MapPin, Box, Image as ImageIcon } from 'lucide-react';
import Mascot from '../Mascot';
import { MarbleBagVisual, SpinnerVisual } from '../shared/RandomizerVisuals.jsx';
import ProbabilityLine from '../shared/ProbabilityLine.jsx';
import { STORY_PANELS } from '../../data/storyContent';
import { getStoryNarration } from '../../utils/narration';
import { narrate } from '../../utils/audio';

export default function StoryPhase({ onNext, audioEnabled }) {
  const [panelIndex, setPanelIndex] = useState(0);
  const [viewMode, setViewMode] = useState('image'); // 'image' | 'interactive'
  const panel = STORY_PANELS[panelIndex];

  useEffect(() => {
    setViewMode('image');
    narrate(getStoryNarration(panelIndex), audioEnabled);
  }, [panelIndex, audioEnabled]);

  const handleNext = () => {
    if (panelIndex < STORY_PANELS.length - 1) {
      setPanelIndex((prev) => prev + 1);
    } else {
      onNext();
    }
  };

  const handlePrev = () => {
    if (panelIndex > 0) setPanelIndex((prev) => prev - 1);
  };

  return (
    <div className="phase-container story-phase">
      <div className="glass-card phase-card">
        <div className="phase-header">
          <div>
            <span className="phase-tag">PHASE 2 — STORY</span>
            <h2>The World Game Fair</h2>
          </div>

          <div className="panel-dots">
            {STORY_PANELS.map((p, idx) => (
              <button
                key={p.id}
                className={`panel-dot ${idx === panelIndex ? 'active' : ''}`}
                onClick={() => setPanelIndex(idx)}
                title={`Panel ${idx + 1}: ${p.title}`}
              />
            ))}
          </div>
        </div>

        <div className="story-content-wrapper">
          {/* Left Column: Visual Showcase Card */}
          <div className="story-visual-card">
            <div className="story-card-top-bar">
              <div className="story-location-badge">
                <MapPin size={16} />
                <span>{panel.location}</span>
              </div>

              <div className="story-view-toggle">
                <button
                  className={`story-toggle-btn ${viewMode === 'image' ? 'active' : ''}`}
                  onClick={() => setViewMode('image')}
                >
                  <ImageIcon size={14} />
                  <span>Story Art</span>
                </button>
                <button
                  className={`story-toggle-btn ${viewMode === 'interactive' ? 'active' : ''}`}
                  onClick={() => setViewMode('interactive')}
                >
                  <Box size={14} />
                  <span>Probability Model</span>
                </button>
              </div>

              <div className="panel-counter-badge">
                <span>Panel {panelIndex + 1} of {STORY_PANELS.length}</span>
              </div>
            </div>

            <div className="visual-graphic-container">
              {viewMode === 'image' ? (
                <img
                  src={panel.image}
                  alt={panel.title}
                  className="story-panel-img"
                  onError={() => setViewMode('interactive')}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                  {panel.visualType === 'clubMap' && (
                    <svg width="320" height="200" viewBox="0 0 320 200">
                      <ellipse cx="160" cy="100" rx="135" ry="80" fill="none" stroke="#283593" strokeWidth="2" strokeDasharray="5,5" />
                      <ellipse cx="160" cy="100" rx="90" ry="50" fill="none" stroke="#3f51b5" strokeWidth="1.5" />
                      {[
                        [70, 70], [150, 55], [240, 75], [210, 125], [100, 130], [270, 150],
                      ].map(([cx, cy], i) => (
                        <g key={i}>
                          <circle cx={cx} cy={cy} r="6" fill="#00e5ff" />
                          <circle cx={cx} cy={cy} r="11" fill="none" stroke="#ffd54f" strokeWidth="1.5" strokeDasharray="2,2" />
                        </g>
                      ))}
                      <text x="160" y="105" fill="#ffd54f" textAnchor="middle" fontSize="15" fontWeight="800">
                        Global Chance Explorers Club
                      </text>
                    </svg>
                  )}

                  {panel.visualType === 'marbleBooth' && (
                    <MarbleBagVisual names={['red', 'blue', 'green']} counts={[5, 3, 2]} />
                  )}

                  {panel.visualType === 'chanceScale' && (
                    <div style={{ width: '100%', maxWidth: 420 }}>
                      <ProbabilityLine
                        markers={[
                          { value: 1 / 6, label: 'Sum 7 (1/6)', color: '#ffd54f' },
                          { value: 1 / 36, label: '12', color: '#ff4081' },
                        ]}
                      />
                    </div>
                  )}

                  {panel.visualType === 'prizeWheel' && (
                    <SpinnerVisual sections={8} highlightCount={3} colour="gold" size={170} />
                  )}

                  {panel.visualType === 'doubleTree' && (
                    <svg width="340" height="190" viewBox="0 0 340 190">
                      <circle cx="40" cy="95" r="8" fill="#ffd54f" />
                      <line x1="48" y1="95" x2="140" y2="45" stroke="#00e5ff" strokeWidth="2.5" />
                      <line x1="48" y1="95" x2="140" y2="145" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                      <text x="95" y="60" fill="#00e5ff" fontSize="12" fontWeight="800">H (1/2)</text>
                      <text x="95" y="138" fill="rgba(255,255,255,0.65)" fontSize="12" fontWeight="700">T (1/2)</text>
                      {[20, 45, 70].map((y, idx) => (
                        <g key={y}>
                          <line x1="140" y1="45" x2="250" y2={y} stroke={idx === 0 ? '#ff4081' : 'rgba(255,255,255,0.35)'} strokeWidth={idx === 0 ? 3 : 1.5} />
                          <text x="260" y={y + 4} fill={idx === 0 ? '#ffd54f' : '#ffffff'} fontSize="12" fontWeight="800">
                            {idx === 0 ? 'Red (1/3) → 1/6' : idx === 1 ? 'Blue (1/3)' : 'Green (1/3)'}
                          </text>
                        </g>
                      ))}
                      {[120, 145, 170].map((y, idx) => (
                        <g key={y}>
                          <line x1="140" y1="145" x2="250" y2={y} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                          <text x="260" y={y + 4} fill="rgba(255,255,255,0.65)" fontSize="11">
                            {idx === 0 ? 'Red' : idx === 1 ? 'Blue' : 'Green'}
                          </text>
                        </g>
                      ))}
                    </svg>
                  )}

                  {panel.visualType === 'bigTest' && (
                    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', color: '#00e5ff' }}>
                        Expected = (1/6) × 600 = 100 sixes
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#ffd54f', fontWeight: 800 }}>
                        Experimental Result: 103 sixes! (Close to theory!)
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Narrative Dialogue Card */}
          <div className="story-text-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 className="story-title">{panel.title}</h3>
              {panel.vocab.map((v) => (
                <span
                  key={v}
                  style={{
                    fontSize: '0.75rem',
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: 'rgba(0,229,255,0.16)',
                    border: '1px solid rgba(0,229,255,0.35)',
                    color: '#00e5ff',
                    fontWeight: 800,
                  }}
                >
                  {v}
                </span>
              ))}
            </div>

            <div className="story-dialog-box">
              <p className="story-body-text">{panel.text}</p>
            </div>

            <div className="story-mascot-companion">
              <Mascot mood={panelIndex === 2 ? 'thinking' : panelIndex === 5 ? 'celebrating' : 'curious'} size="medium" />
              <div className="mascot-whisper-text">
                {panelIndex === 2
                  ? 'Every probability lives between 0 (impossible) and 1 (certain)!'
                  : panelIndex === 5
                  ? "Let's head into the 3 simulation stations to test chance ourselves!"
                  : 'Dotty is tracking the sample space for each game booth.'}
              </div>
            </div>

            <div className="story-actions-row">
              <button
                className="btn btn-secondary"
                onClick={handlePrev}
                disabled={panelIndex === 0}
                style={{ visibility: panelIndex === 0 ? 'hidden' : 'visible' }}
              >
                <ArrowLeft size={16} />
                <span>Previous</span>
              </button>

              <button className="btn btn-primary" onClick={handleNext}>
                <span>{panelIndex === STORY_PANELS.length - 1 ? 'Go to Simulation Lab' : 'Next Panel'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
