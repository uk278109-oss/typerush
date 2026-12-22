import { useEffect, useRef, useState } from "react";
import { Keyboard, Menu, X, ChevronDown, ChevronRight, Users, Trophy, TrendingUp, Zap, BookOpen, Crosshair, Swords, Target, UserRound, Settings, Crown, Sparkles, Shield, ArrowRight, Volume2, VolumeX, Heart } from "lucide-react";
import { playSound } from "./lib/sounds";
import TypingGame from "./components/TypingGame";
import WordAttack from "./components/WordAttack";
import ShootingRange from "./components/ShootingRange";
import MasterLearningHub from "./components/MasterLearningHub";
import Membership from "./components/Membership";
import RaceGarage from "./components/RaceGarage";
import MotivationHub from "./components/MotivationHub";
import { supabase } from "./lib/supabase";

const menuItems = [
  ["Solo Practice", Keyboard], ["Online Race", Swords], ["Word Attack", Zap],
  ["Level Challenge", Trophy], ["Shooting Range", Crosshair], ["Learning World", BookOpen],
  ["My Profile", UserRound], ["Motivation Hub", Heart], ["Membership", Crown], ["Settings", Settings]
];

export default function App() {
  const [active, setActive] = useState("Dashboard");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem("tr-best-wpm") || 0));
  const [xp, setXp] = useState(() => Number(localStorage.getItem("tr-v12-xp") || 0));
  const [completed, setCompleted] = useState(() => Number(localStorage.getItem("tr-v12-lessons") || 0));
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem("tr-sound-enabled") !== "0");
  const [authUser, setAuthUser] = useState(null);
  const profileRef = useRef(null);
  const level = Math.floor(xp / 250) + 1;
  const focusMode = ["Solo Practice", "Word Attack", "Shooting Range", "Level Challenge"].includes(active);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setAuthUser(data.session?.user || null); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setAuthUser(session?.user || null));
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const close = e => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  useEffect(() => {
    if (!window.history.state?.khKeyHit) {
      window.history.replaceState({ khKeyHit: true, active: "Dashboard" }, "", window.location.href);
    }
    const onPopState = event => {
      const next = event.state?.khKeyHit ? event.state.active : "Dashboard";
      setActive(next || "Dashboard");
      setProfileOpen(false);
      setMobileOpen(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function choose(name) {
    if (name !== active) window.history.pushState({ khKeyHit: true, active: name }, "", `#${encodeURIComponent(name.toLowerCase().replace(/\s+/g, "-"))}`);
    setActive(name); setProfileOpen(false); setMobileOpen(false); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goBack() {
    if (window.history.state?.khKeyHit && window.history.length > 1) window.history.back();
    else choose("Dashboard");
  }
  function awardXP(amount) { if (soundEnabled) playSound("reward"); setXp(v => { const n = v + amount; localStorage.setItem("tr-v12-xp", String(n)); return n; }); }
  function saveBest(value) { setBest(v => { const n = Math.max(v, Number(value) || 0); localStorage.setItem("tr-best-wpm", String(n)); return n; }); }
  function dailyXP(key, amount) {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());
    const k = `tr-v12-${key}-${day}`;
    if (localStorage.getItem(k) === "1") return;
    localStorage.setItem(k, "1"); awardXP(amount);
  }
  function completeLesson() { setCompleted(v => { const n = v + 1; localStorage.setItem("tr-v12-lessons", String(n)); return n; }); awardXP(25); }

  return <div className={`tr-app ${focusMode ? "tr-focus" : ""}`}>
    {!focusMode && <header className="tr-header">
      <button className="tr-brand" onClick={() => choose("Dashboard")} aria-label="RISEUP dashboard"><span className="tr-brand-icon"><Keyboard size={20}/></span><span>RISEUP</span></button>
      <nav className="tr-nav" aria-label="Main navigation">{["Dashboard", "Practice", "Race", "Learn", "Leaderboard"].map(tab => <button key={tab} className={active === tab || (tab === "Practice" && active === "Solo Practice") || (tab === "Race" && active === "Online Race") || (tab === "Learn" && active === "Learning World") ? "selected" : ""} onClick={() => choose(({Practice:"Solo Practice",Race:"Online Race",Learn:"Learning World"})[tab] || tab)}>{tab}</button>)}</nav>
      <div className="tr-header-right">
        <button className="tr-sound" onClick={() => { const n = !soundEnabled; setSoundEnabled(n); localStorage.setItem("tr-sound-enabled", n ? "1" : "0"); }} aria-label="Toggle sound">{soundEnabled ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>
        <div className="tr-profile-wrap" ref={profileRef}><button className="tr-profile" onClick={() => setProfileOpen(v => !v)}><span className="tr-avatar">{authUser?.email?.[0]?.toUpperCase() || "G"}</span><span className="tr-profile-copy"><b>{authUser?.email?.split("@")[0] || "Guest"}</b><small>{authUser ? "RISEUP account" : `Level ${level}`}</small></span><ChevronDown size={15}/></button>
          {profileOpen && <div className="tr-dropdown">{menuItems.map(([label, Icon]) => <button key={label} onClick={() => choose(label)}><Icon size={16}/>{label}<ChevronRight size={14}/></button>)}</div>}
        </div>
        <button className="tr-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
      </div>
    </header>}
    {mobileOpen && <div className="tr-mobile-shade" onClick={() => setMobileOpen(false)}><aside className="tr-mobile-drawer" onClick={e => e.stopPropagation()}><div className="tr-drawer-head"><b>RISEUP</b><button onClick={() => setMobileOpen(false)} aria-label="Close menu"><X/></button></div>{["Dashboard","Practice","Race","Learn","Leaderboard",...menuItems.map(x=>x[0])].map(label => <button key={label} onClick={() => choose(({Practice:"Solo Practice",Race:"Online Race",Learn:"Learning World"})[label] || label)}>{label}<ChevronRight size={15}/></button>)}</aside></div>}

    <main className={`tr-main ${active === "Dashboard" ? "" : "tr-has-back"}`} key={active}>
      {active !== "Dashboard" && <div className="tr-back-row"><button type="button" className="tr-back-button" onClick={goBack} aria-label="Go back"><ChevronRight size={16}/> Back</button></div>}
      {active === "Dashboard" && <Dashboard onStart={() => choose("Mode Select")} onChoose={choose}/>}
      {active === "Mode Select" && <ModeSelect onBegin={() => choose("Solo Practice")}/>}
      {active === "Solo Practice" && <TypingGame onResult={r => { saveBest(r.wpm); if (r.wpm >= 10 && r.accuracy >= 85) dailyXP("solo-practice", 10); }}/>}
      {active === "Online Race" && <RacePage/>}
      {active === "Word Attack" && <><PageHeading eyebrow="ARCADE MODE" title="Word Attack" sub="Type the falling targets before they reach your base."/><WordAttack onAddXp={amount => awardXP(amount)}/></>}
      {active === "Shooting Range" && <><PageHeading eyebrow="ARCADE TRAINING" title="Shooting Range" sub="Lock on, type and fire."/><ShootingRange onWin={() => dailyXP("shooting-range", 15)}/></>}
      {active === "Learning World" && <><PageHeading eyebrow="SKILLS THAT LEVEL YOU UP" title="Learning World" sub="Build practical digital, office and career skills."/><MasterLearningHub onComplete={completeLesson}/></>}
      {active === "Leaderboard" && <SimplePage title="Leaderboard" text="Global rankings will appear when verified online multiplayer is connected."/>}
      {active === "Level Challenge" && <SimplePage title="Level Challenge" text="Beginner challenges are being prepared. Start with Solo Practice to build your typing skills."/>}
      {active === "My Profile" && <SimplePage title={authUser ? "My RISEUP Profile" : "Guest Profile"} text={`${authUser ? authUser.email + " · " : ""}Level ${level} · ${xp} XP · Best ${best} WPM · ${completed} lessons completed. ${authUser ? "Account membership and password settings are available under Membership." : "Sign in from Membership to connect your account."}`}/>}
      {active === "Motivation Hub" && <><PageHeading eyebrow="YOUR DAILY PROGRESS" title="Keep moving forward." sub="Small steps, real skills, stronger confidence."/><MotivationHub/></>}
      {active === "Membership" && <Membership/>}
      {active === "Settings" && <SimplePage title="Settings" text="Sound preferences can be changed using the sound control in the top bar."/>}
      {!focusMode && <footer className="tr-footer">© 2026 RISEUP <span>LEARN TODAY. RISE EVERY DAY.</span></footer>}
    </main>
  </div>;
}

function Dashboard({onStart,onChoose}) {
  return <>
    <section className="tr-hero">
      <div className="tr-hero-copy">
        <div className="tr-kicker"><i/> LEARN · PLAY · IMPROVE</div>
        <h1>Type fast.<br/><em>Dream big.</em></h1>
        <p>Build real typing speed, sharpen your digital skills and take the next step with confidence.</p>
        <button className="tr-start" onClick={onStart}>Start Typing <ArrowRight size={19}/></button>
        <div className="tr-hero-note"><Shield size={15}/> Your progress is saved automatically</div>
      </div>
      <div className="tr-hero-visual" aria-label="A professional learner using a keyboard">
        <div className="tr-orbit orbit-one"/>
        <div className="tr-orbit orbit-two"/>
        <div className="tr-desk">
          <div className="tr-monitor"><div className="tr-monitor-screen"><span>RISEUP</span><b>Practice</b><i/></div><div className="tr-monitor-neck"/><div className="tr-monitor-base"/></div>
          <div className="tr-learner">
            <div className="tr-head"><div className="tr-hair"/><div className="tr-face"/></div>
            <div className="tr-shirt"/><div className="tr-arm arm-left"/><div className="tr-arm arm-right"/>
          </div>
          <div className="tr-keyboard">{["Q","W","E","R","T","Y","U","I","O","P","A","S","D","F","G","H","J","K","L","Z","X","C","V","B","N","M"].map(key => <span key={key}>{key}</span>)}</div>
        </div>
        <div className="tr-speed-chip"><span>GOAL</span><strong>60 <small>WPM</small></strong></div>
        <div className="tr-streak-chip"><Zap size={15}/><span><b>Daily goal</b><small>keep your rhythm</small></span></div>
      </div>
    </section>
    <section className="tr-feature-cards">
      <button className="tr-feature" onClick={() => onChoose("Solo Practice")}><span className="tr-feature-icon"><Keyboard size={22}/></span><span><b>Build Your Speed</b><small>Focused solo training</small></span><ChevronRight size={17}/></button>
      <button className="tr-feature" onClick={() => onChoose("Online Race")}><span className="tr-feature-icon"><Users size={22}/></span><span><b>Challenge a Race</b><small>Turn typing into motion</small></span><ChevronRight size={17}/></button>
      <button className="tr-feature" onClick={() => onChoose("Learning World")}><span className="tr-feature-icon"><TrendingUp size={22}/></span><span><b>Learn a New Skill</b><small>Explore the academy</small></span><ChevronRight size={17}/></button>
    </section>
    <section className="tr-daily">
      <div className="tr-daily-mark"><Sparkles size={20}/></div>
      <div><small>DAILY MOMENTUM</small><b>Small, consistent practice creates remarkable progress.</b></div>
      <button onClick={() => onChoose("Motivation Hub")}>Get motivated <ChevronRight size={16}/></button>
    </section>
  </>;
}
function ModeSelect({onBegin}) { return <section className="tr-mode-page"><div className="tr-kicker"><i/> CHOOSE YOUR EXPERIENCE</div><h1>Choose your <em>mode.</em></h1><p className="tr-mode-sub">Start with the learning path that fits your journey.</p><div className="tr-mode-grid"><article className="tr-mode-card beginner"><span className="tr-mode-icon"><Keyboard size={27}/></span><span className="tr-mode-status">AVAILABLE NOW</span><h2>Beginner</h2><p>Build your typing foundation, improve accuracy and unlock new skills step by step.</p><ul><li>Typing practice and skill building</li><li>Progressive challenges</li><li>Learning and arcade activities</li></ul><button className="tr-mode-cta" onClick={onBegin}>Start Beginner <ArrowRight size={17}/></button></article><article className="tr-mode-card pro"><span className="tr-mode-icon"><Crown size={27}/></span><span className="tr-mode-status soon">COMING SOON · PAID</span><h2>Pro</h2><p>Advanced training and premium challenges for serious skill development.</p><ul><li>Advanced skill paths</li><li>Professional challenges</li><li>Premium rewards and tools</li></ul><button className="tr-pro-cta" disabled>Coming Soon</button></article></div></section>; }
function PageHeading({eyebrow,title,sub}) { return <section className="tr-page-heading"><div className="tr-kicker">{eyebrow}</div><h1>{title}</h1><p>{sub}</p></section>; }
function SimplePage({title,text}) { return <section className="tr-simple"><div className="tr-kicker">RISEUP</div><h1>{title}</h1><p>{text}</p></section>; }
function RacePage() { return <><PageHeading eyebrow="RACING ARENA" title="Type. Drive. Win." sub="Your typing powers your car. Set a personal best and customise your ride."/><RaceGarage/></>; }
