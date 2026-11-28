import React, { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCheck, ChevronDown, CircleCheck, GraduationCap, LayoutGrid, Menu, Play, RotateCcw, ShieldCheck, Users, X } from 'lucide-react';
import { DAYS, SAMPLE_ENTRIES, findClashes, findSampleCover, previewClashingMove } from './marketing-demo';
import './marketing.css';

const contactUrl = import.meta.env.VITE_SALES_URL?.trim();
const salesUrl = contactUrl && /^(https:\/\/|mailto:)/i.test(contactUrl) ? contactUrl : null;

function Brand({ footer = false }) {
  return <a className={`m-brand${footer ? ' m-brand-footer' : ''}`} href="/" aria-label="Schedulo home">
    <span className="m-brand-symbol"><span /><span /><span /><span /></span><span>schedulo<span className="m-brand-dot">.</span></span>
  </a>;
}

function ActionLink({ children, href = '/signup', secondary = false, className = '' }) {
  return <a className={`m-button ${secondary ? 'm-button-secondary' : 'm-button-primary'} ${className}`} href={href}>{children}<ArrowUpRight size={18} aria-hidden="true" /></a>;
}

function ScheduleBoard({ compact = false, view = 'class', empty = false }) {
  const entries = SAMPLE_ENTRIES.filter((entry) => view === 'class' ? entry.className === '7 A' : entry.teacher === 'Priya Rao');
  return <div className={`m-board-wrap${compact ? ' m-board-compact' : ''}`} tabIndex={0} role="region" aria-label="Sample weekly timetable. Scroll horizontally on small screens.">
    <table className="m-board">
      <caption className="m-sr-only">{view === 'class' ? 'Class 7 A' : 'Priya Rao'} sample timetable, first four periods</caption>
      <thead><tr><th scope="col">Period</th>{DAYS.map((day) => <th scope="col" key={day}>{day}</th>)}</tr></thead>
      <tbody>{[1, 2, 3, 4].map((period) => <React.Fragment key={period}>
        {period === 3 && <tr className="m-break-row"><th scope="row">10:20</th><td colSpan={5}><span>Take a break. Everything’s in place.</span></td></tr>}
        <tr><th scope="row"><b>{String(period).padStart(2, '0')}</b><small>{['09:00', '09:40', '10:40', '11:20'][period - 1]}</small></th>{DAYS.map((day) => {
          const entry = entries.find((item) => item.day === day && item.period === period);
          return <td key={day}>{empty ? <div className="m-empty-slot"><span>Open period</span></div> : entry ? <div className={`m-lesson m-tone-${entry.tone}`}><strong>{entry.short}</strong><small>{view === 'class' ? entry.teacher.split(' ')[0] : `Class ${entry.className}`}</small></div> : <div className="m-empty-slot"><span>Available</span></div>}</td>;
        })}</tr>
      </React.Fragment>)}</tbody>
    </table>
  </div>;
}

function HeroPreview() {
  const [view, setView] = useState('class');
  return <div className="m-hero-art">
    <div className="m-art-topline"><span><span className="m-live-dot" /> Your week, connected</span><span>Built around your school</span></div>
    <div className="m-preview-window">
      <div className="m-preview-bar"><span className="m-window-logo"><LayoutGrid size={17} /> Schedulo workspace</span><span className="m-sample-tag">Sample school</span></div>
      <div className="m-preview-content">
        <div className="m-preview-heading"><div><small>One master timetable</small><h2>{view === 'class' ? 'A good week for 7 A.' : 'Priya’s week, in sync.'}</h2></div><span className="m-check-badge"><Check size={12} /> Checked</span></div>
        <div className="m-preview-controls"><div className="m-toggle" role="group" aria-label="Sample timetable view"><button aria-pressed={view === 'class'} onClick={() => setView('class')}><GraduationCap size={13} /> Class view</button><button aria-pressed={view === 'teacher'} onClick={() => setView('teacher')}><Users size={13} /> Teacher view</button></div><span className="m-week-label">Monday – Friday</span></div>
        <ScheduleBoard compact view={view} />
        <p className="m-mobile-scroll-note">Scroll across to see the full week →</p>
        <div className="m-preview-bottom"><span><ShieldCheck size={14} /> Teacher & class clashes checked</span><span>First 4 periods</span></div>
      </div>
    </div>
    <div className="m-cover-note"><span className="m-cover-icon"><CheckCheck size={20} /></span><div><strong>A change today. A calm week ahead.</strong><span>Daily cover keeps the weekly plan intact.</span></div></div>
    <div className="m-art-footnote"><span className="m-mini-line" /> Same lessons. Every perspective.</div>
  </div>;
}

const SCENARIOS = [
  { title: 'Build the week', description: 'Your teachers, subjects and period requirements, brought together in one timetable.', icon: CalendarDays },
  { title: 'Catch an unsafe edit', description: 'See why a move would double-book a teacher before it changes your timetable.', icon: ShieldCheck },
  { title: 'Handle an absence', description: 'Find cover for an affected period. Keep the approved weekly schedule intact.', icon: Users },
];

function InteractiveDemo() {
  const [scenario, setScenario] = useState(0);
  const [acted, setActed] = useState(false);
  const [covered, setCovered] = useState(false);
  const [selected, setSelected] = useState('Nisha Verma');
  const { affected, candidates } = findSampleCover();
  const clashes = previewClashingMove();
  const chooseScenario = (next) => { setScenario(next); setActed(false); setCovered(false); setSelected(candidates[0].teacher); };

  return <section className="m-demo-section m-section" id="demo" aria-labelledby="demo-heading">
    <div className="m-container">
      <div className="m-section-heading"><div><span className="m-section-label"><span /> A little less juggling</span><h2 id="demo-heading">See what a calmer<br />school day looks like.</h2></div><p>Try the moments that matter.<br />No signup. No school data needed.</p></div>
      <div className="m-demo-layout">
        <div className="m-demo-steps" role="group" aria-label="Choose a demo scenario">
          {SCENARIOS.map(({ title, description, icon: Icon }, index) => <button key={title} className={`m-demo-step${scenario === index ? ' is-active' : ''}`} aria-pressed={scenario === index} aria-controls="demo-stage" onClick={() => chooseScenario(index)}><span className="m-step-number">0{index + 1}</span><span><strong>{title}</strong><span>{description}</span></span><Icon size={20} aria-hidden="true" /></button>)}
          <div className="m-demo-caption"><CircleCheck size={17} /><p>You make the decisions.<br />Schedulo checks the moving parts.</p></div>
        </div>
        <div className="m-demo-stage" id="demo-stage">
          <div className="m-demo-toolbar"><span><span className="m-live-dot" /> Interactive walkthrough</span><button className="m-reset" aria-label="Reset current demo" onClick={() => chooseScenario(scenario)}><RotateCcw size={14} /><span>Reset</span></button></div>
          <div className="m-demo-body" key={scenario}>
            {scenario === 0 && <><div className="m-demo-title"><div><small>Weekly planning</small><h3>Give every lesson a place.</h3></div><CalendarDays size={24} /></div><div className="m-rule-chips"><span>2 classes</span><span>4 subject teachers</span><span>5 school days</span></div><ScheduleBoard empty={!acted} compact /><div className="m-demo-result" aria-live="polite">{acted ? <span className="m-success-text"><CircleCheck size={17} /> {SAMPLE_ENTRIES.length} sample lessons placed · {findClashes(SAMPLE_ENTRIES).length} teacher or class clashes</span> : <span>Your sample school is ready.</span>}<button className="m-demo-action" onClick={() => setActed(true)} disabled={acted}>{acted ? 'Week ready' : 'Arrange sample week'}{acted ? <Check size={16} /> : <ArrowRight size={16} />}</button></div></>}
            {scenario === 1 && <><div className="m-demo-title"><div><small>Timetable review</small><h3>One move. A hidden clash.</h3></div><ShieldCheck size={24} /></div><p className="m-demo-explanation">Try moving 7 A’s Science lesson into Monday, Period 2. Priya is already teaching 8 B at that time.</p><div className="m-move-example"><div className="m-move-lesson m-tone-green"><small>Class 7 A · Science</small><strong>Priya Rao</strong><span>Monday · Period 3</span></div><ArrowRight className="m-move-arrow" size={23} /><div className={`m-move-lesson ${acted ? 'm-conflict-slot' : 'm-target-slot'}`}><small>Proposed time</small><strong>Monday · Period 2</strong><span>{acted ? 'Priya is teaching Class 8 B' : 'Swap with the English period'}</span></div></div><div className={`m-validation-message${acted ? ' is-blocked' : ''}`} aria-live="polite">{acted ? <><ShieldCheck size={21} /><div><strong>Move blocked. Your timetable is unchanged.</strong><p>{clashes.find((message) => message.startsWith('Priya'))} Choose another period.</p></div></> : <><ShieldCheck size={21} /><div><strong>Every move gets checked.</strong><p>Including the teacher’s lessons in other classes.</p></div></>}</div><div className="m-demo-result"><span>Original weekly schedule preserved</span><button className="m-demo-action" onClick={() => setActed(true)} disabled={acted}>{acted ? 'Clash caught' : 'Try this move'}{acted ? <Check size={16} /> : <ArrowRight size={16} />}</button></div></>}
            {scenario === 2 && <><div className="m-demo-title"><div><small>Monday’s cover plan</small><h3>Priya’s out. Let’s find cover.</h3></div><Users size={24} /></div><div className="m-absence-row"><span className="m-avatar">PR</span><div><strong>Priya Rao</strong><small>Absent on this sample Monday</small></div><span className="m-absence-tag">Absent</span></div><div className="m-affected-period"><span>Period {affected.period} · Class {affected.className}</span><strong>{affected.subject}</strong></div>{!acted ? <div className="m-cover-placeholder"><Users size={30} /><p>Check who is free for this lesson,<br />with subject fit and daily load in view.</p></div> : <fieldset className="m-candidates"><legend>{covered ? 'Your selected cover' : 'Available in this sample period'}</legend>{candidates.map((candidate) => <label key={candidate.teacher} className={`m-candidate${selected === candidate.teacher ? ' is-selected' : ''}`}><input type="radio" name="sample-substitute" value={candidate.teacher} checked={selected === candidate.teacher} disabled={covered} onChange={() => setSelected(candidate.teacher)} /><span><strong>{candidate.teacher}</strong><small>{candidate.subject === affected.subject ? 'Teaches Science' : 'Available this period'} · {candidate.dailyLoad} base periods today</small></span>{candidate.subject === affected.subject && <span className="m-fit-tag">Subject match</span>}</label>)}</fieldset>}<div className="m-demo-result" aria-live="polite"><span className={covered ? 'm-success-text' : ''}>{covered ? <><CircleCheck size={17} /> {selected.split(' ')[0]} covers this period only.</> : 'Your weekly timetable stays intact.'}</span><button className="m-demo-action" disabled={covered} onClick={() => acted ? setCovered(true) : setActed(true)}>{covered ? 'Cover assigned' : acted ? 'Assign sample cover' : 'Find available cover'}{covered ? <Check size={16} /> : <ArrowRight size={16} />}</button></div></>}
          </div>
          <p className="m-simulation-note">Illustrative demo with fictional data. Changes here do not affect a school workspace.</p>
        </div>
      </div>
    </div>
  </section>;
}

const FAQS = [
  ['Can’t I do this with ChatGPT?', 'ChatGPT can help you reason through a schedule, work with files, and even build custom tools. Schedulo gives your coordinator a ready-made school workflow: structured setup, teacher and class clash checks, connected timetable views, and date-specific cover. You pay for having that workflow ready to use and repeat.'],
  ['What do I need to get started?', 'Have your classes and sections, teachers, subject assignments, weekly period counts, and school timings ready. The setup flow brings these together before you generate your first timetable.'],
  ['What happens if our rules cannot fit?', 'Schedulo reports that the current setup could not produce a timetable. Review the assignments, period capacity, and subject timing rules, then adjust and generate again.'],
  ['Can we change a timetable after generating it?', 'Yes. Move or swap lessons and have teacher clashes, class clashes, and configured timing rules checked before saving. For a published online timetable, create a revision to make changes while the published version stays available.'],
  ['Does a substitute change the whole week?', 'No. A substitute plan is saved against a specific date. The weekly timetable remains the base plan, so a teacher’s one-day absence does not rewrite the rest of the week.'],
  ['Is Schedulo a full school ERP?', 'Schedulo focuses on scheduling and daily cover. It does not replace your admissions, fees, payroll, or other school management systems.'],
];

export function MarketingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="m-site">
    <a className="m-skip-link" href="#main-content">Skip to content</a>
    <header className="m-header"><div className="m-container m-nav-row"><Brand /><nav className="m-desktop-nav" aria-label="Main navigation"><a href="#why-schedulo">Why Schedulo</a><a href="#demo">See it in action</a><a href="#how-it-works">How it works</a></nav><div className="m-nav-actions"><a className="m-login-link" href="/login">Log in</a><ActionLink href={salesUrl || '/signup'}>{salesUrl ? 'Talk to us' : 'Get started'}</ActionLink></div><button className="m-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>{menuOpen && <nav className="m-mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" onClick={() => setMenuOpen(false)} onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false); }}><a href="#why-schedulo">Why Schedulo</a><a href="#demo">See it in action</a><a href="#how-it-works">How it works</a><a href="/login">Log in</a><a href={salesUrl || '/signup'}>{salesUrl ? 'Talk to us' : 'Get started'}</a></nav>}</header>
    <main id="main-content">
      <section className="m-hero m-container" aria-labelledby="hero-heading"><div className="m-hero-copy"><span className="m-hero-label"><span className="m-live-dot" /> For the people who keep schools running</span><h1 id="hero-heading">A school day<br />that falls<br /><span>into place.</span></h1><p>Build your timetable. Catch the clashes.<br className="m-desktop-break" /> Handle the unexpected.</p><p className="m-hero-description">One connected workspace for your weekly schedule and daily teacher cover. Made for school principals and timetable coordinators.</p><div className="m-hero-actions"><a className="m-button m-button-primary" href="#demo"><Play size={16} fill="currentColor" aria-hidden="true" /> Explore the demo <ArrowRight size={18} aria-hidden="true" /></a><a className="m-text-link" href={salesUrl || '/signup'}>{salesUrl ? 'Talk about your school' : 'Create your workspace'}<ArrowUpRight size={17} /></a></div><span className="m-hero-note">A real school workflow. Ready when you are.</span></div><HeroPreview /></section>
      <div className="m-principles m-container"><span>Less timetable admin.<br /><strong>More room for teaching.</strong></span><div><ShieldCheck size={19} /><span>Teacher & class clash checks</span></div><div><LayoutGrid size={19} /><span>Connected timetable views</span></div><div><CalendarDays size={19} /><span>Cover for the day, not a new week</span></div></div>

      <section className="m-problem m-section m-container" aria-labelledby="problem-heading"><div><span className="m-section-label"><span /> Sound familiar?</span><h2 id="problem-heading">The timetable is done.<br /><span className="m-muted-heading">Until something changes.</span></h2></div><div className="m-problem-copy"><p>A teacher is needed in two classrooms. One period moves, and another clashes. Someone calls in sick, and the search for cover begins.</p><p>Schedulo brings those decisions into one place, with the checks and context to keep your school moving.</p><a className="m-text-link" href="#demo">Let’s walk through it <ArrowDown size={17} /></a></div></section>

      <InteractiveDemo />

      <section className="m-difference m-section" id="why-schedulo" aria-labelledby="difference-heading"><div className="m-container"><div className="m-difference-intro"><div><span className="m-section-label"><span /> The question worth asking</span><h2 id="difference-heading">“Why pay when<br />I have ChatGPT?”</h2></div><div><p>Because your school needs a workflow<br className="m-desktop-break" /> it can use every day.</p><span>ChatGPT can help with planning and analysis. Schedulo brings the school-specific setup, checks, connected views, and daily cover into a product your coordinator can operate.</span></div></div><div className="m-comparison-wrap" tabIndex={0} role="region" aria-label="Compare a manual chat workflow with Schedulo"><table className="m-comparison"><caption className="m-sr-only">The operational work that Schedulo brings together</caption><thead><tr><th scope="col">The work behind the timetable</th><th scope="col">A chat + manual workflow</th><th scope="col"><span className="m-table-brand"><LayoutGrid size={18} /> With Schedulo</span></th></tr></thead><tbody>{[
        ['Set up your school', 'Assemble your own prompts and files', 'Save classes, teachers and period requirements'],
        ['Check a proposed change', 'Arrange the checks and review the result', 'Teacher and class clash checks before saving'],
        ['Keep everyone’s views aligned', 'Maintain the separate outputs', 'Class and teacher views of one timetable'],
        ['Arrange cover for today', 'Work out availability and record the change', 'Ranked suggestions and a date-specific plan'],
      ].map(([task, manual, schedulo]) => <tr key={task}><th scope="row">{task}</th><td>{manual}</td><td><Check size={17} /><span>{schedulo}</span></td></tr>)}</tbody></table></div><div className="m-difference-bottom"><p>You’re paying for the work around the timetable, every school day.</p><a href="#demo">See the workflow <ArrowUpRight size={17} /></a></div><p className="m-comparison-note">Comparison is with a manually managed chat workflow. Custom tools and integrations can extend what a general AI assistant does.</p></div></section>

      <section className="m-start m-section m-container" id="how-it-works" aria-labelledby="start-heading"><div className="m-start-intro"><span className="m-section-label"><span /> Built around your school</span><h2 id="start-heading">Your rules.<br />Your people.<br /><span>One workable week.</span></h2><p>Start with the school you already run.<br />Bring the scheduling work together.</p><ActionLink href={salesUrl || '/signup'}>{salesUrl ? 'Talk about your school' : 'Set up your workspace'}</ActionLink></div><ol className="m-setup-list"><li><span>01</span><div><h3>Tell us how your school works.</h3><p>Add classes, teachers, subject assignments, weekly periods, and the timings that shape your day.</p><div className="m-setup-sample"><span>Science · Class 7 A</span><span>5 periods / week</span></div></div></li><li><span>02</span><div><h3>Build. Check. Make it yours.</h3><p>Generate a timetable, review class and teacher views, and make edits with clash checks before saving.</p><div className="m-setup-sample"><ShieldCheck size={15} /><span>Checked against your configured rules</span></div></div></li><li><span>03</span><div><h3>Stay ready for the day ahead.</h3><p>When someone is absent, find available cover and save a plan for that date. Keep the weekly timetable intact.</p><div className="m-setup-sample"><CalendarDays size={15} /><span>Monday’s cover</span><ArrowRight size={14} /><span>Weekly plan preserved</span></div></div></li></ol></section>

      <section className="m-faq-section m-section" id="questions" aria-labelledby="faq-heading"><div className="m-container m-faq-layout"><div><span className="m-section-label"><span /> A few useful answers</span><h2 id="faq-heading">Before the<br />first bell.</h2><p>Still exploring? Start with the demo<br />and see the workflow for yourself.</p><a className="m-text-link" href="#demo">Take a look <ArrowUpRight size={17} /></a></div><div className="m-faq-list">{FAQS.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="m-final-cta"><div className="m-container m-cta-layout"><div><span>For the next term. And the next unexpected Monday.</span><h2>Make room for<br />a calmer school day.</h2><div><ActionLink href={salesUrl || '/signup'}>{salesUrl ? 'Talk about your school' : 'Create your workspace'}</ActionLink><a className="m-text-link" href="#demo">Try the interactive demo <ArrowRight size={18} /></a></div></div><div className="m-cta-art" aria-hidden="true"><div><span>MON</span><span>TUE</span><span>WED</span></div><div><i /><i /><i /></div><div><i /><i /><i /></div><div><i /><i /><i /></div><span className="m-cta-check"><CheckCheck size={32} /></span></div></div></section>
    </main>
    <footer className="m-footer m-container"><div><Brand footer /><p>A better rhythm for your school.</p></div><nav aria-label="Footer navigation"><a href="#demo">Product demo</a><a href="#questions">Questions</a><a href="/login">Log in</a>{salesUrl && <a href={salesUrl}>Contact</a>}</nav><span>© {new Date().getFullYear()} Schedulo</span></footer>
  </div>;
}
