import { useMemo, useState } from "react";
import { BookOpen, Keyboard, Mail, Command, FileSpreadsheet, BrainCircuit, Code2, ShieldCheck, Briefcase, Trophy, LockKeyhole, CheckCircle2, ArrowLeft, GraduationCap, Sparkles } from "lucide-react";
import { playSound } from "../lib/sounds";

const SKILLS = [
  { id:"typing", name:"Basic Typing", icon:Keyboard, color:"mint", description:"Keyboard confidence, speed, accuracy and real typing practice.", units:[
    ["Home-row control","Place your fingers on the home row: A S D F and J K L ;. Return to these keys after reaching elsewhere.","Type the home-row keys in order.","asdfjkl;","asdfjkl;"],
    ["Accuracy before speed","A steady rhythm with fewer mistakes builds a stronger typing foundation than rushing.","Type the word exactly as shown.","practice","practice"],
    ["Useful everyday text","Practise words and sentences you will use in messages, forms and everyday computer work.","Type this useful phrase.","thank you for your help","thank you for your help"]]},
  { id:"office", name:"Office & Emails", icon:Mail, color:"blue", description:"Professional communication, Word, PowerPoint and workplace tasks.", units:[
    ["Professional email subject","A useful subject line is short, specific and tells the reader what the email is about.","Write a clear subject for a meeting request.","Meeting request","meeting request"],
    ["Email greeting","A professional email usually begins with a polite greeting and the recipient's name when known.","Type a polite greeting.","Hello team,","hello team,"],
    ["Presentation structure","A clear presentation has an opening, a few key points and a concise conclusion.","Type the three-part structure.","introduction key points conclusion","introduction key points conclusion"]]},
  { id:"shortcuts", name:"Keyboard Shortcuts", icon:Command, color:"purple", description:"Save time with practical shortcuts for everyday computer work.", units:[
    ["Copy and paste","Ctrl+C copies selected content. Ctrl+V pastes it where your cursor is placed.","Which shortcut copies selected content?","Ctrl+C","ctrl+c"],
    ["Undo a change","Ctrl+Z reverses your most recent action in many desktop applications.","Type the undo shortcut.","Ctrl+Z","ctrl+z"],
    ["Save your work","Ctrl+S saves the current document in many common applications.","Type the save shortcut.","Ctrl+S","ctrl+s"]]},
  { id:"excel", name:"Excel Formulas", icon:FileSpreadsheet, color:"green", description:"Learn formulas, cell references, tables and useful spreadsheet tasks.", units:[
    ["SUM formula","SUM adds numbers from a selected range. For example, =SUM(A1:A5) adds cells A1 through A5.","Type the formula to add cells A1 through A5.","=SUM(A1:A5)","=sum(a1:a5)"],
    ["AVERAGE formula","AVERAGE calculates the mean of numbers in a range, useful for marks, costs and scores.","Type the formula for the average of B2 to B8.","=AVERAGE(B2:B8)","=average(b2:b8)"],
    ["COUNT formula","COUNT counts cells that contain numbers in a selected range.","Type the formula to count numeric cells C1 to C10.","=COUNT(C1:C10)","=count(c1:c10)"]]},
  { id:"ai", name:"AI & Coding", icon:BrainCircuit, color:"orange", description:"Use AI thoughtfully and build foundations in prompts and programming.", units:[
    ["Clear AI prompts","A useful prompt explains the task, context, constraints and desired output format.","Type the four prompt ingredients.","task context constraints format","task context constraints format"],
    ["HTML structure","HTML gives a web page its structure using elements such as headings, paragraphs and links.","Type the HTML heading opening tag.","<h1>","<h1>"],
    ["JavaScript variables","A const declaration creates a block-scoped binding that cannot be reassigned.","Type the JavaScript keyword for a constant.","const","const"]]}
];
const AGE_GROUPS = ["Kids · 6–12","Teens · 13–17","Adults · 18–59","Seniors · 60+"];
const STORE_KEY = "typerush-master-skills-v1";
function loadProgress(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||"{}")}catch{return {}}}
function tier(level){if(level<=20)return "Easy";if(level<=40)return "Medium";if(level<=60)return "Hard";if(level<=100)return "Advanced";if(level<=200)return "Pro";return "Expert"}
function unitFor(skill,level){return skill.units[(level-1)%skill.units.length]}
function normalize(v){return v.trim().toLowerCase().replace(/\s+/g," ")}

export default function MasterLearningHub({onComplete}){
 const [progress,setProgress]=useState(loadProgress);
 const [age,setAge]=useState(()=>localStorage.getItem("tr-age-group")||AGE_GROUPS[2]);
 const [active,setActive]=useState("typing");
 const [answer,setAnswer]=useState("");
 const [feedback,setFeedback]=useState("");
 const [showLesson,setShowLesson]=useState(false);
 const skill=SKILLS.find(s=>s.id===active)||SKILLS[0];
 const state=progress[active]||{level:1,xp:0,completed:0,best:0};
 const level=state.level||1;
 const unit=useMemo(()=>unitFor(skill,level),[skill,level]);
 const boss=level%20===0;
 const scaledHint=age.startsWith("Kids")?"Take your time. Read the example, then try it yourself.":age.startsWith("Seniors")?"You can increase text size in your device settings. There is no time limit for this lesson.":"Study the example, then complete the practical task.";
 function updateAge(v){setAge(v);localStorage.setItem("tr-age-group",v)}
 function submit(){if(normalize(answer)!==normalize(unit[4])){setFeedback("Not quite. Review the lesson and try again.");playSound("wrong");return}const next={...progress,[active]:{level:level+1,xp:(state.xp||0)+30,completed:(state.completed||0)+1,best:Math.max(state.best||0,level)}};setProgress(next);localStorage.setItem(STORE_KEY,JSON.stringify(next));setAnswer("");setFeedback(boss?"Boss challenge cleared! Your next level is unlocked.":"Correct! Your next level is unlocked.");playSound("reward");onComplete?.();}
 return <section className={`master-hub age-${age.startsWith("Kids")?"kids":age.startsWith("Seniors")?"seniors":"standard"}`}>
  <div className="master-intro"><div><div className="eyebrow">THE DIGITAL SKILLS ACADEMY</div><h2>Choose a skill. <em>Build your future.</em></h2><p>Five independent learning paths with unlimited progression. Your level and XP are saved on this device.</p></div><div className="academy-mark"><GraduationCap size={27}/><span>ALL AGES</span></div></div>
  <div className="age-selector"><label htmlFor="age-group">Learning experience</label><select id="age-group" value={age} onChange={e=>updateAge(e.target.value)}>{AGE_GROUPS.map(a=><option key={a}>{a}</option>)}</select><span>{scaledHint}</span></div>
  <div className="skill-tabs">{SKILLS.map(s=>{const Icon=s.icon,st=progress[s.id]||{level:1,xp:0};return <button key={s.id} onClick={()=>{setActive(s.id);setAnswer("");setFeedback("");setShowLesson(false)}} className={`skill-tab ${active===s.id?"selected":""} ${s.color}`}><Icon size={20}/><span>{s.name}</span><small>LEVEL {st.level||1}</small></button>})}</div>
  <div className="skill-overview"><div className="skill-overview-head"><div><div className="eyebrow">YOUR LEARNING PATH</div><h3>{skill.name}</h3><p>{skill.description}</p></div><div className="level-orb"><small>LEVEL</small><strong>{level}</strong><span>{tier(level)}</span></div></div>
   <div className="skill-stats"><div><small>SKILL XP</small><b>{state.xp||0}</b></div><div><small>LEVELS PASSED</small><b>{state.completed||0}</b></div><div><small>HIGHEST LEVEL</small><b>{state.best||0}</b></div><div><small>NEXT MILESTONE</small><b>{Math.ceil(level/20)*20}</b></div></div>
   <div className="level-progress"><div><span>Progress to next level</span><b>{state.xp?state.xp%100:0}/100 XP</b></div><div className="progress-track"><i style={{width:`${(state.xp||0)%100}%`}}/></div></div>
   <div className={`current-lesson ${boss?"boss-lesson":""}`}><div className="lesson-meta"><span>{boss?<><Trophy size={14}/> MILESTONE BOSS</>:<><BookOpen size={14}/> LEVEL {level} LESSON</>}</span><b>{tier(level)} · +30 XP</b></div><h4>{boss?`Boss Challenge: ${unit[0]}`:unit[0]}</h4><p>{unit[1]}</p><div className="practice-task"><b>Practical task</b><p>{unit[2]}</p><div className="example-line"><span>EXAMPLE</span><code>{unit[3]}</code></div></div>
    {!showLesson?<button className="primary-btn" onClick={()=>setShowLesson(true)}>Start this level</button>:<div className="level-answer"><label htmlFor="level-answer">Your answer</label><input id="level-answer" value={answer} onChange={e=>{setAnswer(e.target.value);setFeedback("")}} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="Type your answer here" autoComplete="off"/><button className="primary-btn" onClick={submit}>Check & unlock next level</button>{feedback&&<p className="level-feedback" role="status">{feedback}</p>}</div>}
   </div>
   <div className="milestone-note"><LockKeyhole size={16}/><span>Every 20 levels brings a special boss challenge and milestone reward. Difficulty keeps scaling after level 200.</span></div>
  </div>
  <div className="academy-foot"><ShieldCheck size={17}/> Progress is stored locally in this browser. Account-based cross-device sync can be connected in the backend phase.</div>
 </section>;
}
