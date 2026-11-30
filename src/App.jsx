import React, { useReducer, useEffect, useCallback } from 'react';
import { Home, Volume2, VolumeX } from 'lucide-react';
import FloatingSymbols from './components/FloatingSymbols';
import JourneyBar from './components/JourneyBar';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/phases/WonderPhase';
import StoryPhase from './components/phases/StoryPhase';
import SimulatePhase from './components/phases/SimulatePhase';
import PracticePhase from './components/phases/PracticePhase';
import ReflectPhase from './components/phases/ReflectPhase';
import { checkBadges } from './utils/badgeEngine';
import { stopNarration } from './utils/audio';
import { newSeed } from './engine/rng';
import { STORAGE_KEY } from './config';

function createInitialState() {
  return {
    phase: 'intro',
    phaseComplete: {
      intro: true,
      wonder: false,
      story: false,
      simulate: false,
      play: false,
      reflect: false,
    },
    simStationsComplete: [false, false, false],
    stationBPerfect: false,
    maxLabTrials: 0,
    sessionSeed: newSeed(),
    worldRun: Array(10).fill(0),
    worldProgress: Array(10).fill(null),
    worldScores: Array(10).fill(null),
    currentWorld: 0,
    xp: 0,
    streak: 0,
    maxStreak: 0,
    badges: [],
    theoryQCorrect: 0,
    audioEnabled: true,
    probFormat: 'fraction',
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };

    case 'COMPLETE_PHASE':
      return {
        ...state,
        phaseComplete: { ...state.phaseComplete, [action.phase]: true },
      };

    case 'COMPLETE_SIM_STATION': {
      const next = [...state.simStationsComplete];
      next[action.index] = true;
      const allDone = next.every(Boolean);
      return {
        ...state,
        simStationsComplete: next,
        phaseComplete: allDone ? { ...state.phaseComplete, simulate: true } : state.phaseComplete,
      };
    }

    case 'SET_STATION_B_PERFECT':
      return { ...state, stationBPerfect: true };

    case 'LAB_TRIALS_RUN':
      return { ...state, maxLabTrials: Math.max(state.maxLabTrials, action.n) };

    case 'SELECT_WORLD':
      return { ...state, currentWorld: action.world };

    case 'START_WORLD': {
      const w = action.world;
      const nextRun = [...state.worldRun];
      nextRun[w] = (nextRun[w] || 0) + 1;
      const nextProg = [...state.worldProgress];
      nextProg[w] = { qIndex: 0, results: [], done: false };
      const nextScores = [...state.worldScores];
      nextScores[w] = 0;
      return {
        ...state,
        currentWorld: w,
        worldRun: nextRun,
        worldProgress: nextProg,
        worldScores: nextScores,
      };
    }

    case 'ANSWER_QUESTION': {
      const w = action.world;
      const prevProg = state.worldProgress[w] || { qIndex: 0, results: [], done: false };
      const nextResults = [...prevProg.results];
      const qIdx = prevProg.qIndex || 0;
      if (!nextResults[qIdx]) {
        nextResults[qIdx] = { correct: action.isCorrect, attempts: 1 };
      } else {
        nextResults[qIdx] = {
          correct: nextResults[qIdx].correct || action.isCorrect,
          attempts: nextResults[qIdx].attempts + 1,
        };
      }
      const nextProg = [...state.worldProgress];
      nextProg[w] = { ...prevProg, results: nextResults };

      const nextScores = [...state.worldScores];
      nextScores[w] = nextResults.filter((r) => r && r.correct).length;

      const nextStreak = action.isCorrect ? state.streak + 1 : 0;
      return {
        ...state,
        worldProgress: nextProg,
        worldScores: nextScores,
        xp: state.xp + (action.xpEarned || 0),
        streak: nextStreak,
        maxStreak: Math.max(state.maxStreak, nextStreak),
        theoryQCorrect: state.theoryQCorrect + (action.isCorrect && action.isTheoryQ ? 1 : 0),
      };
    }

    case 'ADVANCE_QUESTION': {
      const w = action.world;
      const prevProg = state.worldProgress[w] || { qIndex: 0, results: [], done: false };
      const nextProg = [...state.worldProgress];
      nextProg[w] = { ...prevProg, qIndex: (prevProg.qIndex || 0) + 1 };
      return { ...state, worldProgress: nextProg };
    }

    case 'FINISH_WORLD': {
      const w = action.world;
      const prevProg = state.worldProgress[w] || { qIndex: 0, results: [], done: false };
      const nextProg = [...state.worldProgress];
      nextProg[w] = { ...prevProg, done: true };
      const nextScores = [...state.worldScores];
      if (nextScores[w] == null) {
        nextScores[w] = (prevProg.results || []).filter((r) => r && r.correct).length;
      }
      return {
        ...state,
        worldProgress: nextProg,
        worldScores: nextScores,
        phaseComplete: { ...state.phaseComplete, play: true },
      };
    }

    case 'TOGGLE_AUDIO':
      if (state.audioEnabled) stopNarration();
      return { ...state, audioEnabled: !state.audioEnabled };

    case 'CYCLE_PROB_FORMAT': {
      const order = ['fraction', 'decimal', 'percent'];
      const next = order[(order.indexOf(state.probFormat) + 1) % order.length];
      return { ...state, probFormat: next };
    }

    case 'ADD_BADGES':
      return { ...state, badges: [...state.badges, ...action.badges] };

    case 'NEW_SESSION':
      stopNarration();
      return createInitialState();

    default:
      return state;
  }
}

function loadSavedState() {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      phase: parsed.phase || base.phase,
      phaseComplete: parsed.phaseComplete || base.phaseComplete,
      simStationsComplete: parsed.simStationsComplete || base.simStationsComplete,
      stationBPerfect: Boolean(parsed.stationBPerfect),
      maxLabTrials: parsed.maxLabTrials || 0,
      sessionSeed: parsed.sessionSeed || base.sessionSeed,
      worldRun: parsed.worldRun || base.worldRun,
      worldProgress: parsed.worldProgress || base.worldProgress,
      worldScores: parsed.worldScores || base.worldScores,
      currentWorld: parsed.currentWorld || 0,
      xp: parsed.xp || 0,
      streak: parsed.streak || 0,
      maxStreak: parsed.maxStreak || 0,
      badges: parsed.badges || [],
      theoryQCorrect: parsed.theoryQCorrect || 0,
      audioEnabled: parsed.audioEnabled !== undefined ? parsed.audioEnabled : true,
      probFormat: parsed.probFormat || 'fraction',
    };
  } catch {
    return base;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, loadSavedState);

  useEffect(() => {
    stopNarration();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    const newlyUnlocked = checkBadges(state);
    if (newlyUnlocked.length > 0) {
      dispatch({ type: 'ADD_BADGES', badges: newlyUnlocked });
    }
  }, [
    state.phaseComplete,
    state.simStationsComplete,
    state.worldScores,
    state.maxStreak,
    state.stationBPerfect,
    state.maxLabTrials,
    state.theoryQCorrect,
    state.badges,
  ]);

  const goHome = useCallback(() => {
    stopNarration();
    dispatch({ type: 'SET_PHASE', phase: 'intro' });
  }, []);

  const handleNextPhase = (fromPhase, toPhase) => {
    stopNarration();
    dispatch({ type: 'COMPLETE_PHASE', phase: fromPhase });
    dispatch({ type: 'SET_PHASE', phase: toPhase });
  };

  return (
    <div className="app-container">
      <FloatingSymbols />

      {state.phase !== 'intro' && (
        <button className="home-btn" onClick={goHome} title="Return to Intro">
          <Home size={18} />
          <span>Home</span>
        </button>
      )}

      <button
        className="audio-toggle-btn"
        onClick={() => dispatch({ type: 'TOGGLE_AUDIO' })}
        title={state.audioEnabled ? 'Mute narration' : 'Enable narration'}
        aria-label={state.audioEnabled ? 'Mute narration' : 'Enable narration'}
      >
        {state.audioEnabled ? <Volume2 size={20} color="#ffd54f" /> : <VolumeX size={20} color="#94a3b8" />}
      </button>

      <JourneyBar
        currentPhase={state.phase}
        onSelectPhase={(p) => {
          stopNarration();
          dispatch({ type: 'SET_PHASE', phase: p });
        }}
        completedPhases={state.phaseComplete}
      />

      <main className="main-stage">
        {state.phase === 'intro' && (
          <IntroScreen
            onStart={() => dispatch({ type: 'SET_PHASE', phase: 'wonder' })}
            onSelectPhase={(p) => {
              stopNarration();
              dispatch({ type: 'SET_PHASE', phase: p });
            }}
          />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase
            audioEnabled={state.audioEnabled}
            onNext={() => handleNextPhase('wonder', 'story')}
          />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            audioEnabled={state.audioEnabled}
            onNext={() => handleNextPhase('story', 'simulate')}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            audioEnabled={state.audioEnabled}
            completedStations={state.simStationsComplete}
            onCompleteStation={(idx) => dispatch({ type: 'COMPLETE_SIM_STATION', index: idx })}
            onTrialsRun={(n) => dispatch({ type: 'LAB_TRIALS_RUN', n })}
            onPerfectRound={() => dispatch({ type: 'SET_STATION_B_PERFECT' })}
            onNext={() => handleNextPhase('simulate', 'practice')}
          />
        )}

        {state.phase === 'practice' && (
          <PracticePhase
            state={state}
            dispatch={dispatch}
            onNext={() => handleNextPhase('practice', 'reflect')}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            audioEnabled={state.audioEnabled}
            sessionSeed={state.sessionSeed}
            xp={state.xp}
            worldScores={state.worldScores}
            unlockedBadges={state.badges}
            onCompletePhase={() => dispatch({ type: 'COMPLETE_PHASE', phase: 'reflect' })}
            onRestart={() => dispatch({ type: 'NEW_SESSION' })}
          />
        )}
      </main>
    </div>
  );
}

