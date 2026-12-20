import React, { useState, useEffect, useRef } from 'react';
import Certificate from './Certificate';

const SKILL_DATA = {
  basic: {
    label: '⌨️ Basic & Computer',
    easy: ['fast', 'type', 'save', 'file', 'open', 'edit', 'copy', 'desk', 'user', 'link', 'data', 'icon', 'menu', 'zoom', 'text', 'font', 'page', 'view', 'help', 'home'],
    medium: ['keyboard', 'monitor', 'printer', 'network', 'browser', 'website', 'internet', 'storage', 'desktop', 'software', 'hardware', 'password', 'download', 'document', 'settings', 'security', 'wireless', 'database', 'graphics', 'terminal'],
    hard: ['motherboard', 'processor', 'resolution', 'application', 'encryption', 'bandwidth', 'troubleshooting', 'administrator', 'configuration', 'virtualization', 'authentication', 'synchronization', 'architecture', 'performance', 'compatibility']
  },
  office: {
    label: '📧 Office Emails',
    easy: ['mail', 'send', 'team', 'meet', 'call', 'note', 'task', 'plan', 'goal', 'work', 'hire', 'paid', 'rate', 'deal', 'time', 'date', 'sent', 'read', 'form', 'sign'],
    medium: ['invoice', 'client', 'project', 'budget', 'report', 'meeting', 'deadline', 'schedule', 'proposal', 'contract', 'manager', 'account', 'summary', 'feedback', 'revision', 'approved', 'attached', 'regards', 'delivery', 'freelance'],
    hard: ['deliverable', 'milestone', 'negotiation', 'stakeholder', 'collaboration', 'presentation', 'confidential', 'acknowledgment', 'documentation', 'confirmation', 'representation', 'professionalism', 'correspondence', 'implementation', 'authorization']
  },
  shortcuts: {
    label: '⚡ Shortcuts',
    easy: ['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+S', 'Ctrl+P', 'Ctrl+A', 'Ctrl+F', 'Ctrl+N', 'Ctrl+O', 'Ctrl+W', 'Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Alt+F4', 'Win+D', 'Win+E', 'Win+L', 'F2'],
    medium: ['Alt+Tab', 'Ctrl+Tab', 'Ctrl+H', 'Ctrl+K', 'Ctrl+R', 'Ctrl+T', 'Win+R', 'Win+I', 'Win+S', 'Win+Tab', 'Shift+Del', 'Ctrl+Esc', 'Ctrl+Home', 'Ctrl+End', 'Alt+Enter', 'F5', 'F11', 'F12', 'Ctrl+1', 'Ctrl+2'],
    hard: ['Ctrl+Shift+N', 'Ctrl+Shift+T', 'Ctrl+Shift+Esc', 'Ctrl+Shift+L', 'Ctrl+Alt+Del', 'Win+Shift+S', 'Ctrl+Shift+V', 'Alt+Shift+Tab', 'Ctrl+Shift+S', 'Ctrl+Shift+P', 'Win+Ctrl+D', 'Win+Ctrl+F4', 'Ctrl+Shift+K', 'Alt+Ctrl+V', 'Ctrl+Shift+F']
  },
  excel: {
    label: '📊 Excel Formulas',
    easy: ['=SUM()', '=MIN()', '=MAX()', '=NOW()', '=INT()', '=MOD()', '=ABS()', '=LEN()', '=ROW()', '=ODD()', '=EVEN()', '=RAND()', '=TRIM()', '=LEFT()', '=DATE()', '=YEAR()', '=DAYS()', '=HOUR()', '=RATE()', '=NPV()'],
    medium: ['=AVERAGE()', '=COUNT()', '=COUNTA()', '=COUNTIF()', '=SUMIF()', '=ROUND()', '=TODAY()', '=UPPER()', '=LOWER()', '=PROPER()', '=RIGHT()', '=MID()', '=FIND()', '=VALUE()', '=IF()', '=AND()', '=OR()', '=NOT()', '=RANK()', '=LARGE()'],
    hard: ['=VLOOKUP()', '=HLOOKUP()', '=XLOOKUP()', '=INDEX()', '=MATCH()', '=SUMIFS()', '=COUNTIFS()', '=AVERAGEIF()', '=IFERROR()', '=CONCATENATE()', '=TEXTJOIN()', '=NETWORKDAYS()', '=WORKDAY()', '=EOMONTH()', '=SUBTOTAL()', '=INDIRECT()', '=OFFSET()', '=TRANSPOSE()']
  },
  coding: {
    label: '🤖 AI & Coding',
    easy: ['code', 'html', 'css', 'body', 'head', 'div', 'span', 'link', 'href', 'src', 'let', 'var', 'const', 'true', 'false', 'null', 'void', 'loop', 'byte', 'node'],
    medium: ['prompt', 'chatgpt', 'python', 'react', 'script', 'import', 'export', 'return', 'switch', 'typeof', 'object', 'string', 'number', 'array', 'filter', 'reduce', 'server', 'client', 'deploy', 'github'],
    hard: ['function()', 'async await', 'json.parse()', 'api_endpoint', 'responsive', 'typescript', 'algorithm', 'automation', 'workflow', 'tokenization', 'fine_tuning', 'neural_network', 'machine_learning', 'authentication', 'localStorage', 'addEventListener']
  }
};

// Built-in Laser Sound Effect (No external mp3 required)
function playLaserSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
}

export default function WordAttack({ onAddXp }) {
  const [category, setCategory] = useState('basic');
  const [savedLevels, setSavedLevels] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('typerush_levels')) || { basic: 1, office: 1, shortcuts: 1, excel: 1, coding: 1 };
    } catch {
      return { basic: 1, office: 1, shortcuts: 1, excel: 1, coding: 1 };
    }
  });

  const [level, setLevel] = useState(savedLevels.basic || 1);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('typerush_xp')) || 0);
  const [lives, setLives] = useState(3);
  const [destroyed, setDestroyed] = useState(0);
  const [status, setStatus] = useState('menu'); // menu | playing | levelup | gameover
  const [typedText, setTypedText] = useState('');
  const [showCert, setShowCert] = useState(false);

  const canvasRef = useRef(null);
  const inputRef = useRef(null);
  const gameState = useRef({
    words: [],
    lasers: [],
    particles: [],
    spawnTimer: 0,
    lastTime: 0,
    shipX: 300
  });

  const getLevelConfig = (lvl, cat) => {
    const data = SKILL_DATA[cat];
    if (lvl <= 20) {
      return { bank: data.easy, speed: 0.45 + lvl * 0.025, interval: Math.max(1500, 2600 - lvl * 45), target: 6 + Math.floor(lvl / 2), tier: 'Easy (1-20)', color: '#00e676' };
    } else if (lvl <= 40) {
      const s = lvl - 20;
      return { bank: data.medium, speed: 0.7 + s * 0.03, interval: Math.max(1300, 2300 - s * 40), target: 9 + Math.floor(s / 2), tier: 'Medium (21-40)', color: '#ff9d00' };
    } else {
      const s = lvl - 40;
      return { bank: data.hard, speed: 0.95 + s * 0.035, interval: Math.max(1100, 2000 - s * 35), target: 12 + Math.floor(s / 2), tier: 'Hard (41-60)', color: '#ff3d71' };
    }
  };

  const cfg = getLevelConfig(level, category);

  const switchTab = (newCat) => {
    setCategory(newCat);
    setLevel(savedLevels[newCat] || 1);
    setStatus('menu');
    setTypedText('');
  };

  const startRound = () => {
    setLives(3);
    setDestroyed(0);
    setTypedText('');
    gameState.current = {
      words: [],
      lasers: [],
      particles: [],
      spawnTimer: 0,
      lastTime: performance.now(),
      shipX: (canvasRef.current?.width || 600) / 2
    };
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Main Canvas Loop
  useEffect(() => {
    if (status !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      gameState.current.shipX = canvas.width / 2;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnWord = () => {
      const word = cfg.bank[Math.floor(Math.random() * cfg.bank.length)];
      ctx.font = 'bold 16px monospace';
      const w = ctx.measureText(word).width;
      const x = Math.random() * Math.max(40, canvas.width - w - 50) + 25;
      gameState.current.words.push({ text: word, x, y: -20, speed: cfg.speed });
    };

    spawnWord();
    let animId;

    const loop = (now) => {
      const dt = now - gameState.current.lastTime;
      gameState.current.lastTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn logic
      gameState.current.spawnTimer += dt;
      if (gameState.current.spawnTimer >= cfg.interval) {
        spawnWord();
        gameState.current.spawnTimer = 0;
      }

      // Draw Falling Words
      const state = gameState.current;
      for (let i = state.words.length - 1; i >= 0; i--) {
        const w = state.words[i];
        w.y += w.speed;

        ctx.font = 'bold 16px monospace';
        const width = ctx.measureText(w.text).width;

        ctx.fillStyle = 'rgba(19, 27, 46, 0.92)';
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(w.x - 10, w.y - 18, width + 20, 26, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.fillText(w.text, w.x, w.y);

        // Check bottom hit
        if (w.y >= canvas.height - 32) {
          state.words.splice(i, 1);
          setLives((prev) => {
            if (prev - 1 <= 0) {
              setStatus('gameover');
              return 0;
            }
            return prev - 1;
          });
        }
      }

      // Draw Lasers
      for (let i = state.lasers.length - 1; i >= 0; i--) {
        const l = state.lasers[i];
        ctx.strokeStyle = `rgba(0, 240, 255, ${l.alpha})`;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        l.alpha -= 0.08;
        if (l.alpha <= 0) state.lasers.splice(i, 1);
      }

      // Draw Explosion Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.04;
        ctx.fillStyle = `rgba(255, 157, 0, ${Math.max(0, p.alpha)})`;
        ctx.fillRect(p.x, p.y, 4, 4);
        if (p.alpha <= 0) state.particles.splice(i, 1);
      }

      // Draw Spaceship / Turret at Bottom
      const sx = state.shipX;
      const sy = canvas.height - 16;
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 22);
      ctx.lineTo(sx - 18, sy + 8);
