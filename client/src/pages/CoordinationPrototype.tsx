import React, { useMemo, useState } from "react";
import {
  ArrowRight, Bell, CalendarDays, ChevronDown, ClipboardList, Clock3,
  MapPin, Menu, MessageSquare, Plane, Settings, ShieldCheck, Trophy,
  Users, X, Megaphone, ClipboardCheck, Shirt, Footprints, Flag, Dumbbell,
  BriefcaseBusiness, RotateCcw, Eye, Pencil, Save, Info
} from "lucide-react";
import "../coordination-prototype.css";

type Role = "Manager" | "Coach" | "Player" | "Support staff";
type Section = "Overview" | "Training & events" | "NCIC" | "Teams & squads" | "Travel & logistics" | "Announcements";

type RunSheetItem = {
  id: number;
  time: string;
  title: string;
  detail: string;
  owner: string;
  audience: Role[];
};

const initialRunSheet: RunSheetItem[] = [
  { id: 1, time: "7:30 am", title: "Manager and support staff arrive", detail: "Check venue access, change rooms, team tent location and match arrangements.", owner: "Manager / support staff", audience: ["Manager", "Coach", "Support staff"] },
  { id: 2, time: "7:45 am", title: "Players arrive and head to change rooms", detail: "Get changed, organise personal gear and prepare for the day.", owner: "Players", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 3, time: "8:00 am", title: "Move to the team tent", detail: "Bring personal bags, water bottles and anything you need for the match.", owner: "Players and support staff", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 4, time: "8:05 am", title: "Equipment brought to the tent and checked", detail: "Check bats, balls, stumps, markers, protective equipment, water and team kit.", owner: "Support staff", audience: ["Manager", "Coach", "Support staff"] },
  { id: 5, time: "8:10 am", title: "Manager prepares match paperwork", detail: "Prepare team sheet, player details, officials' paperwork and tournament requirements.", owner: "Manager", audience: ["Manager", "Coach"] },
  { id: 6, time: "8:15 am", title: "Coach sets up warm-up drills", detail: "Set up the warm-up area and prepare the session for the squad.", owner: "Coach", audience: ["Manager", "Coach"] },
  { id: 7, time: "8:25 am", title: "Team warm-up", detail: "Complete the coach-led movement, throwing, catching, batting and bowling preparation.", owner: "Coach and players", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 8, time: "8:45 am", title: "Team briefing", detail: "Listen to the coach, understand your role, match plan and any ground or playing conditions.", owner: "Coach / manager", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 9, time: "8:50 am", title: "Coin toss and final match arrangements", detail: "Captain attends the toss with the opposition captain. Manager confirms team and match paperwork with officials.", owner: "Captain / manager", audience: ["Manager", "Coach", "Player"] },
  { id: 10, time: "8:55 am", title: "Final preparations", detail: "Players move to their starting positions. Support staff confirm equipment and water are ready.", owner: "Whole team", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 11, time: "9:00 am", title: "Match commences", detail: "Play begins. Players focus on the game; manager and support staff coordinate from the boundary.", owner: "Whole team", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 12, time: "Innings break", title: "Team regroup and changeover", detail: "Coach briefs the team. Support staff organise equipment, drinks and the next innings.", owner: "Coach / support staff", audience: ["Manager", "Coach", "Player", "Support staff"] },
  { id: 13, time: "After match", title: "Debrief and pack-up", detail: "Team debrief, collect all equipment, clear the tent and return to change rooms.", owner: "Manager / coach / support staff", audience: ["Manager", "Coach", "Player", "Support staff"] },
];

const navItems: { label: Section; icon: React.ElementType }[] = [
  { label: "Overview", icon: ClipboardList },
  { label: "Training & events", icon: CalendarDays },
  { label: "NCIC", icon: Trophy },
  { label: "Teams & squads", icon: Users },
  { label: "Travel & logistics", icon: Plane },
  { label: "Announcements", icon: Megaphone },
];

const roleDescriptions: Record<Role, string> = {
  Manager: "Full operational view: schedules, paperwork, logistics and team coordination.",
  Coach: "Full run sheet plus coaching preparation, warm-up and match responsibilities.",
  Player: "Your match-day itinerary: where to be, when to be there and what is expected.",
  "Support staff": "Equipment, set-up, player support and match-day logistics.",
};

export default function CoordinationPrototype() {
  const [section, setSection] = useState<Section>("Overview");
  const [role, setRole] = useState<Role>("Manager");
  const [runSheet, setRunSheet] = useState(initialRunSheet);
  const [editing, setEditing] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("Next fixture details are a demonstration and can be changed by an authorised manager.");

  const visibleItems = useMemo(
    () => runSheet.filter(item => item.audience.includes(role)),
    [runSheet, role]
  );

  const updateItem = (id: number, field: keyof RunSheetItem, value: string) => {
    setRunSheet(items => items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const resetTemplate = () => {
    setRunSheet(initialRunSheet);
    setEditing(false);
    setNotice("The standard NCIC match-day template has been restored.");
  };

  const publish = () => {
    setEditing(false);
    setNotice("Preview updated. In the live platform, publishing will update the role-specific views for everyone.");
  };

  return (
    <div className="coord-app">
      <a className="coord-skip" href="#coord-main">Skip to main content</a>
      <header className="coord-topbar">
        <button className="coord-mobile-menu" aria-label={mobileNav ? "Close navigation" : "Open navigation"} onClick={() => setMobileNav(v => !v)}>
          {mobileNav ? <X /> : <Menu />}
        </button>
        <a className="coord-brand" href="#overview" onClick={() => setSection("Overview")}>
          <span className="coord-brand-mark">BC</span>
          <span><strong>Blind Cricket ACT</strong><small>TEAM COORDINATION</small></span>
        </a>
        <div className="coord-top-actions">
          <span className="coord-prototype-tag"><span /> Prototype preview</span>
          <button className="coord-icon-button" aria-label="Notifications" onClick={() => setNotice("There are no new notifications in this demonstration.")}><Bell size={19}/></button>
          <div className="coord-user"><span className="coord-avatar">JS</span><span><strong>Club access</strong><small>Role preview</small></span><ChevronDown size={15}/></div>
        </div>
      </header>

      <div className="coord-shell">
        <aside className={`coord-sidebar ${mobileNav ? "is-open" : ""}`} aria-label="Main navigation">
          <div className="coord-club-switch"><span className="coord-club-icon">🏏</span><span><strong>Blind Cricket ACT</strong><small>Club workspace</small></span><ChevronDown size={15}/></div>
          <p className="coord-nav-label">WORKSPACE</p>
          <nav>
            {navItems.map(item => {
              const Icon = item.icon;
              return <button key={item.label} className={section === item.label ? "active" : ""} onClick={() => { setSection(item.label); setMobileNav(false); }}>
                <Icon size={18}/><span>{item.label}</span>{item.label === "NCIC" && <span className="coord-nav-count">27</span>}
              </button>;
            })}
          </nav>
          <div className="coord-sidebar-bottom">
            <button onClick={() => setNotice("Account and access settings will be managed by the club administrator.")}><Settings size={18}/> Settings</button>
            <div className="coord-help"><ShieldCheck size={18}/><span><strong>Keep it simple</strong><small>Only share the information people need to coordinate cricket.</small></span></div>
            <small className="coord-sidebar-foot">BCACT · COORDINATION SPACE</small>
          </div>
        </aside>

        <main id="coord-main" className="coord-main">
          <div className="coord-main-inner">
            <div className="coord-page-head">
              <div><p className="coord-eyebrow">BLIND CRICKET ACT / TEAM HUB</p><h1>{section}</h1><p className="coord-page-subtitle">One place to keep the team informed, organised and ready to play.</p></div>
              <div className="coord-role-select">
                <label htmlFor="role-preview">Preview as</label>
                <select id="role-preview" value={role} onChange={e => setRole(e.target.value as Role)}>
                  <option>Manager</option><option>Coach</option><option>Player</option><option>Support staff</option>
                </select>
              </div>
            </div>

            {notice && <div className="coord-notice" role="status"><Info size={17}/><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}><X size={16}/></button></div>}

            {section === "Overview" && <Overview setSection={setSection} role={role}/>}
            {section === "NCIC" && <section className="coord-section">
              <div className="coord-section-title"><div><p className="coord-eyebrow">TOURNAMENT WORKSPACE</p><h2>National Cricket Inclusion Championships</h2><p>One shared place for tournament information, team coordination and match-day plans.</p></div><span className="coord-status-pill">Planning workspace</span></div>
              <div className="coord-stat-grid">
                <Stat icon={<CalendarDays/>} label="Tournament dates" value="10–15 Jan 2027"/>
                <Stat icon={<MapPin/>} label="Location" value="Ballarat, Victoria"/>
                <Stat icon={<Trophy/>} label="Next fixture" value="Fixture to be confirmed"/>
              </div>
              <div className="coord-two-col">
                <div className="coord-card">
                  <div className="coord-card-head"><div><h3>NCIC workspace</h3><p>Key areas for the tournament</p></div><Trophy size={20}/></div>
                  <div className="coord-link-list">
                    <button onClick={() => setNotice("Team lists will show the published squad and match selections. Draft selections remain restricted to authorised selectors.")}><Users/><span><strong>Team lists & selection</strong><small>Published squad, match teams and roles</small></span><ArrowRight/></button>
                    <button onClick={() => setSection("Travel & logistics")}><Plane/><span><strong>Travel & logistics</strong><small>Departure, accommodation and transport updates</small></span><ArrowRight/></button>
                    <button onClick={() => setSection("Training & events")}><CalendarDays/><span><strong>Preparation schedule</strong><small>Training, meetings and tournament dates</small></span><ArrowRight/></button>
                    <button onClick={() => setSection("Announcements")}><MessageSquare/><span><strong>Tournament announcements</strong><small>Changes and important team updates</small></span><ArrowRight/></button>
                  </div>
                </div>
                <div className="coord-card coord-feature-card">
                  <div className="coord-card-head"><div><h3>Match-day run sheet</h3><p>Reusable NCIC match template</p></div><ClipboardList size={20}/></div>
                  <div className="coord-feature-time"><strong>9:00</strong><span>am · example first ball</span></div>
                  <p>Standard match-day sequence, adjusted for each fixture's venue, timings and arrangements.</p>
                  <button className="coord-primary-button" onClick={() => setSection("NCIC")}>Open NCIC workspace <ArrowRight size={17}/></button>
                  <small className="coord-muted">Manager and coach see the full plan. Players see their itinerary.</small>
                </div>
              </div>
            </section>}

            {section === "NCIC" && <RunSheet items={visibleItems} allItems={runSheet} role={role} editing={editing} onEdit={() => setEditing(true)} onCancel={() => {setRunSheet(initialRunSheet);setEditing(false);}} onPublish={publish} onReset={resetTemplate} onUpdate={updateItem} />}
            {section === "Training & events" && <SimpleSection icon={<CalendarDays/>} title="Training and club events" intro="Publish training sessions, fixtures and club activities. Members see the latest time, venue and what they need to bring." items={[["Next training session","Date and venue to be confirmed","Training"],["Team preparation session","NCIC preparation · details to be confirmed","NCIC"],["Club calendar","Upcoming matches, events and key dates","Calendar"]]} />}
            {section === "Teams & squads" && <SimpleSection icon={<Users/>} title="Teams and squads" intro="Keep published team lists clear and current. Draft selection information is restricted to authorised selectors." items={[["NCIC 2027 squad","Published squad list will appear here","Squad"],["Match team","Selected players for each fixture","Selection"],["Team roles","Captain, vice-captain and match-day roles","Roles"]]} />}
            {section === "Travel & logistics" && <SimpleSection icon={<Plane/>} title="Travel and logistics" intro="Coordinate the practical arrangements without turning the platform into a store of sensitive personal records." items={[["Travel schedule","Departure and return details · to be confirmed","Travel"],["Accommodation and transport","Group arrangements and meeting points","Logistics"],["What to bring","Shared packing and equipment information","Information"]]} />}
            {section === "Announcements" && <SimpleSection icon={<Megaphone/>} title="Club announcements" intro="Send clear updates to the whole club, a selected squad or tournament group." items={[["NCIC team update","Tournament information and upcoming deadlines","NCIC"],["Training update","Changes to the next training session","Training"],["Match-day notice","Fixture details and venue changes","Match day"]]} />}
            <footer className="coord-footer"><span>Blind Cricket ACT · Team coordination</span><span>Organise through the platform. Focus on cricket.</span></footer>
          </div>
        </main>
      </div>
      <div className="coord-preview-note"><Eye size={15}/> Demonstration only — no real sign-in, member data or messages are connected.</div>
    </div>
  );
}

function Overview({setSection, role}:{setSection:(s:Section)=>void;role:Role}) {
  return <section className="coord-section">
    <div className="coord-welcome"><div><p className="coord-eyebrow">YOUR CLUB, IN ONE PLACE</p><h2>Good to have you here.</h2><p>Keep up with training, team news and what's coming up.</p></div><div className="coord-welcome-ball">🏏</div></div>
    <div className="coord-section-title"><div><p className="coord-eyebrow">UP NEXT</p><h2>Club activity at a glance</h2></div></div>
    <div className="coord-stat-grid">
      <Stat icon={<CalendarDays/>} label="Next training" value="Details to be confirmed"/>
      <Stat icon={<Trophy/>} label="NCIC 2027" value="10–15 January"/>
      <Stat icon={<MessageSquare/>} label="Latest update" value="No new notices"/>
    </div>
    <div className="coord-two-col">
      <div className="coord-card"><div className="coord-card-head"><div><h3>NCIC 2027 · Ballarat</h3><p>Tournament coordination</p></div><Trophy size={20}/></div><p className="coord-card-copy">Tournament planning, team lists, travel updates and match-day run sheets in one workspace.</p><button className="coord-text-button" onClick={()=>setSection("NCIC")}>Go to NCIC <ArrowRight size={16}/></button></div>
      <div className="coord-card"><div className="coord-card-head"><div><h3>Role-based information</h3><p>Your current preview: {role}</p></div><ShieldCheck size={20}/></div><p className="coord-card-copy">The live platform will show each person the information they need, without asking players to manage tasks on their phones.</p><span className="coord-inline-label">No player tick boxes or task tracking</span></div>
    </div>
    <div className="coord-quick-links"><button onClick={()=>setSection("Training & events")}><CalendarDays/> Training & events <ArrowRight/></button><button onClick={()=>setSection("Teams & squads")}><Users/> Teams & squads <ArrowRight/></button><button onClick={()=>setSection("Announcements")}><Megaphone/> Announcements <ArrowRight/></button></div>
  </section>;
}

function RunSheet({items,allItems,role,editing,onEdit,onCancel,onPublish,onReset,onUpdate}:{items:RunSheetItem[];allItems:RunSheetItem[];role:Role;editing:boolean;onEdit:()=>void;onCancel:()=>void;onPublish:()=>void;onReset:()=>void;onUpdate:(id:number,field:keyof RunSheetItem,value:string)=>void}) {
  const fullAccess = role === "Manager" || role === "Coach";
  return <section className="coord-section coord-runsheet">
    <div className="coord-run-head"><div><p className="coord-eyebrow">NCIC MATCH DAY · REUSABLE TEMPLATE</p><h2>Match-day run sheet</h2><p>One standard sequence. Adjust the details for each ground and fixture.</p></div>{fullAccess && <div className="coord-run-actions">{editing ? <><button className="coord-secondary-button" onClick={onCancel}>Cancel</button><button className="coord-primary-button" onClick={onPublish}><Save size={16}/> Publish preview</button></> : <><button className="coord-secondary-button" onClick={onReset}><RotateCcw size={16}/> Reset template</button><button className="coord-primary-button" onClick={onEdit}><Pencil size={16}/> Edit run sheet</button></>}</div>}</div>
    <div className="coord-fixture-strip"><div><span>OPPOSITION</span><strong>To be confirmed</strong></div><div><span>VENUE</span><strong>Assigned ground</strong></div><div><span>FIRST BALL</span><strong>9:00 am</strong></div><div><span>DATE</span><strong>Fixture date</strong></div></div>
    <div className="coord-view-banner"><Eye size={18}/><div><strong>{role} view</strong><span>{roleDescriptions[role]}</span></div>{fullAccess && <span className="coord-full-access">Full run sheet</span>}</div>
    <div className="coord-timeline">
      {items.map((item,index)=><article className="coord-timeline-item" key={item.id}>
        <div className="coord-timeline-time">{editing && fullAccess ? <input aria-label={`Time for ${item.title}`} value={allItems.find(x=>x.id===item.id)?.time ?? item.time} onChange={e=>onUpdate(item.id,"time",e.target.value)}/> : <strong>{item.time}</strong>}</div>
        <div className="coord-timeline-marker"><span/></div>
        <div className="coord-timeline-content">
          {editing && fullAccess ? <><input className="coord-edit-title" aria-label="Task title" value={item.title} onChange={e=>onUpdate(item.id,"title",e.target.value)}/><textarea aria-label="Task details" value={item.detail} onChange={e=>onUpdate(item.id,"detail",e.target.value)}/></> : <><h3>{item.title}</h3><p>{item.detail}</p></>}
          {fullAccess && <span className="coord-owner"><BriefcaseBusiness size={13}/> {item.owner}</span>}
        </div>
      </article>)}
    </div>
    {!fullAccess && <div className="coord-player-reminder"><Flag size={20}/><div><strong>Your focus is the game.</strong><p>This is your match-day itinerary. Your manager and coach handle the operational run sheet — you don't need to tick off tasks or keep checking your phone.</p></div></div>}
    {fullAccess && <div className="coord-runsheet-foot"><Info size={16}/><span>Managers and coaches see all operational details. The published player itinerary contains only player-facing information.</span></div>}
  </section>;
}

function Stat({icon,label,value}:{icon:React.ReactNode;label:string;value:string}) {
  return <div className="coord-stat"><span className="coord-stat-icon">{icon}</span><span className="coord-stat-label">{label}</span><strong>{value}</strong></div>;
}

function SimpleSection({icon,title,intro,items}:{icon:React.ReactNode;title:string;intro:string;items:string[][]}) {
  return <section className="coord-section"><div className="coord-section-title"><div><p className="coord-eyebrow">CLUB COORDINATION</p><h2>{title}</h2><p>{intro}</p></div><span className="coord-section-icon">{icon}</span></div><div className="coord-simple-list">{items.map(([name,detail,tag])=><article key={name}><span className="coord-simple-icon">{icon}</span><div><strong>{name}</strong><p>{detail}</p></div><span className="coord-simple-tag">{tag}</span></article>)}</div><div className="coord-empty-note"><Info size={17}/> This is a preview layout. Live updates and sign-in will be connected after the access and hosting setup is agreed.</div></section>;
}
