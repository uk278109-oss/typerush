import { ArrowRight, BookOpen, Brain, Target, Zap } from "lucide-react";

const articles = [
  { tag: "MINDSET", title: "Progress beats perfection", text: "You do not need to be perfect on day one. Practise a little, notice one improvement, and return tomorrow.", action: "Set a small goal", icon: Target },
  { tag: "TYPING", title: "Accuracy builds speed", text: "Start at a pace where you can stay accurate. Smooth, correct movement becomes faster with consistent practice.", action: "Practise with focus", icon: Zap },
  { tag: "DIGITAL SKILLS", title: "Learn skills that open doors", text: "Typing, spreadsheets, presentations and clear emails are useful in school, business and many workplaces.", action: "Explore Learning World", icon: BookOpen },
  { tag: "CONFIDENCE", title: "One lesson can change your day", text: "Choose one thing you have been avoiding, learn the first step, and give yourself credit for starting.", action: "Keep learning", icon: Brain },
];

export default function MotivationHub() {
  return <section className="rise-motivation">
    <div className="rise-motivation-intro"><span className="rise-motivation-mark">RISEUP / DAILY</span><h2>Your next step matters.</h2><p>Build confidence through small actions you can repeat every day.</p></div>
    <div className="rise-motivation-grid">{articles.map(({tag,title,text,action,icon:Icon}) => <article className="rise-motivation-card" key={title}><div className="rise-motivation-card-top"><span>{tag}</span><Icon size={19}/></div><h3>{title}</h3><p>{text}</p><div className="rise-motivation-action">{action}<ArrowRight size={15}/></div></article>)}</div>
    <p className="rise-motivation-quote">“The future gets brighter when you keep showing up.”</p>
  </section>;
}
