import { Brain, Check, ChevronRight, Clock3, Flame, Pause, Play, RotateCcw, Send, Shield, Shuffle, Sparkles, Target, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import '../styles/pitchside-pro.css';

const positionCoaching = {
  Winger: 'Use two metres of space: sell the outside, scan the target, cut inside or burst to the end line, then keep the weak foot active.',
  Striker: 'Work blindside movement, first-step acceleration, quick-release finishing, and cushioning a wall pass before the imaginary defender closes.',
  Midfielder: 'Place numbers or colours on a wall. Scan before receiving, open the body on the half-turn, and complete a press-resistance two-metre box turn.',
  Defender: 'Hold a balanced 1v1 stance, shuffle laterally, step across the passing lane, and practise long-pass technique against a wall.',
  Goalkeeper: 'Use a safe wall, reaction ball or firm small ball for set-position footwork, catch-to-ground, and quick distribution to a target.',
};

const scenarios = [
  { question: 'You are the defensive midfielder. Two opponents press and your fullback is marked. What is the best first move?', options: ['Dribble straight into both players', 'Scan, drop toward a centre back, receive side-on, and play the free side', 'Play an uncontested pass backward to the goalkeeper'], answer: 1, explain: 'A side-on scan and drop are the safest escape: they create a supporting angle and open a line behind the press.' },
  { question: 'A winger beats the first defender and reaches the penalty area. Your choice should be based on what?', options: ['Cross immediately regardless of runners', 'Look at the goalkeeper and runners, then finish or deliver early', 'Slow down and stop dribbling'], answer: 1, explain: 'Elite wide players check the box and goalkeeper before choosing a driven cross, cutback, or curled finish.' },
  { question: 'A centre back receives under pressure with a striker behind them. What is the priority?', options: ['Turn immediately into contact', 'Protect the ball, check the pass, and play into the safe free side', 'Kick the ball forward without looking'], answer: 1, explain: 'Shield first, identify the pressure source and free support, then pass or turn only when a clean lane appears.' },
];

const soloSkills = [
  { id: 'weakFoot', label: 'Weak-foot touches' },
  { id: 'wallPass', label: 'Wall passing' },
  { id: 'juggle', label: 'Juggling control' },
  { id: 'scan', label: 'Shoulder scanning' },
  { id: 'turn', label: 'Press resistance' },
  { id: 'finish', label: 'Quick release' },
];

const videoGuidance = {
  Goalkeeper: { title: 'Goalkeeper: set and distribute', cue: 'Watch for balanced set position, soft handling, and a clear first pass.', detail: 'Study the player’s body shape, footwork, and decision—do not copy diving actions from an open position without coaching supervision.' },
  Defender: { title: 'Defender: body shape and recovery', cue: 'Watch the goal-side stance, lateral shuffle, and recovery movement.', detail: 'Pause the video and identify when the defender protects the centre before moving wide.' },
  Midfielder: { title: 'Midfielder: scan, receive, pass', cue: 'Watch for shoulder checks, a half-turn, and a pass into the next lane.', detail: 'Use the clip to recognise timing and body shape rather than copying one exact foot position.' },
  Winger: { title: 'Winger: accelerate and release', cue: 'Watch the first step, change of direction, and quick delivery or finish.', detail: 'Focus on when the player changes speed and where the head turns before the action.' },
  Striker: { title: 'Striker: arrive and finish', cue: 'Watch movement before the ball, first touch, and quick release.', detail: 'Use the clip to understand run timing and shooting preparation, not just the final shot.' }
};

export default function PitchSidePro({ preferredPosition = 'Midfielder', fitnessLevel = 'Beginner', streakDays = 0 }) {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [challengeDone, setChallengeDone] = useState(() => localStorage.getItem('geraldfit_solo_challenge') === new Date().toISOString().slice(0, 10));
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('geraldfit_solo_high_score') || 0));
  const [scoreInput, setScoreInput] = useState('');
  const [microWorkout, setMicroWorkout] = useState(null);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [videoPosition, setVideoPosition] = useState(() => {
    if (preferredPosition === 'Goalkeeper') return 'Goalkeeper';
    if (preferredPosition === 'Defender') return 'Defender';
    if (preferredPosition === 'Winger') return 'Winger';
    if (preferredPosition === 'Striker') return 'Striker';
    return 'Midfielder';
  });
  const [voiceEnabled, setVoiceEnabled] = useState(() => localStorage.getItem('geraldfit_solo_voice') !== 'off');
  const [speaking, setSpeaking] = useState(false);
  const videoRef = useRef(null);

  const soloMatrix = useMemo(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('geraldfit_solo_matrix') || '{}');
      return saved.date === new Date().toISOString().slice(0, 10) ? saved.skills || {} : {};
    } catch {
      return {};
    }
  }, []);

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(() => [{ role: 'coach', text: `Welcome to PitchSide Solo. Your ${preferredPosition.toLowerCase()} job is simple: train in a small space, track every rep, and beat your own record. ${positionCoaching[preferredPosition] || positionCoaching.Midfielder}` }]);

  const challenge = useMemo(() => preferredPosition === 'Goalkeeper'
    ? 'Wall Reaction Series: 20 clean catches, 10 low scoops, and 10 quick target distributions.'
    : preferredPosition === 'Defender'
      ? 'Defender Lockdown: 60 seconds of stance shuffles, 20 wall passes, 10 lateral shuttles, and 10 recovery starts.'
      : preferredPosition === 'Winger' || preferredPosition === 'Striker'
        ? 'Weak-Foot Precision Test: 10 wall passes, 10 quick-release strikes, and 10 change-of-direction bursts.'
        : '50-Touch Wall Master: 25 controlled touches, 25 first-time passes, and 10 sharp 180° turns.', [preferredPosition]);

  const scenario = scenarios[scenarioIndex];

  const videoGuide = videoGuidance[videoPosition] || videoGuidance.Midfielder;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (demoPlaying) video.play().catch(() => {});
    else video.pause();
  }, [demoPlaying]);

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  function speak(text) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 0.95;
    utterance.volume = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function toggleVoice() {
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
      localStorage.setItem('geraldfit_solo_voice', 'off');
    } else {
      setVoiceEnabled(true);
      localStorage.setItem('geraldfit_solo_voice', 'on');
    }
  }

  function submitMessage(event) {
    event.preventEvent?.();
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    const lower = text.toLowerCase();
    let reply = 'Your solo mission: 2 minutes setup, 6 minutes high-quality work, and 2 minutes skill review. Clean reps create fast feet.';
    if (lower.includes('10') || lower.includes('micro') || lower.includes('quick')) reply = `${preferredPosition} 10-Minute Micro: 2 min sole rolls; 2 min wall first touch; 3 min position turns or shots; 2 min weak-foot passes; 1 min cool-down. Go—and log every clean rep.`;
    if (lower.includes('wall') || lower.includes('pass')) reply = 'Wall Master: stand 2–3 metres back, 20 controlled passes, 20 one-touch returns, 10 half-volley catches or strikes, and 10 weak-foot reps. Count only clean touches.';
    if (lower.includes('scan') || lower.includes('sensory')) reply = 'Sensory Awareness: place four targets on the wall or floor. Call each target while doing sole rolls, scan before every wall return, then drop a tennis ball and react to the football.';
    if (lower.includes('juggle') || lower.includes('floor')) reply = 'Floor-is-Lava Juggle: 30 seconds standing, 30 with a step, 30 alternating weak-foot touches, and 30 moving sideways. Ball may not touch the floor—reset at 1.';
    if (lower.includes('tired') || lower.includes('recovery') || lower.includes('stretch')) reply = 'Warm down: 3 minutes easy movement, 30 seconds calf each side, 30 seconds hip flexor each side, and 60 seconds hamstring mobility. Stop for sharp pain.';
    if (lower.includes('food') || lower.includes('meal') || lower.includes('nutrition')) reply = 'Pre-workout: fruit or toast 30–60 minutes before; rice, oats, pasta, or a sandwich 1–3 hours before. Post-workout: protein with carbohydrate and normal hydration.';
    setMessages((current) => [...current, { role: 'player', text }, { role: 'coach', text: reply }]);
    setMessage('');
  }

  function completeChallenge() {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem('geraldfit_solo_challenge', today);
    setChallengeDone(true);
    try {
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.72 }, colors: ['#10B981', '#B49A66', '#D1BE8A'] });
    } catch {}
  }

  function nextScenario() {
    setScenarioIndex((scenarioIndex + 1) % scenarios.length);
    setSelectedAnswer(null);
  }

  function generateMicroWorkout() {
    const circuits = {
      Winger: ['1:00 cone-free explosive starts', '2:00 outside-foot dribbles', '2:00 wall weak-foot passes', '2:00 cut-inside quick shots', '2:00 change-of-pace shuttles', '1:00 cool-down juggling'],
      Striker: ['1:00 sole rolls', '2:00 blindside runs', '2:00 wall quick-release strikes', '2:00 finish both sides', '2:00 2m box turns', '1:00 mobility reset'],
      Midfielder: ['1:00 colour-wall scanning', '2:00 press turns', '2:00 crisp wall passes', '2:00 alternate-gate switches', '2:00 weak-foot combinations', '1:00 breathing reset'],
      Defender: ['1:00 stance shuffles', '2:00 shadow 1v1 jockey steps', '2:00 wall switches', '2:00 high-ball visualisation', '2:00 recovery starts', '1:00 cool-down'],
      Goalkeeper: ['1:00 set-position footwork', '2:00 safe wall catches', '2:00 reaction ball drops', '2:00 high-cross visualisation', '2:00 distribution targets', '1:00 core brace'],
    };
    setMicroWorkout(circuits[preferredPosition] || circuits.Midfielder);
  }

  function saveHighScore(event) {
    event.preventDefault();
    const score = Number.parseInt(scoreInput, 10);
    if (!Number.isFinite(score) || score < 0) return;
    const nextScore = Math.max(highScore, score);
    setHighScore(nextScore);
    localStorage.setItem('geraldfit_solo_high_score', String(nextScore));
    setScoreInput('');
  }

  function toggleSoloSkill(id) {
    const next = { ...soloMatrix, [id]: !soloMatrix[id] };
    setSoloMatrix(next);
    localStorage.setItem('geraldfit_solo_matrix', JSON.stringify({ date: new Date().toISOString().slice(0, 10), skills: next }));
  }

  useEffect(() => {
    if (preferredPosition === 'Goalkeeper') setVideoPosition('Goalkeeper');
    else if (preferredPosition === 'Defender') setVideoPosition('Defender');
    else if (preferredPosition === 'Winger') setVideoPosition('Winger');
    else if (preferredPosition === 'Striker') setVideoPosition('Striker');
    else setVideoPosition('Midfielder');
  }, [preferredPosition]);

  useEffect(() => {
    if (!demoPlaying || !voiceEnabled) return;
    speak(`${videoGuide.title}. ${videoGuide.cue} ${videoGuide.detail}`);
  }, [videoPosition, demoPlaying, voiceEnabled]);

  return <section className="pitchside-pro" aria-labelledby="pitchside-pro-title">
    <header className="pitchside-header">
      <div><p className="eyebrow"><i /> PITCHSIDE SOLO / ZERO-EXCUSE TRAINING</p><h3 id="pitchside-pro-title">YOUR 10-MINUTE <span>SOLO DIRECTOR</span></h3></div>
      <div className="pitchside-streak"><Flame size={17} /><span><small>TRAINING STREAK</small><strong>{streakDays || 0} DAYS</strong></span></div>
    </header>

    <div className={`solo-video-demo ${demoPlaying ? 'is-playing' : ''}`} aria-label="Football coaching video">
      <div className="solo-video-stage">
        <video
          ref={videoRef}
          className="solo-training-video"
          src="/solo-training.mp4"
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setDemoPlaying(true)}
          onPause={() => setDemoPlaying(false)}
        />
        <div className="solo-video-badge">REAL FOOTBALL TRAINING</div>
        <div className="solo-video-coach-overlay" key={videoPosition}>
          <span>{videoGuide.title}</span>
          <strong>{videoGuide.cue}</strong>
        </div>
      </div>
      <div className="solo-video-caption">
        <div><span>WATCH FOR</span><strong>{videoGuide.detail}</strong></div>
        <div className="solo-video-controls">
          <button type="button" onClick={() => setDemoPlaying(!demoPlaying)} aria-label={demoPlaying ? 'Pause video' : 'Play video'}>{demoPlaying ? <Pause size={15} /> : <Play size={15} />}</button>
          <button type="button" onClick={() => { setDemoPlaying(true); if (videoRef.current) { videoRef.current.currentTime = 0; videoRef.current.play().catch(() => {}); } }} aria-label="Replay football video"><RotateCcw size={15} /></button>
          <button type="button" className={speaking ? 'is-speaking' : ''} onClick={() => speak(`${videoGuide.title}. ${videoGuide.cue} ${videoGuide.detail}`)} disabled={!voiceEnabled} aria-label="Listen to coach explanation"><Volume2 size={15} /></button>
          {speaking && <button type="button" onClick={stopSpeaking} aria-label="Stop voice"><VolumeX size={15} /></button>}
        </div>
      </div>
    </div>

    <div className="solo-video-position-picker" aria-label="Choose demonstration position">
      <span>COACHING VIDEO FOR</span>
      <div>
        {['Goalkeeper', 'Defender', 'Midfielder', 'Winger', 'Striker'].map((position) => (
          <button type="button" key={position} className={videoPosition === position ? 'is-active' : ''} onClick={() => { setVideoPosition(position); setDemoPlaying(true); if (videoRef.current) { videoRef.current.currentTime = 0; videoRef.current.play().catch(() => {}); } }} aria-pressed={videoPosition === position}>{position === 'Goalkeeper' ? 'GK' : position === 'Defender' ? 'DEF' : position === 'Midfielder' ? 'MID' : position === 'Winger' ? 'WING' : 'ST'}</button>
        ))}
      </div>
    </div>

    <div className="pitchside-grid">
      <article className="pitchside-chat">
        <div className="pitchside-panel-heading"><span><Sparkles size={15} /> COACH CONSOLE</span><div className="pitchside-listen-actions"><em>{preferredPosition} / {fitnessLevel}</em><button type="button" onClick={() => { const latest = [...messages].reverse().find((item) => item.role === 'coach'); if (latest) speak(latest.text); }} disabled={!voiceEnabled} aria-label="Listen to latest coach advice"><Volume2 size={14} /></button></div></div>
        <div className="pitchside-messages">
          {messages.slice(-5).map((item, index) => <div className={`pitchside-message ${item.role}`} key={`${item.role}-${index}`}><strong>{item.role === 'coach' ? 'PitchSide Solo' : 'You'}</strong><p>{item.text}</p></div>)}
        </div>
        <form className="pitchside-chat-form" onSubmit={submitMessage}><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask for a drill, tactic, meal, or recovery plan…" maxLength="180" /><button type="submit" aria-label="Send message"><Send size={16} /></button></form>
      </article>

      <article className="pitchside-challenge">
        <div className="pitchside-panel-heading"><span><Zap size={15} /> DAILY CHALLENGE</span><em>+50 XP</em></div>
        <div className="pitchside-challenge-main"><span className="pitchside-challenge-icon"><Trophy size={21} /></span><div><small>POSITION CHALLENGE</small><h4>{challenge}</h4></div></div>
        <button className={challengeDone ? 'pitchside-complete done' : 'pitchside-complete'} onClick={completeChallenge} disabled={challengeDone}>{challengeDone ? <Check size={15} /> : <Target size={15} />}{challengeDone ? 'Challenge complete' : 'Log challenge complete'}</button>
      </article>

      <article className="pitchside-quiz">
        <div className="pitchside-panel-heading"><span><Brain size={15} /> MATCH IQ</span><em>{scenarioIndex + 1} / {scenarios.length}</em></div>
        <h4>{scenario.question}</h4>
        <div className="pitchside-options">{scenario.options.map((option, index) => <button key={option} className={selectedAnswer === null ? '' : index === scenario.answer ? 'correct' : selectedAnswer === index ? 'wrong' : ''} onClick={() => setSelectedAnswer(index)} disabled={selectedAnswer !== null}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
        {selectedAnswer !== null && <div className="pitchside-explanation"><Shield size={15} /><p><strong>{selectedAnswer === scenario.answer ? 'Correct decision.' : 'Review the choice.'}</strong> {scenario.explain}</p></div>}
        {selectedAnswer !== null && <button className="pitchside-next" onClick={nextScenario}>Next scenario <ChevronRight size={15} /></button>}
      </article>

      <article className="pitchside-fuel">
        <div className="pitchside-panel-heading"><span><Target size={15} /> PRO HABIT</span><em>OFF THE PITCH</em></div>
        <div className="pitchside-habit"><strong>PRE-SESSION</strong><p>Carbohydrate for usable energy, a little protein, and fluids. Aim to eat 1–3 hours before demanding work.</p></div>
        <div className="pitchside-habit"><strong>POST-SESSION</strong><p>Hydrate and combine protein with carbohydrate. Add easy mobility and an honest recovery day when the legs feel heavy.</p></div>
      </article>

      <article className="pitchside-micro">
        <div className="pitchside-panel-heading"><span><Clock3 size={15} /> 10-MINUTE SOLO CIRCUIT</span><em>HIGH INTENSITY</em></div>
        <button className="pitchside-generate" type="button" onClick={generateMicroWorkout}><Shuffle size={15} /> Generate for {preferredPosition}</button>
        {microWorkout && <ol className="pitchside-circuit">{microWorkout.map((step) => <li key={step}><Check size={12} /><span>{step}</span></li>)}</ol>}
      </article>

      <article className="pitchside-matrix">
        <div className="pitchside-panel-heading"><span><Target size={15} /> SOLO SKILL MATRIX</span><em>{soloSkills.filter((skill) => soloMatrix[skill.id]).length} / {soloSkills.length} TODAY</em></div>
        <div className="pitchside-skill-grid">{soloSkills.map((skill) => <button type="button" key={skill.id} className={soloMatrix[skill.id] ? 'is-done' : ''} onClick={() => toggleSoloSkill(skill.id)} aria-pressed={Boolean(soloMatrix[skill.id])}><span>{soloMatrix[skill.id] ? <Check size={13} /> : '○'}</span>{skill.label}</button>)}</div>
      </article>

      <article className="pitchside-highscore">
        <div className="pitchside-panel-heading"><span><Trophy size={15} /> PERSONAL HIGH SCORE</span><em>{highScore} REPS</em></div>
        <div className="pitchside-rival"><span>BEAT YOUR LAST MARK</span><strong>{highScore ? `${highScore + 5} clean reps is your next target` : 'Set your first personal record'}</strong></div>
        <form className="pitchside-score-form" onSubmit={saveHighScore}><input type="number" min="0" max="9999" value={scoreInput} onChange={(event) => setScoreInput(event.target.value)} placeholder="Wall-pass or juggle score" /><button type="submit">Save</button></form>
      </article>
    </div>
  </section>;
}
