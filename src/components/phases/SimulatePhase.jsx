import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { STATIONS } from '../../data/stationContent';
import ChanceLabStation from '../simulations/ChanceLabStation.jsx';
import SampleSpaceStation from '../simulations/SampleSpaceStation.jsx';
import EquationBuilderStation from '../simulations/EquationBuilderStation.jsx';
import { stationLearnNarration } from '../../utils/narration';
import { narrate } from '../../utils/audio';

export default function SimulatePhase({
  onNext,
  audioEnabled,
  completedStations = [false, false, false],
  onCompleteStation,
  onTrialsRun,
  onPerfectRound,
}) {
  const [stationIdx, setStationIdx] = useState(0);

  const handleStationComplete = (index) => {
    if (onCompleteStation) onCompleteStation(index);
    if (index < STATIONS.length - 1) {
      setStationIdx(index + 1);
      narrate(stationLearnNarration(index + 1), audioEnabled);
    } else {
      try {
        confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } });
      } catch {}
    }
  };

  return (
    <div className="phase-container simulate-phase-curious">
      <div className="glass-card simulate-main-card">
        <div className="simulate-phase-top-bar">
          <div className="simulate-title-group">
            <span className="phase-tag">PHASE 3 — SIMULATE</span>
            <h2 className="simulate-main-title">The Global Chance Laboratory</h2>
            <p className="simulate-tagline">
              Predict, run experiments, map sample spaces, and build probability equations across 3 interactive stations!
            </p>
          </div>

          <div className="simulate-stations-hub">
            {STATIONS.map((st, i) => {
              const isActive = i === stationIdx;
              const isDone = completedStations[i];
              return (
                <div
                  key={st.id}
                  className={`station-hub-card ${isActive ? 'is-active-station' : ''} ${isDone ? 'is-station-done' : ''}`}
                  onClick={() => {
                    setStationIdx(i);
                    narrate(stationLearnNarration(i), audioEnabled);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setStationIdx(i);
                      narrate(stationLearnNarration(i), audioEnabled);
                    }
                  }}
                >
                  <div className="station-card-icon-row">
                    <span className="station-icon-badge">{st.icon}</span>
                    <span className="station-tag-label">{st.tag}</span>
                    {isDone && <CheckCircle size={16} className="done-check-icon" />}
                  </div>
                  <h4 className="station-hub-name">{st.name}</h4>
                  <p className="station-hub-desc">{st.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="simulation-active-stage">
          {stationIdx === 0 && (
            <ChanceLabStation
              onTrialsRun={onTrialsRun}
              onComplete={() => handleStationComplete(0)}
            />
          )}
          {stationIdx === 1 && (
            <SampleSpaceStation
              onPerfectRound={onPerfectRound}
              onComplete={() => handleStationComplete(1)}
            />
          )}
          {stationIdx === 2 && (
            <EquationBuilderStation
              onComplete={() => handleStationComplete(2)}
            />
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button className="btn btn-primary" onClick={onNext}>
            <span>Enter 10-World Practice</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

