import { useState } from "react";
import {
  Keyboard, Trophy, Users, Target, Zap, Flame, Menu, Swords, UserRound,
  ChevronRight, BookOpen, Crosshair, Crown, Sparkles, Gamepad2, GraduationCap,
  Medal, Clock3, Star, ArrowUpRight, Shield, Rocket, FileSpreadsheet, Presentation, Briefcase, Volume2, VolumeX
} from "lucide-react";
import { playSound } from "./lib/sounds";
import TypingGame from "./components/TypingGame";
import WordAttack from "./components/WordAttack";
import ShootingRange from "./components/ShootingRange";
import MasterLearningHub from "./components/MasterLearningHub";
import Membership from "./components/Membership";

const navGroups = [
  { label: "YOUR ARENA", items: [
    ["Dashboard", Gamepad2], ["Solo Practice", Keyboard], ["Online Race", Swords],
    ["Word Attack", Zap], ["Level Challenge", Trophy], ["Shooting Range", Crosshair]
  ]},
  { label: "GROW & COMPETE", items: [
    ["Learning World", GraduationCap], ["Leaderboard", Crown], ["My Profile", UserRound], ["Membership", Sparkles]
  ]}
];

export default function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem("tr-best-wpm") || 0));
  const [xp, setXp] = useState(() => Number(localStorage.getItem("tr-v12-xp") || 0));
  const [completed, setCompleted] = useState(() => Number(localStorage.getItem("tr-v12-lessons") || 0));
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem("tr-sound-enabled") !== "0");

  function awardXP(amount) {
    playSound("reward");
    setXp(v => { const n=v+amount; localStorage.setItem("tr-v12-xp", String(n)); return n; });
  }
  function saveBest(value) {
    setBest(v => { const n=Math.max(v, Number(value)||0); localStorage.setItem("tr-best-wpm",String(n)); return n; });
  }
  function completeLesson() {
    setCompleted(v => { const n=v+1; localStorage.setItem("tr-v12-lessons",String(n)); return n; });
    awardXP(25);
  }
  function awardDailyXP(key, amount) {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const storageKey = `tr-v12-${key}-${day}`;
    if (localStorage.getItem(storageKey) === "1") return;
    localStorage.setItem(storageKey, "1");
    awardXP(amount);
  }
  const level = Math.floor(xp / 250) + 1;

  const choose = name => { setActive(name); setMobileOpen(false); };
  return <div className="app-shell" onClickCapture={e => { if (e.target.closest("button")) playSound("click"); }} onKeyDownCapture={e => { if ((e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") && e.key.length === 1) playSound("key"); }}>
    {mobileOpen && <button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Close menu"/>}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <button className="brand" onClick={()=>choose("Dashboard")}><span className="brand-mark"><Keyboard size={21}/></span><span>TYPE<span className="brand-accent">RUSH</span></span></button>
      <div className="season-card"><div className="season-orb"><Sparkles size={18}/></div><div><b>SEASON 01</b><small>LOCAL BUILD</small></div></div>
      {navGroups.map(group=><div className="nav-group" key={group.label}><div className="side-label">{group.label}</div>{group.items.map(([name,Icon])=><button key={name} onClick={()=>choose(name)} className={`nav-item ${active===name?"active":""}`}><Icon size={17}/>{name}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar">G</div><div><strong>Guest Player</strong><small>Level {level} · Rookie</small></div></div><p>Your progress is saved on this device.</p><button className="outline-btn" onClick={()=>choose("My Profile")}>View player profile</button></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open menu"><Menu/></button><div className="breadcrumb">TYPE RUSH <ChevronRight size={14}/> <strong>{active.toUpperCase()}</strong></div><div className="top-actions"><div className="xp-pill"><Sparkles size={13}/><b>{xp} XP</b></div><button className="sound-toggle" aria-label={soundEnabled?"Mute sound effects":"Enable sound effects"} title="Sound effects" onClick={()=>{const next=!soundEnabled;setSoundEnabled(next);localStorage.setItem("tr-sound-enabled",next?"1":"0");if(next)playSound("reward");}}>{soundEnabled?<Volume2 size={17}/>:<VolumeX size={17}/>}</button><button className="sign-in" onClick={()=>choose("My Profile")}>Guest profile</button></div></header>

      {active==="Dashboard" && <Dashboard choose={choose} best={best} xp={xp} level={level} completed={completed}/>}
      {active==="Solo Practice" && <><PageHeading eyebrow="TRAIN YOUR SKILLS" title={<>Find your <em>rhythm.</em></>} sub="Build speed, accuracy and confidence one session at a time."/><TypingGame onResult={r=>{saveBest(r.wpm);if(r.wpm>=10&&r.accuracy>=85)awardDailyXP("tr-solo-practice",10);}}/></>}
      {active==="Online Race" && <RaceLobby awardXP={awardXP}/>}
      {active==="Word Attack" && <><PageHeading eyebrow="ARCADE MODE · TYPE TO ATTACK" title={<>Words are your <em>weapons.</em></>} sub="Type each target before it reaches your base. How long can you survive?"/><WordAttack onWin={()=>awardDailyXP("tr-word-attack",15)}/></>}
      {active==="Level Challenge" && <LevelChallenge awardXP={awardXP} saveBest={saveBest}/>}
      {active==="Shooting Range" && <><PageHeading eyebrow="ARCADE TRAINING · TARGET PRACTICE" title={<>Lock on. <em>Type. Fire.</em></>} sub="Hit each target by typing its word. Improve your reflexes and precision."/><ShootingRange onWin={()=>awardDailyXP("tr-shooting-range",15)}/></>}
      {active==="Learning World" && <><PageHeading eyebrow="SKILLS THAT LEVEL YOU UP" title={<>Play. Learn. <em>Grow.</em></>} sub="Practical computer skills taught through short lessons and challenges."/><MasterLearningHub onComplete={completeLesson}/></>}
      {active==="Leaderboard" && <Leaderboard best={best} xp={xp}/>}
      {active==="My Profile" && <Profile best={best} xp={xp} level={level} completed={completed}/>}
      {active==="Membership" && <Membership/>}
      <footer>© 2026 TYPERUSH <span>TYPE FASTER. PLAY SMARTER. LEVEL UP.</span></footer>
    </main>
  </div>;
}

function PageHeading({eyebrow,title,sub}) { return <section className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="muted">{sub}</p></div><div className="heading-stamp"><Shield size={21}/><span>PLAYER<br/>ONE</span></div></section>; }

function Dashboard({choose,best,xp,level,completed}) {
  const games=[
    {name:"Typing Practice",desc:"Build speed, accuracy and confidence",icon:Keyboard,tag:"START HERE",color:"mint",action:"Solo Practice"},
    {name:"Speed Race",desc:"Race the clock and beat your best",icon:Zap,tag:"CHALLENGE",color:"blue",action:"Solo Practice"},
    {name:"Word Attack",desc:"Defend your base with quick typing",icon:Crosshair,tag:"ARCADE",color:"orange",action:"Word Attack"},
    {name:"Excel Skills",desc:"Formulas, tables and useful reports",icon:FileSpreadsheet,tag:"PRACTICAL SKILLS",color:"green",action:"Learning World"},
    {name:"PowerPoint Skills",desc:"Create clear, polished presentations",icon:Presentation,tag:"PRACTICAL SKILLS",color:"purple",action:"Learning World"},
    {name:"Job-Ready Skills",desc:"Computer confidence for the workplace",icon:Briefcase,tag:"CAREER",color:"pink",action:"Learning World"}
  ];
  return <>
    <section className="hero-banner playful-hero"><div className="hero-copy"><div className="hero-kicker"><span className="hero-dot"/> PLAY · PRACTICE · LEVEL UP</div><h1>Type fast.<br/><span>Dream big!</span></h1><p>Get faster at typing, master useful computer skills<br/>and build confidence for your future.</p><button className="hero-cta" onClick={()=>choose("Solo Practice")}>Khelein <ArrowUpRight size={18}/></button><div className="hero-mini-goals"><span><Target size={15}/> Aaj ka goal: 10 min</span><span><Trophy size={15}/> Next: Level {level+1}</span></div></div>
      <div className="mascot-scene" aria-label="Friendly student mascot practising on a keyboard"><div className="mascot-spark spark-a" aria-hidden="true"/><div className="mascot-spark spark-b" aria-hidden="true"/><div className="mascot-head"><span className="mascot-hair"/><i className="eye eye-left"/><i className="eye eye-right"/><span className="mascot-smile"/></div><div className="mascot-body"><span className="hoodie-mark"><Zap size={27}/></span><span className="mascot-arm"/><span className="mascot-hand" aria-hidden="true"><i/><i/><i/><i/><b/></span></div><div className="desk-top"><div className="desk-keyboard"><div className="keyboard-row">{["Q","W","E","R","T","Y","U","I","O","P"].map(k=><i key={k}>{k}</i>)}</div><div className="keyboard-row">{["A","S","D","F","G","H","J","K","L"].map(k=><i key={k}>{k}</i>)}</div><div className="keyboard-row">{["⇧","Z","X","C","V","B","N","M","↵"].map(k=><i key={k}>{k}</i>)}</div><div className="space-key"/></div></div><div className="mascot-caption">YOU'VE GOT THIS!</div></div><div className="hero-grid"/></section>
    <div className="dashboard-stats"><Metric icon={<Zap/>} label="PERSONAL BEST" value={best?`${best} WPM`:"Start your first test"} /><Metric icon={<Sparkles/>} label="TOTAL XP" value={xp}/><Metric icon={<Medal/>} label="PLAYER LEVEL" value={level}/><Metric icon={<BookOpen/>} label="LESSONS DONE" value={completed}/></div>
    <section className="section-block"><div className="section-title"><div><div className="eyebrow">PICK YOUR NEXT ADVENTURE</div><h2>Play, learn & grow</h2></div><span className="section-note">YOUR SKILL JOURNEY</span></div><div className="game-grid">{games.map(g=><button key={g.name} className={`game-card ${g.color}`} onClick={()=>choose(g.action)}><div className="game-card-top"><span className="game-icon"><g.icon size={23}/></span><span className="game-tag">{g.tag}</span></div><div className="game-card-info"><h3>{g.name}</h3><p>{g.desc}</p></div><span className="card-arrow"><ArrowUpRight size={18}/></span></button>)}</div></section>
    <section className="bottom-promo"><div className="promo-icon"><GraduationCap size={25}/></div><div><b>Small steps. Real-world skills.</b><p>Learn Excel and PowerPoint through lessons and practical activities. Track your progress as you go.</p></div><button className="secondary-btn" onClick={()=>choose("Learning World")}>Explore learning <ChevronRight size={15}/></button></section>
  </>;
}
function Metric({icon,label,value}){return <div className="metric-card"><span>{icon}</span><div><small>{label}</small><b>{value}</b></div></div>}
function RaceLobby() {
 return <><PageHeading eyebrow="MULTIPLAYER ARENA" title={<>Race with the <em>world.</em></>} sub="Real opponents, live race rooms and fair results require the secure online service."/><div className="race-feature"><div className="race-copy"><div className="eyebrow">ONLINE MULTIPLAYER · NOT LIVE YET</div><h2>Real players.<br/>Real races.</h2><p>Online matchmaking is not enabled yet. We will not show computer bots or pretend that a local simulation is a live multiplayer race.</p><div className="inline-note">Backend requirement: player accounts, Supabase Realtime rooms, server-validated race results and anti-cheat checks.</div></div><div className="race-track"><div className="eyebrow">SERVICE STATUS</div><h3>Not connected</h3><p className="muted">No live rooms are being advertised.</p><span className="service-status">OFFLINE · SETUP REQUIRED</span></div></div><div className="info-grid"><Info title="Public matchmaking" text="Will be enabled after realtime matchmaking and server validation are deployed."/><Info title="Private rooms" text="Room codes and invitations will be added with authenticated player accounts."/><Info title="Fair leaderboards" text="Rankings will use verified match results, not browser-submitted scores." /></div></>;
}
function LevelChallenge({awardXP,saveBest}) {
 const [mission,setMission]=useState(null);
 const [done,setDone]=useState(()=>{try{return JSON.parse(localStorage.getItem("tr-v12-missions-done")||"[]")}catch{return []}});
 const missions=[{id:"01",name:"Warm-up",description:"Reach 10 WPM with at least 90% accuracy in 30 seconds.",difficulty:"Easy",xp:20,duration:30,wpm:10,accuracy:90},{id:"02",name:"Speed builder",description:"Reach 25 WPM with at least 90% accuracy in 30 seconds.",difficulty:"Easy",xp:30,duration:30,wpm:25,accuracy:90},{id:"03",name:"Precision pro",description:"Reach 25 WPM with at least 95% accuracy in 60 seconds.",difficulty:"Medium",xp:40,duration:60,wpm:25,accuracy:95},{id:"04",name:"Keyboard master",description:"Reach 40 WPM with at least 95% accuracy in 60 seconds.",difficulty:"Hard",xp:60,duration:60,wpm:40,accuracy:95}];
 if(mission){return <><PageHeading eyebrow={`MISSION ${mission.id} · ${mission.difficulty.toUpperCase()}`} title={<>Complete the <em>challenge.</em></>} sub={mission.description}/><TypingGame key={mission.id} durationDefault={mission.duration} challenge={mission} onResult={result=>{saveBest(result.wpm);if(result.wpm>=mission.wpm&&result.accuracy>=mission.accuracy){const next=[...done,mission.id];if(!done.includes(mission.id)){setDone(next);localStorage.setItem("tr-v12-missions-done",JSON.stringify(next));awardXP(mission.xp)}setMission(null)}else{setMission(null);window.alert(`Mission not completed. Required ${mission.wpm} WPM and ${mission.accuracy}% accuracy. Your result: ${result.wpm} WPM and ${result.accuracy}%. Try again.`)}}}/></>}
 return <><PageHeading eyebrow="MISSION MAP · WORLD 01" title={<>Prove your <em>skills.</em></>} sub="Each mission is verified against your actual typing speed and accuracy."/><div className="mission-panel"><div className="mission-top"><div><div className="eyebrow">THE TRAINING GROUNDS</div><h2>Starter campaign</h2></div><span className="mission-count">{done.length}/{missions.length} COMPLETE</span></div>{missions.map(m=><div className={`mission-row ${done.includes(m.id)?"mission-done":""}`} key={m.id}><div className="mission-number">{done.includes(m.id)?<Star size={17}/>:m.id}</div><div className="mission-text"><b>{m.name}</b><p>{m.description}</p></div><span className="difficulty">{m.difficulty}</span><span className="mission-xp">+{m.xp} XP</span><button className="mission-btn" onClick={()=>setMission(m)}>{done.includes(m.id)?"Replay":"Start"}</button></div>)}</div><p className="muted small-disclaimer">Mission completion and XP are saved in this browser. The typing result is checked against the mission requirements.</p></>;
}
function Leaderboard({best,xp}){return <><PageHeading eyebrow="GLOBAL COMPETITION" title={<>Chase the <em>crown.</em></>} sub="Your personal stats are shown below. Global rankings activate with online accounts."/><div className="leader-panel"><Crown size={35}/><h2>Leaderboard coming online</h2><p>Connect your account when multiplayer launches to compete on global, weekly and friends rankings.</p><div className="leader-self"><span className="avatar">G</span><div><b>Guest Player</b><small>Your local record</small></div><strong>{best||0} WPM · {xp} XP</strong></div></div></>}
function Profile({best,xp,level,completed}){return <><PageHeading eyebrow="PLAYER IDENTITY" title={<>Your player <em>profile.</em></>} sub="Your local progress and achievements at a glance."/><div className="profile-panel"><div className="profile-avatar">G</div><div className="profile-main"><div className="eyebrow">GUEST PLAYER</div><h2>Rookie Runner</h2><p>Level {level} · {xp} XP earned</p><div className="level-track"><span style={{width:`${(xp%250)/250*100}%`}}/></div><small>{xp%250}/250 XP TO NEXT LEVEL</small></div></div><div className="dashboard-stats profile-stats"><Metric icon={<Zap/>} label="BEST WPM" value={best||"—"}/><Metric icon={<Sparkles/>} label="TOTAL XP" value={xp}/><Metric icon={<Medal/>} label="LEVEL" value={level}/><Metric icon={<BookOpen/>} label="LESSONS" value={completed}/></div><div className="inline-note">This starter saves progress in this browser only. Create-account sync and cross-device profiles require Supabase setup.</div></>}
function Info({title,text}){return <div className="info-card"><b>{title}</b><p>{text}</p></div>}
