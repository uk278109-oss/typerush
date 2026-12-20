import {useState} from "react";
import {playSound} from "../lib/sounds";
import {Crosshair,Target,RotateCcw,CheckCircle2} from "lucide-react";
const targets=["aim","focus","swift","laser","sharp","quick","skill","fire"];
export default function ShootingRange({onWin}){
 const [round,setRound]=useState(0),[input,setInput]=useState(""),[hits,setHits]=useState(0),[miss,setMiss]=useState(0),[done,setDone]=useState(false),[over,setOver]=useState(false);
 const target=targets[round];
 function fire(e){e.preventDefault();if(done||!input.trim())return;const correct=input.trim().toLowerCase()===target;playSound(correct?"correct":"wrong");const nextHits=hits+(correct?1:0),nextMiss=miss+(correct?0:1);setHits(nextHits);setMiss(nextMiss);setInput("");if(nextHits>=targets.length){setDone(true);onWin?.();return}if(round+1>=targets.length){setOver(true);return}setRound(r=>r+1)}
 function reset(){playSound("click");setRound(0);setInput("");setHits(0);setMiss(0);setDone(false);setOver(false)}
 return <div className="shooting-panel"><div className="shooting-hud"><span><Target size={17}/> TARGETS HIT <b>{hits}/{targets.length}</b></span><span>MISSES <b>{miss}</b></span></div><div className="shooting-stage"><div className="crosshair-art"><Crosshair size={86}/><span className="cross-dot"/></div><div className="shoot-target"><small>TARGET {Math.min(round+1,targets.length)} / {targets.length}</small><strong>{done?"RANGE CLEARED":over?"ROUND OVER":target}</strong></div>{(done||over)?<div className="shoot-success"><CheckCircle2 size={21}/> {done?"All targets hit!":"Targets finished. Try to hit all eight."} <button onClick={reset}>Play again</button></div>:<form className="arcade-form" onSubmit={fire}><input autoFocus value={input} onChange={e=>setInput(e.target.value)} placeholder="Type target to fire..." autoComplete="off"/><button className="primary-btn">FIRE</button></form>}</div><div className="arcade-tip">Eight targets appear in sequence. A wrong answer counts as a miss and moves to the next target.</div></div>
}
