import { useCallback, useEffect, useRef, useState } from "react";

const START_ENEMIES = [{x:72,y:28,hp:35},{x:26,y:58,hp:35},{x:82,y:72,hp:35},{x:48,y:18,hp:35}];

export default function BattleRoyale() {
  const [started,setStarted] = useState(false);
  const [view,setView] = useState("third");
  const [pos,setPos] = useState({x:50,y:52});
  const [health,setHealth] = useState(100);
  const [ammo,setAmmo] = useState(30);
  const [kills,setKills] = useState(0);
  const [zone,setZone] = useState(46);
  const [enemies,setEnemies] = useState(START_ENEMIES);
  const [message,setMessage] = useState("Start a training match. Move with WASD or the controls.");
  const [command,setCommand] = useState("");
  const [medkits,setMedkits] = useState(2);
  const canvasRef = useRef(null);
  const posRef = useRef(pos);
  useEffect(()=>{posRef.current=pos},[pos]);

  const move = useCallback((dx,dy)=>{
    if(!started || health<=0) return;
    setPos(p=>({x:Math.max(5,Math.min(95,p.x+dx)),y:Math.max(7,Math.min(93,p.y+dy))}));
  },[started,health]);

  useEffect(()=>{
    const key=e=>{
      const k=e.key.toLowerCase();
      if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){e.preventDefault(); if(k==="w"||k==="arrowup")move(0,-4);if(k==="s"||k==="arrowdown")move(0,4);if(k==="a"||k==="arrowleft")move(-4,0);if(k==="d"||k==="arrowright")move(4,0);}
      if(k===" "){e.preventDefault();fire();}
      if(k==="r")reload();
    };
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  },[move,started,ammo,enemies]);

  useEffect(()=>{
    if(!started)return;
    const id=setInterval(()=>{
      setZone(z=>Math.max(22,z-.35));
      setEnemies(old=>old.map(e=>({...e,x:Math.max(4,Math.min(96,e.x+(Math.random()-.5)*3)),y:Math.max(5,Math.min(95,e.y+(Math.random()-.5)*3))})));
      const p=posRef.current;
      const outside=Math.abs(p.x-50)>zone || Math.abs(p.y-50)>zone;
      if(outside)setHealth(h=>Math.max(0,h-2));
    },1200);
    return()=>clearInterval(id);
  },[started,zone]);

  function start(){setStarted(true);setHealth(100);setAmmo(30);setKills(0);setZone(46);setPos({x:50,y:52});setEnemies(START_ENEMIES);setMedkits(2);setMessage("Match started. Find targets, move and survive inside the safe zone.");}
  function fire(){
    if(!started||health<=0)return;
    if(ammo<=0){setMessage("Magazine empty. Press RELOAD or type reload.");return;}
    setAmmo(a=>a-1);
    setEnemies(old=>{
      if(!old.length){setMessage("All training opponents eliminated. You are the last player standing!");return old;}
      const nearest=old.reduce((best,e)=>Math.hypot(e.x-pos.x,e.y-pos.y)<Math.hypot(best.x-pos.x,best.y-pos.y)?e:best,old[0]);
      const dist=Math.hypot(nearest.x-pos.x,nearest.y-pos.y);
      if(dist>32){setMessage("Shot missed — move closer to a target.");return old;}
      const left=old.map(e=>e===nearest?{...e,hp:e.hp-20}:e).filter(e=>e.hp>0);
      if(left.length<old.length){setKills(k=>k+1);setMessage("Opponent eliminated. Keep moving and watch the safe zone.");}
      else setMessage("Hit confirmed. Target damaged.");
      return left;
    });
  }
  function reload(){if(started){setAmmo(30);setMessage("Magazine reloaded.");}}
  function heal(){if(started&&medkits>0){setMedkits(n=>n-1);setHealth(h=>Math.min(100,h+35));setMessage("Medkit used. Health restored.");}}
  function submit(e){e.preventDefault();const c=command.trim().toLowerCase();setCommand("");if(["fire","shoot","attack"].includes(c))fire();else if(["reload","mag"].includes(c))reload();else if(["heal","medkit"].includes(c))heal();else if(c==="north"||c==="up")move(0,-5);else if(c==="south"||c==="down")move(0,5);else if(c==="left")move(-5,0);else if(c==="right")move(5,0);else setMessage("Command not recognised. Try fire, reload, heal, north, south, left or right.");}
  const css=`
  .br-root{background:#101010;color:#f4f4f4;border:1px solid #333;border-radius:22px;padding:clamp(14px,3vw,26px);max-width:1050px;margin:20px auto;font-family:inherit}
  .br-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.br-kicker{font-size:11px;letter-spacing:2px;color:#aaa}
  .br-title{font-size:clamp(25px,5vw,40px);font-weight:850;margin:7px 0 16px}
  .br-hud{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
  .br-stat{background:#1d1d1d;border:1px solid #333;border-radius:10px;padding:10px}.br-stat small{display:block;color:#999;font-size:10px;letter-spacing:1px}.br-stat b{font-size:20px}
  .br-map{height:360px;border:1px solid #555;border-radius:14px;position:relative;overflow:hidden;background:repeating-linear-gradient(0deg,transparent 0 39px,#292929 40px),repeating-linear-gradient(90deg,transparent 0 39px,#292929 40px),#171b18}
  .br-zone{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:var(--zone);height:var(--zone);border:2px solid #ddd;border-radius:50%;box-shadow:0 0 0 999px #0008;pointer-events:none}
  .br-player,.br-bot{position:absolute;transform:translate(-50%,-50%);border-radius:50%;z-index:2}
  .br-player{width:17px;height:17px;background:#fff;border:3px solid #111;box-shadow:0 0 0 5px #fff5}
  .br-bot{width:13px;height:13px;background:#999;border:2px solid #111}
  .br-reticle{position:absolute;left:50%;top:50%;width:24px;height:24px;transform:translate(-50%,-50%);border:1px solid #aaa;border-radius:50%;z-index:3}
  .br-first .br-player{display:none}.br-first .br-reticle{width:30px;height:30px}
  .br-message{padding:12px;background:#202020;border:1px solid #383838;border-radius:10px;margin:12px 0;color:#ddd;min-height:44px}
  .br-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.br-btn{border:1px solid #555;background:#242424;color:#fff;border-radius:9px;padding:11px 14px;font-weight:700;cursor:pointer}.br-btn:hover:not(:disabled){background:#444}.br-btn:disabled{opacity:.4}
  .br-primary{background:#f2f2f2;color:#111;border-color:#fff}.br-command{display:flex;gap:8px}.br-command input{flex:1;min-width:0;background:#080808;color:#fff;border:1px solid #555;border-radius:9px;padding:12px}
  .br-note{font-size:12px;color:#999;line-height:1.6}
  @media(max-width:560px){.br-hud{grid-template-columns:repeat(2,1fr)}.br-map{height:300px}}
  `;
  return <section className="br-root"><style>{css}</style>
    <div className="br-head"><span className="br-kicker">RISEUP · BATTLE ARENA</span><span className="br-kicker">SOLO TRAINING · AI TARGETS</span></div>
    <h2 className="br-title">Battle Royale</h2>
    <div className="br-hud">
      <div className="br-stat"><small>HEALTH</small><b>{health}%</b></div><div className="br-stat"><small>AMMO</small><b>{ammo}/30</b></div><div className="br-stat"><small>ELIMINATIONS</small><b>{kills}</b></div><div className="br-stat"><small>MEDKITS</small><b>{medkits}</b></div>
    </div>
    <div className={`br-map ${view==="first"?"br-first":""}`} style={{"--zone":`${zone*2}%`}}>
      <div className="br-zone"/>{enemies.map((e,i)=><span key={i} className="br-bot" style={{left:`${e.x}%`,top:`${e.y}%`}}/>)}<span className="br-player" style={{left:`${pos.x}%`,top:`${pos.y}%`}}/><span className="br-reticle"/>
    </div>
    <div className="br-message" role="status">{health<=0?"You were eliminated. Start a new match to try again.":message}</div>
    <div className="br-actions">
      {!started||health<=0?<button className="br-btn br-primary" onClick={start}>START MATCH</button>:<>
        <button className="br-btn" onClick={fire}>FIRE / SPACE</button><button className="br-btn" onClick={reload}>RELOAD / R</button><button className="br-btn" onClick={heal} disabled={!medkits}>MEDKIT</button>
      </>}
      <button className="br-btn" onClick={()=>setView(v=>v==="third"?"first":"third")}>CAMERA: {view==="third"?"THIRD":"FIRST"} PERSON</button>
    </div>
    <div className="br-actions">
      <button className="br-btn" onClick={()=>move(0,-5)} disabled={!started}>▲ NORTH</button>
      <button className="br-btn" onClick={()=>move(-5,0)} disabled={!started}>◀ LEFT</button>
      <button className="br-btn" onClick={()=>move(0,5)} disabled={!started}>▼ SOUTH</button>
      <button className="br-btn" onClick={()=>move(5,0)} disabled={!started}>RIGHT ▶</button>
    </div>
    <form className="br-command" onSubmit={submit}><input value={command} onChange={e=>setCommand(e.target.value)} placeholder="Type command: fire, reload, heal, north..." aria-label="Battle command"/><button className="br-btn br-primary" disabled={!started}>SEND</button></form>
    <p className="br-note">Prototype: WASD / arrow keys move, Space fires, R reloads. The map, AI targets, safe zone and camera toggle are local training mechanics. Online 50-player rooms, Solo/Duo/Squad matchmaking, loot and network sync are not connected yet.</p>
  </section>;
}
