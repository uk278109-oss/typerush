import React, { useState } from "react";

const MOVES = {
  PUNCH: { damage: 9, cost: 0 },
  KICK: { damage: 13, cost: 0 },
  BLOCK: { damage: 0, cost: 0 },
  DODGE: { damage: 0, cost: 0 },
  JUMP: { damage: 0, cost: 0 },
  UPPER: { damage: 18, cost: 12 },
  COUNTER: { damage: 16, cost: 15 },
  POWER: { damage: 25, cost: 28 },
};

function StickFigure({ enemy, action }) {
  const attack = ["PUNCH", "KICK", "UPPER", "COUNTER", "POWER"].includes(action);
  const arms = action === "BLOCK"
    ? "M90 75 L58 55 L76 91 M90 75 L122 55 L104 91"
    : attack ? "M90 75 L48 88 L20 82 M90 75 L119 92 L145 75"
    : "M90 75 L54 103 L38 132 M90 75 L126 103 L142 132";
  return <svg viewBox="0 0 180 220" className={`sf-figure ${enemy ? "sf-enemy" : ""} ${action === "JUMP" ? "sf-jump" : ""}`} aria-label={enemy ? "AI fighter" : "Player fighter"}>
    <ellipse cx="90" cy="210" rx="45" ry="6" fill="currentColor" opacity=".16"/>
    <circle cx="90" cy="35" r="19" fill="currentColor"/>
    <g fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
      <path d="M90 58 L90 124"/><path d={arms}/>
      <path d={action === "JUMP" ? "M90 124 L57 153 L38 177 M90 124 L123 153 L143 177" : "M90 124 L65 169 L52 204 M90 124 L115 169 L129 204"}/>
    </g>
    <path d="M75 30 Q90 8 105 30" stroke={enemy ? "#fb923c" : "#38bdf8"} strokeWidth="5" fill="none"/>
  </svg>;
}

export default function StickmanFight() {
  const [hp, setHp] = useState([100, 100]);
  const [energy, setEnergy] = useState(40);
  const [round, setRound] = useState(1);
  const [wins, setWins] = useState(0);
  const [combo, setCombo] = useState(0);
  const [actions, setActions] = useState(["IDLE", "IDLE"]);
  const [message, setMessage] = useState("Choose your move!");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  const act = (name) => {
    if (busy || result) return;
    const move = MOVES[name];
    if (energy < move.cost) { setMessage("Not enough energy!"); return; }
    setBusy(true);
    const enemyMove = ["PUNCH", "KICK", "POWER"][Math.floor(Math.random() * 3)];
    const evade = name === "DODGE" || name === "JUMP";
    const defend = name === "BLOCK";
    const incoming = evade ? 0 : defend ? 3 : name === "COUNTER" ? 2 : enemyMove === "POWER" ? 16 : enemyMove === "KICK" ? 12 : 8;
    const outgoing = move.damage ? move.damage + Math.floor(Math.random() * 5) : 0;
    const nextPlayer = Math.max(0, hp[0] - incoming);
    const nextEnemy = Math.max(0, hp[1] - outgoing);
    setActions([name, enemyMove]);
    setEnergy(Math.min(100, energy - move.cost + 5));
    setCombo(name === "BLOCK" || evade ? 0 : combo + 1);
    setMessage(defend ? "Guard raised — damage reduced." : evade ? "Nice evade!" : outgoing ? `${name}! You hit the opponent.` : "Opponent attacks!");
    window.setTimeout(() => {
      setHp([nextPlayer, nextEnemy]);
      setActions(["IDLE", "IDLE"]);
      if (nextEnemy === 0) {
        setWins(wins + 1);
        setResult(wins + 1 >= 5 ? "CHAMPION! SERIES COMPLETE" : "ROUND WON · +100 XP");
        setMessage("Victory!");
      } else if (nextPlayer === 0) {
        setResult("DEFEAT — TRY AGAIN");
      }
      setBusy(false);
    }, 500);
  };

  const reset = (newRound = false) => {
    if (newRound) setRound(round >= 5 ? 1 : round + 1);
    if (newRound && round >= 5) setWins(0);
    setHp([100, 100]); setEnergy(40); setCombo(0); setResult("");
    setActions(["IDLE", "IDLE"]); setMessage("New round. Fight!");
  };

  return <section className="riseup-stick-fight">
    <style>{`
      .riseup-stick-fight{color:var(--text,#f4f4f5);background:var(--card,#111318);border:1px solid var(--border,#30343b);border-radius:20px;padding:clamp(14px,3vw,26px);max-width:900px;margin:auto}
      .sf-top,.sf-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.sf-top h2{margin:0;font-size:27px}.sf-muted{opacity:.65;font-size:12px}
      .sf-arena{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0;padding:14px 6px 8px;background:#1b222c;border-radius:15px;text-align:center}
      .sf-name{font-weight:800;letter-spacing:.08em}.sf-bar{height:9px;background:#39414d;border-radius:20px;overflow:hidden;margin:8px 5px}.sf-bar span{display:block;height:100%;background:#22c55e;transition:width .25s}.sf-bar.enemy span{background:#f97316}
      .sf-figure{width:min(100%,165px);height:175px;color:#e5e7eb}.sf-enemy{color:#fb923c;transform:scaleX(-1)}.sf-jump{animation:sf-hop .35s}@keyframes sf-hop{50%{translate:0 -20px}}
      .sf-status{text-align:center;border:1px solid var(--border,#343a44);border-radius:11px;padding:12px;min-height:42px}.sf-result{font-size:21px;font-weight:900}
      .sf-energy{font-size:12px;opacity:.7;margin:12px 0 5px}.sf-energybar{height:7px;background:#39414d;border-radius:20px;overflow:hidden}.sf-energybar span{display:block;height:100%;background:#38bdf8}
      .sf-controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:14px}.sf-btn{background:var(--surface,#242a33);color:inherit;border:1px solid var(--border,#454b55);border-radius:10px;padding:12px 4px;font-weight:800;font-size:12px;cursor:pointer}.sf-btn.main{background:#f4f4f5;color:#111827}.sf-btn:disabled{opacity:.35;cursor:not-allowed}.sf-bottom{margin-top:13px;font-size:13px;opacity:.85}
      @media(max-width:480px){.sf-figure{height:145px}.sf-controls{gap:5px}.sf-btn{font-size:10px;padding:12px 2px}}
    `}</style>
    <div className="sf-top"><div><h2>Stickman Fight</h2><div className="sf-muted">RISEUP Combat Arena · Best of 5 rounds</div></div><b>ROUND {round}/5</b></div>
    <div className="sf-arena">
      <div><div className="sf-name">YOU</div><div className="sf-bar"><span style={{width:`${hp[0]}%`}}/></div><StickFigure action={actions[0]}/><small>{hp[0]} HP</small></div>
      <div><div className="sf-name">AI OPPONENT</div><div className="sf-bar enemy"><span style={{width:`${hp[1]}%`}}/></div><StickFigure enemy action={actions[1]}/><small>{hp[1]} HP</small></div>
    </div>
    <div className="sf-status" aria-live="polite">{result ? <div className="sf-result">{result}</div> : message}</div>
    <div className="sf-energy">ENERGY · {energy}%</div><div className="sf-energybar"><span style={{width:`${energy}%`}}/></div>
    <div className="sf-controls">{Object.keys(MOVES).map(name=><button key={name} className={`sf-btn ${["PUNCH","KICK","POWER","COUNTER"].includes(name)?"main":""}`} onClick={()=>act(name)} disabled={busy || !!result || energy<MOVES[name].cost}>{name}{MOVES[name].cost>0&&<small style={{display:"block",fontWeight:500}}>{MOVES[name].cost} energy</small>}</button>)}</div>
    <div className="sf-bottom"><span>Combo: {combo} · Rounds won: {wins}</span>{result ? <button className="sf-btn main" onClick={()=>reset(result.startsWith("ROUND") || result.startsWith("CHAMPION"))}>{result.startsWith("DEFEAT")?"RETRY":wins>=5?"PLAY AGAIN":"NEXT ROUND"}</button> : <button className="sf-btn" onClick={()=>reset(false)}>RESTART</button>}</div>
  </section>;
}
