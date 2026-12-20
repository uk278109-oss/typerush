import React, { useState, useEffect, useRef } from 'react';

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

function CertificateModal({ skillName, level, xp, onClose }) {
  const [userName, setUserName] = useState('TypeRush Champion');
  const certCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = certCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    ctx.strokeStyle = '#ff9d00';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TYPERUSH SKILL ARENA', canvas.width / 2, 85);

    ctx.fillStyle = '#ff9d00';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', canvas.width / 2, 125);

    ctx.fillStyle = '#8f9bb3';
    ctx.font = '15px sans-serif';
    ctx.fillText('This is proudly awarded to', canvas.width / 2, 175);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(userName || 'Your Name', canvas.width / 2, 225);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(160, 242);
    ctx.lineTo(canvas.width - 160, 242);
    ctx.stroke();

    const cleanSkill = skillName.replace(/[^\w\s&]/gi, '').trim();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px sans-serif';
    ctx.fillText(`For successfully mastering ${cleanSkill} (Level ${level} / 60)`, canvas.width / 2, 285);

    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`Total Earned Score: ${xp} XP`, canvas.width / 2, 325);

    const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    ctx.fillStyle = '#8f9bb3';
    ctx.font = '13px sans-serif';
    ctx.fillText(`Issued on: ${dateStr}  •  Verified by TypeRush`, canvas.width / 2, 385);
  }, [userName, skillName, level, xp]);

  const downloadImage = () => {
    const link = document.createElement('a');
    link.download = `TypeRush-Certificate-Level-${level}.png`;
    link.href = certCanvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '16px' }}>
      <div style={{ background: '#131b2e', padding: '20px', borderRadius: '12px', maxWidth: '680px', width: '100%', textAlign: 'center', border: '1px solid #00f0ff' }}>
        <h3 style={{ color: '#00f0ff', marginBottom: '12px' }}>Apna Naam Likhein aur Certificate Download Karein</h3>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Apna Poora Naam Likhein..."
          style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #00f0ff', background: '#090d16', color: '#fff', width: '100%', maxWidth: '320px', marginBottom: '14px', textAlign: 'center' }}
        />
        <div style={{ overflowX: 'auto', marginBottom: '14px' }}>
          <canvas ref={certCanvasRef} width={640} height={420} style={{ width: '100%', height: 'auto', borderRadius: '8px' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <button onClick={downloadImage} style={{ background: '#00e676', color: '#000', border: 'none', padding: '10px 22px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            Download PNG ⬇️
          </button>
          <button onClick={onClose} style={{ background: '#ff3d71', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            Band Karein ✖
          </button>
        </div>
      </div>
    </div>
  );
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
  const [status, setStatus] = useState('menu');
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
