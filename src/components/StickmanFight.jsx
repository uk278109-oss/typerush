import React, { useEffect, useRef, useState } from "react";

const MOVES = [
  { word: "PUNCH", damage: 10, cost: 0, kind: "attack", hint: "Quick hit" },
  { word: "KICK", damage: 14, cost: 0, kind: "attack", hint: "Strong hit" },
  { word: "UPPER", damage: 19, cost: 10, kind: "attack", hint: "Uppercut" },
  { word: "POWER", damage: 25, cost: 25, kind: "attack", hint: "Heavy attack" },
  { word: "BLOCK", damage: 0, cost: 0, kind: "defend", hint: "Reduce damage" },
  { word: "DODGE", damage: 0, cost: 0, kind: "defend", hint: "Avoid a hit" },
  { word: "JUMP", damage: 0, cost: 0, kind: "defend", hint: "Jump over attack" },
  { word: "COUNTER", damage: 17, cost: 12, kind: "attack", hint: "Counter strike" },
];

function Fighter({ enemy, action }) {
  const isAttack = ["PUNCH", "KICK", "UPPER", "POWER", "COUNTER"].includes(action);
  const arms = action === "BLOCK"
    ? "M90 77 L57 56 L77 92 M90 77 L123 56 L103 92"
    : isAttack
      ? "M90 77 L49 88 L19 82 M90 77 L119 91 L147 74"
      : "M90 77 L55 105 L38 135 M90 77 L125 105 L142 135";
  return (
    <svg viewBox="0 0 180 220" className={`rf-fighter ${enemy ? "enemy" : ""} ${action === "JUMP" ? "jump" : ""}`} aria-label={enemy ? "Opponent" : "Player"}>
      <ellipse cx="90" cy="211" rx="45" ry="6" fill="currentColor" opacity=".16" />
      <circle cx="90" cy="35" r="19" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <path d="M90 58 L90 124" /><path d={arms} />
        <path d={action === "JUMP" ? "M90 124 L57 153 L38 177 M90 124 L123 153 L143 177" : "M90 124 L65 169 L52 204 M90 124 L115 169 L129 204"} />
      </g>
      <path d="M75 30 Q90 8 105 30" stroke={enemy ? "#f97316" : "#38bdf8"} strokeWidth="5" fill="none" />
    </svg>
  );
}

export default function StickmanFight() {
  const [playerHp, setPlayerHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(100);
  const [energy, setEnergy] = useState(50);
  const [round, setRound] = useState(1);
  const [roundsWon, setRoundsWon] = useState(0);
  const [combo, setCombo] = useState(0);
  const [typed, setTyped] = useState("");
  const [playerAction, setPlayerAction] = useState("IDLE");
  const [enemyAction, setEnemyAction] = useState("IDLE");
  const [message, setMessage] = useState("Tap a move button below or type a command.");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function playMove(word) {
    const move = MOVES.find((m) => m.word === word);
    if (!move || busy || result) return;
    if (energy < move.cost) {
      setMessage(`Need ${move.cost} energy for ${word}. Choose another move.`);
      return;
    }

    setBusy(true);
    setTyped("");
    const enemyMove = ["PUNCH", "KICK", "POWER"][Math.floor(Math.random() * 3)];
    const avoided = word === "DODGE" || word === "JUMP";
    const blocked = word === "BLOCK";
    const incoming = avoided ? 0 : blocked ? 3 : word === "COUNTER" ? 4 : enemyMove === "POWER" ? 15 : enemyMove === "KICK" ? 11 : 8;
    const outgoing = move.damage ? move.damage + Math.floor(Math.random() * 4) + Math.min(combo, 5) : 0;
    const nextPlayer = Math.max(0, playerHp - incoming);
    const nextEnemy = Math.max(0, enemyHp - outgoing);

    setPlayerAction(word);
    setEnemyAction(enemyMove);
    setPlayerHp(nextPlayer);
    setEnemyHp(nextEnemy);
    setEnergy((v) => Math.min(100, v - move.cost + 7));
    setCombo((v) => move.kind === "attack" ? v + 1 : 0);

    if (nextEnemy <= 0) {
      const total = roundsWon + 1;
      setRoundsWon(total);
      setResult(total >= 5 ? "CHAMPION — YOU WON THE SERIES!" : "ROUND WON!");
      setMessage("Victory! You defeated this opponent.");
    } else if (nextPlayer <= 0) {
      setResult("DEFEAT — TRY AGAIN");
      setMessage("Your fighter has been knocked out.");
    } else {
      setMessage(avoided ? "Perfect evade! No damage taken." : blocked ? "Guard! Incoming damage reduced." : `${word}! You dealt ${outgoing} damage.`);
    }

    timerRef.current = setTimeout(() => {
      setPlayerAction("IDLE");
      setEnemyAction("IDLE");
      setBusy(false);
    }, 450);
  }

  function submitTyped(e) {
    e.preventDefault();
    const word = typed.trim().toUpperCase();
    if (MOVES.some((m) => m.word === word)) playMove(word);
    else setMessage("Command not recognised. Use one of the move buttons below.");
  }

  function reset(next = false) {
    clearTimeout(timerRef.current);
    if (next) {
      if (roundsWon >= 5) { setRoundsWon(0); setRound(1); }
      else setRound((r) => r + 1);
    }
    setPlayerHp(100);
    setEnemyHp(100);
    setEnergy(50);
    setCombo(0);
    setTyped("");
    setPlayerAction("IDLE");
    setEnemyAction("IDLE");
    setBusy(false);
    setResult("");
    setMessage("Fight! Tap a move or type its command.");
  }

  return (
    <section className="riseup-fight-game">
      <style>{`
        .riseup-fight-game{color:var(--text,#f5f5f5);background:var(--card,#111318);border:1px solid var(--border,#343a43);border-radius:20px;padding:18px;max-width:920px;margin:0 auto}
        .rfg-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.rfg-head h2{font-size:25px;margin:0}.rfg-muted{font-size:12px;opacity:.65;margin-top:4px}
        .rfg-arena{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:linear-gradient(180deg,#252c36,#13171d);border-radius:16px;padding:16px 8px 8px;margin:18px 0 12px;text-align:center}
        .rfg-name{font-weight:900;letter-spacing:1px}.rfg-hp{height:10px;background:#444b55;border-radius:20px;overflow:hidden;margin:8px 5px}.rfg-hp span{height:100%;display:block;background:#22c55e;transition:width .2s}.rfg-hp.foe span{background:#f97316}
        .rf-fighter{width:min(100%,165px);height:175px;color:#f1f5f9}.rf-fighter.enemy{color:#fb923c;transform:scaleX(-1)}.rf-fighter.jump{animation:rfg-jump .35s}@keyframes rfg-jump{50%{translate:0 -20px}}
        .rfg-status{min-height:42px;text-align:center;padding:12px;border:1px solid var(--border,#343a43);border-radius:11px;font-size:14px}
        .rfg-energy{font-size:12px;opacity:.7;margin:12px 0 5px}.rfg-energybar{height:7px;background:#3a414b;border-radius:20px;overflow:hidden}.rfg-energybar span{display:block;height:100%;background:#38bdf8}
        .rfg-label{font-size:12px;font-weight:800;letter-spacing:1px;margin:16px 0 8px}
        .rfg-moves{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
        .rfg-move{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:68px;border:1px solid #555d68;border-radius:12px;background:#252b34;color:#fff;font-size:14px;font-weight:900;cursor:pointer;touch-action:manipulation}
        .rfg-move span{font-size:10px;font-weight:500;opacity:.72}.rfg-move.attack{background:#f0f0f0;color:#15171a;border-color:#fff}.rfg-move:disabled{opacity:.45;cursor:not-allowed}
        .rfg-type{display:flex;gap:8px;margin-top:12px}.rfg-type input{min-width:0;flex:1;background:#0c0f13;color:white;border:1px solid #555d68;border-radius:10px;padding:12px;font-size:15px;text-transform:uppercase}.rfg-type button,.rfg-action{border:1px solid #eee;background:#eee;color:#111;border-radius:10px;padding:0 16px;font-weight:900;cursor:pointer}
        .rfg-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:13px;font-size:12px;opacity:.85}.rfg-action{padding:11px 15px}
        @media(max-width:480px){.riseup-fight-game{padding:12px}.rfg-arena{padding:12px 3px 6px}.rf-fighter{height:145px}.rfg-moves{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rfg-move{min-height:60px}.rfg-type button{padding:0 11px}}
      `}</style>
      <div className="rfg-head">
        <div><h2>RISEUP Fight Arena</h2><div className="rfg-muted">Typing combat · Player vs AI</div></div>
        <strong>ROUND {round} / 5</strong>
      </div>

      <div className="rfg-arena">
        <div>
          <div className="rfg-name">YOU</div>
          <div className="rfg-hp"><span style={{width:`${playerHp}%`}} /></div>
          <Fighter action={playerAction} />
          <small>{playerHp} / 100 HP</small>
        </div>
        <div>
          <div className="rfg-name">AI OPPONENT</div>
          <div className="rfg-hp foe"><span style={{width:`${enemyHp}%`}} /></div>
          <Fighter enemy action={enemyAction} />
          <small>{enemyHp} / 100 HP</small>
        </div>
      </div>

      <div className="rfg-status" aria-live="polite">{result || message}</div>
      <div className="rfg-energy">ENERGY: {energy}%</div>
      <div className="rfg-energybar"><span style={{width:`${energy}%`}} /></div>

      <div className="rfg-label">TAP A BUTTON TO PLAY</div>
      <div className="rfg-moves">
        {MOVES.map((m) => (
          <button key={m.word} type="button" className={`rfg-move ${m.kind === "attack" ? "attack" : ""}`} onClick={() => playMove(m.word)} disabled={busy || !!result || energy < m.cost}>
            {m.word}<span>{m.hint}{m.cost ? ` · ${m.cost} energy` : ""}</span>
          </button>
        ))}
      </div>

      <form className="rfg-type" onSubmit={submitTyped}>
        <input ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase())} placeholder="Or type PUNCH, KICK, BLOCK..." aria-label="Type a fight command" disabled={busy || !!result} />
        <button type="submit" disabled={busy || !!result}>GO</button>
      </form>

      <div className="rfg-bottom">
        <span>Combo: {combo} · Rounds won: {roundsWon}</span>
        {result ? <button className="rfg-action" type="button" onClick={() => reset(result.startsWith("ROUND") || result.startsWith("CHAMPION"))}>{result.startsWith("DEFEAT") ? "RETRY" : roundsWon >= 5 ? "PLAY AGAIN" : "NEXT ROUND"}</button> : <button className="rfg-action" type="button" onClick={() => reset(false)}>RESTART FIGHT</button>}
      </div>
    </section>
  );
}
