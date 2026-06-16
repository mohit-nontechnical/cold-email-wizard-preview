/* MohitOS · Cold Email — Campaign Wizard preview (source)
 *
 * Compiled by build.sh (esbuild) and inlined into index.html together with
 * vendored React UMDs, producing a fully self-contained, offline-capable page.
 * Mirrors src/app/cold-email/_components/wizard/ in igtre-studio, with mock
 * Launch (shows the composed idea brief instead of POSTing /api/campaign-runs).
 *
 * Everything is interactive: editable sequence, preview/rewrite/manage modals,
 * insert-variable popover, CSV import (client-side line count), functional
 * steppers, inbox selection, mapping dropdowns, save-draft to localStorage,
 * toasts, light/dark toggle.
 */
const { useState, useEffect, useMemo, createContext, useContext } = React;

/* ================= warm-paper tokens (light + dark) ================= */
function buildTokens(mode) {
  const dark = mode === "dark";
  const pal = dark
    ? { bg:"#16130e", panel:"#211c15", panel2:"#2b2419", border:"rgba(245,241,232,.13)", borderStrong:"rgba(245,241,232,.26)",
        text:"#f0ead9", textMuted:"#a79f8c", textFaint:"#6f6655", accent:"#ef5a34",
        accentSoft:"rgba(239,90,52,.18)", accentBorder:"rgba(239,90,52,.48)", accentText:"#ef5a34",
        good:"#4ade80", goodSoft:"rgba(74,222,128,.16)", warn:"#fbbf24", warnSoft:"rgba(251,191,36,.16)",
        bad:"#f87171", badSoft:"rgba(248,113,113,.16)", info:"#7d92ff", infoSoft:"rgba(125,146,255,.16)",
        purple:"#c084fc", purpleSoft:"rgba(192,132,252,.16)" }
    : { bg:"#f5f1e8", panel:"#fbf9f3", panel2:"#ece5d6", border:"rgba(28,24,20,.14)", borderStrong:"rgba(28,24,20,.30)",
        text:"#1c1814", textMuted:"#897e6c", textFaint:"#b6ac98", accent:"#e0431f",
        accentSoft:"rgba(224,67,31,.12)", accentBorder:"rgba(224,67,31,.32)", accentText:"#8f2811",
        good:"#1f8a4c", goodSoft:"#d8efe0", warn:"#c9810a", warnSoft:"#f6e7c6",
        bad:"#bd2f1c", badSoft:"#f7ddd7", info:"#2b46c8", infoSoft:"rgba(43,70,200,.12)",
        purple:"#7a3bd0", purpleSoft:"rgba(122,59,208,.12)" };
  return {
    mode, dark, ...pal,
    radius:6, radiusSm:4, radiusLg:10,
    shadow: dark ? "0 1px 2px rgba(0,0,0,.45)" : "0 1px 2px rgba(28,24,20,.06)",
    shadowLg: dark ? "0 18px 50px rgba(0,0,0,.6)" : "0 18px 50px rgba(28,24,20,.2)",
    font:"'Space Grotesk','IBM Plex Sans',system-ui,sans-serif", mono:"'IBM Plex Mono',ui-monospace,monospace",
  };
}
const ThemeCtx = createContext(null);
const useT = () => useContext(ThemeCtx);
const ToastCtx = createContext(() => {});
const useToast = () => useContext(ToastCtx);

/* ================= icons ================= */
const ICONS = {
  plus:<path d="M12 5v14M5 12h14"/>,
  arrowR:<path d="M5 12h14M13 6l6 6-6 6"/>,
  chevR:<path d="m9 6 6 6-6 6"/>, chevL:<path d="m15 6-6 6 6 6"/>, chevD:<path d="m6 9 6 6 6-6"/>,
  check:<path d="M4 12.5l5 5 11-11"/>,
  checkCircle:<><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12l2.5 2.5 4.5-5"/></>,
  alert:<><path d="M12 3.5 22 20H2z"/><path d="M12 10v4M12 16.5v.4"/></>,
  x:<path d="M6 6l12 12M18 6 6 18"/>,
  mail:<><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 6 9-6"/></>,
  clock:<><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></>,
  braces:<><path d="M7.5 4C6 4 5.5 5 5.5 6.4c0 1.6.2 2.6-1.3 2.6 1.5 0 1.3 1 1.3 2.6C5.5 13 6 14 7.5 14"/><path d="M16.5 4c1.5 0 2 1 2 2.4 0 1.6-.2 2.6 1.3 2.6-1.5 0-1.3 1-1.3 2.6 0 1.4-.5 2.4-2 2.4"/></>,
  bold:<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>,
  italic:<path d="M14 5h-4M14 5l-4 14M10 19H6"/>,
  link:<><path d="M10 13a4 4 0 0 0 5.66 0l2.5-2.5a4 4 0 1 0-5.66-5.66L11 6.34"/><path d="M14 11a4 4 0 0 0-5.66 0l-2.5 2.5a4 4 0 1 0 5.66 5.66L13 17.66"/></>,
  eye:<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/></>,
  copy:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></>,
  trash:<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>,
  sparkle:<><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18.5 14l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></>,
  zap:<path d="M13 3 4 14h7l-1 7 9-11h-7z"/>,
  upload:<><path d="M12 15V4M8 8l4-4 4 4"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></>,
  file:<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></>,
  list:<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>,
  users:<><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5a3 3 0 0 1 0 6M21 20c0-2.8-1.6-5-4-5.7"/></>,
  calendar:<><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></>,
  shield:<><path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/></>,
  split:<path d="M6 4v6a4 4 0 0 0 4 4h8M18 4v6a4 4 0 0 1-4 4"/>,
  server:<><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></>,
  flame:<path d="M12 22c4 0 7-2.7 7-6.5 0-3-1.5-4.5-3-6.5-.4 1.5-1.3 2-2 2 1-3-1-5.5-3-7 .3 3-1.8 4.7-3 6.3C6.6 11.4 5 13 5 15.5 5 19.3 8 22 12 22z"/>,
  send:<><path d="M21 4 3 11l6 2.5L12 20l3-7z"/><path d="M21 4 11 14"/></>,
  campaigns:<><rect x="3" y="3.5" width="8" height="8" rx="1.5"/><rect x="13" y="3.5" width="8" height="5" rx="1.5"/><rect x="13" y="11.5" width="8" height="9" rx="1.5"/><rect x="3" y="14.5" width="8" height="6" rx="1.5"/></>,
  dot:<circle cx="12" cy="12" r="3.5"/>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  moon:<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>,
};
function Icon({ name, size=16, color="currentColor", sw=1.6, style }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
    style={{ flex:"0 0 auto", display:"block", ...style }}>{ICONS[name]}</svg>;
}

/* ================= primitives ================= */
function Btn({ kind="soft", size, icon, iconR, children, onClick, style, full, disabled, title }) {
  const t = useT();
  const h = size==="sm" ? 29 : size==="lg" ? 39 : 33;
  const base = { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    fontFamily:t.font, fontSize:size==="sm"?12.5:13, fontWeight:600, cursor:disabled?"not-allowed":"pointer",
    border:"1px solid transparent", borderRadius:t.radius, padding:`0 ${size==="sm"?10:13}px`, height:h,
    whiteSpace:"nowrap", lineHeight:1, transition:"all .12s", width:full?"100%":"auto", opacity:disabled?.55:1 };
  const kinds = {
    primary:{ background:t.accent, color:"#fff" },
    soft:{ background:t.panel, color:t.text, borderColor:t.border, boxShadow:t.shadow },
    ghost:{ background:"transparent", color:t.textMuted },
    accentSoft:{ background:t.accentSoft, color:t.accentText, borderColor:t.accentBorder },
  };
  return <button title={title} onClick={disabled?undefined:onClick} style={{ ...base, ...kinds[kind], ...style }}>
    {icon && <Icon name={icon} size={size==="sm"?14:15}/>}{children}{iconR && <Icon name={iconR} size={size==="sm"?14:15}/>}
  </button>;
}
function IconBtn({ icon, size=15, onClick, title, active, style }) {
  const t = useT();
  return <button onClick={onClick} title={title} style={{ width:33, height:33, borderRadius:t.radius, flex:"0 0 auto",
    border:`1px solid ${active?t.accentBorder:"transparent"}`, cursor:"pointer",
    background:active?t.accentSoft:"transparent", color:active?t.accentText:t.textMuted,
    display:"flex", alignItems:"center", justifyContent:"center", transition:"all .12s", ...style }}>
    <Icon name={icon} size={size}/></button>;
}
function Badge({ tone="neutral", children, icon, style }) {
  const t = useT();
  const map = { neutral:[t.panel2,t.textMuted,t.border], accent:[t.accentSoft,t.accentText,t.accentBorder],
    good:[t.goodSoft,t.good,t.goodSoft], warn:[t.warnSoft,t.warn,t.warnSoft], bad:[t.badSoft,t.bad,t.badSoft],
    info:[t.infoSoft,t.info,t.infoSoft], purple:[t.purpleSoft,t.purple,t.purpleSoft] };
  const [bg,fg,bd] = map[tone];
  return <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:bg, color:fg,
    border:`1px solid ${bd}`, borderRadius:t.radiusSm, padding:"2px 7px", fontSize:11, fontWeight:600,
    lineHeight:1.4, letterSpacing:".01em", ...style }}>{icon && <Icon name={icon} size={11}/>}{children}</span>;
}
function Toggle({ on, onClick }) {
  const t = useT(); const w=32, k=14;
  return <span onClick={onClick} role="switch" aria-checked={!!on} style={{ width:w, height:18, borderRadius:999, background:on?t.accent:t.borderStrong,
    position:"relative", transition:"background .15s", flex:"0 0 auto", cursor:"pointer", display:"inline-block" }}>
    <span style={{ position:"absolute", top:2, left:on?w-k-2:2, width:k, height:k, borderRadius:999,
      background:"#fff", transition:"left .15s", boxShadow:"0 1px 2px rgba(0,0,0,.3)" }}/></span>;
}
function Field({ label, value, onChange, mono, style }) {
  const t = useT();
  return <label style={{ display:"block", ...style }}>
    {label && <SectionLabel style={{ marginBottom:6 }}>{label}</SectionLabel>}
    <div style={{ display:"flex", alignItems:"center", gap:8, height:33, border:`1px solid ${t.borderStrong}`,
      borderRadius:t.radius, background:t.panel, padding:"0 11px" }}>
      <input value={value} onChange={(e)=>onChange && onChange(e.target.value)}
        style={{ flex:1, border:"none", outline:"none", background:"transparent",
        font:"inherit", fontFamily:mono?t.mono:t.font, fontSize:13, color:t.text, minWidth:0 }}/>
    </div></label>;
}
function Card({ children, pad=true, style, onClick }) {
  const t = useT();
  return <div onClick={onClick} style={{ background:t.panel, border:`1px solid ${t.border}`,
    borderRadius:t.radiusLg, boxShadow:t.shadow, padding:pad?13:0, cursor:onClick?"pointer":"default",
    transition:"border-color .12s, box-shadow .12s", ...style }}>{children}</div>;
}
function SectionLabel({ children, style }) {
  const t = useT();
  return <div style={{ fontSize:11, fontWeight:600, letterSpacing:".05em", textTransform:"uppercase",
    color:t.textFaint, fontFamily:t.font, ...style }}>{children}</div>;
}
/* Functional +/- stepper */
function Stepper({ value, onChange, min=0, max=99, unit, suffix }) {
  const t = useT();
  const bump = (d) => onChange && onChange(Math.max(min, Math.min(max, value + d)));
  const bs = { width:30, border:"none", background:t.panel2, cursor:"pointer", color:t.textMuted, fontSize:15, height:"100%" };
  return <div style={{ display:"flex", alignItems:"center", border:`1px solid ${t.borderStrong}`,
    borderRadius:t.radius, overflow:"hidden", height:33 }}>
    <button aria-label="decrement" onClick={()=>bump(-1)} style={{ ...bs, borderRight:`1px solid ${t.border}` }}>–</button>
    <span style={{ padding:"0 12px", fontFamily:t.mono, fontSize:13, fontWeight:600, color:t.text, minWidth:unit?70:40, textAlign:"center" }}>
      {value}{suffix||""}{unit?" "+unit:""}</span>
    <button aria-label="increment" onClick={()=>bump(1)} style={{ ...bs, borderLeft:`1px solid ${t.border}` }}>+</button>
  </div>;
}
/* Modal shell */
function Modal({ title, onClose, children, width=560 }) {
  const t = useT();
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:90, background:"rgba(15,12,8,.5)",
      display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(2px)" }}>
      <div onClick={(e)=>e.stopPropagation()} style={{ width:"100%", maxWidth:width, maxHeight:"86vh", overflowY:"auto",
        background:t.panel, border:`1px solid ${t.border}`, borderRadius:t.radiusLg, boxShadow:t.shadowLg }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 16px",
          borderBottom:`1px solid ${t.border}`, position:"sticky", top:0, background:t.panel, zIndex:1 }}>
          <span style={{ fontSize:14.5, fontWeight:700, color:t.text }}>{title}</span>
          <IconBtn icon="x" size={15} onClick={onClose} title="Close"/>
        </div>
        <div style={{ padding:16 }}>{children}</div>
      </div>
    </div>);
}
function renderBody(text, t) {
  return text.split(/(\{\{[^}]+\}\})/g).map((p,i) => p.startsWith("{{")
    ? <span key={i} style={{ fontFamily:t.mono, fontSize:"0.86em", color:t.accentText, background:t.accentSoft,
        borderRadius:t.radiusSm, padding:"1px 5px", border:`1px solid ${t.accentBorder}`, whiteSpace:"nowrap" }}>{p}</span>
    : <span key={i}>{p}</span>);
}

/* ================= sequence model (mirrors SequenceBuilder.tsx) ================= */
const DEFAULT_SEQUENCE = [
  { label:"Initial email", subject:"Quick question about {{company}}'s outbound", delayDays:0,
    body:`Hi {{first_name}},\n\nNoticed {{company}} is hiring SDRs — usually a sign you're scaling outbound.\n\nWe help teams land in the primary inbox without the $500/mo tool stack. Worth a quick look?\n\nOpen to a 10-min call {{custom_day}}?\n\n— Mohit` },
  { label:"Bump", subject:"", delayDays:3,
    body:`Hi {{first_name}},\n\nFloating this back up — any thoughts?\n\n— Mohit` },
  { label:"Breakup", subject:"Should I close your file?", delayDays:4,
    body:`Hi {{first_name}},\n\nHaven't heard back, so I'll assume outbound isn't a priority at {{company}} right now. I'll close your file — if that changes, you know where to find me.\n\n— Mohit` },
];
const stepDay = (steps, i) => steps.slice(0, i+1).reduce((d,s)=>d+s.delayDays, 0);
function detectVariables(steps) {
  const found = new Set();
  for (const s of steps) for (const m of `${s.subject}\n${s.body}`.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)) found.add(m[1]);
  return [...found];
}
const SAMPLE_LEAD = { first_name:"Dana", last_name:"Whitfield", company:"Northwind SaaS", title:"VP Sales", custom_day:"Thursday", email:"dana@northwind.io" };
const substitute = (text) => text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, k) => SAMPLE_LEAD[k.trim()] ?? `⟨${k.trim()}⟩`);
const KNOWN_VARS = ["first_name","company","title","custom_day"];

/* ================= idea brief (mirrors buildIdeaBrief, + live counts) ================= */
const DAY_NAMES = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const LEAD_SOURCE_LABEL = { airscale:"Airscale (verified leads pushed via webhook)", csv:"CSV upload", paste:"Pasted list" };
function summariseDays(days) {
  const on = days.map((d,i)=>d?DAY_NAMES[i]:null).filter(Boolean);
  if (!on.length) return "no days selected";
  if (on.length===7) return "every day";
  const idxs = days.map((d,i)=>d?i:-1).filter((i)=>i>=0);
  const contiguous = idxs.every((v,i)=>i===0||v===idxs[i-1]+1);
  return contiguous && on.length>2 ? `${on[0]}–${on[on.length-1]}` : on.join(", ");
}
function buildIdeaBrief(s) {
  const { name, leadSource, sequence, sameThread, followups, schedule, maxFollowups, bounceThreshold, inboxes } = s;
  const nOn = inboxes.filter((b)=>b.on).length;
  const stops = [followups.stopReply&&"reply", followups.stopClick&&"link click", followups.stopMeeting&&"meeting booked"].filter(Boolean);
  const shape = sequence.map((x,i)=>`${x.label} (Day ${stepDay(sequence,i)})`).join(", ");
  const vars = detectVariables(sequence);
  const copy = sequence.flatMap((x,i)=>{
    const subject = i>0 && sameThread && !x.subject ? "(blank — same thread)" : x.subject || "(no subject)";
    return [`--- Step ${i+1} · ${x.label} · Day ${stepDay(sequence,i)} ---`, `Subject: ${subject}`, x.body.trim(), ""];
  });
  return [
    name.trim() || "New cold email campaign",
    "",
    `Lead source: ${LEAD_SOURCE_LABEL[leadSource] ?? leadSource}.`,
    `Sequence: ${sequence.length}-step — ${shape}; skip-on-reply enabled.`,
    `Follow-up: stop on ${stops.length?stops.join(", "):"nothing"}; ${sameThread?"same-thread bumps":"new thread per step"}; max ${maxFollowups} per lead.`,
    `Schedule: ${summariseDays(schedule.days)}, ${schedule.from}–${schedule.to}, ${schedule.tz}; rotated across ${nOn} inboxes with ESP matching + bounce protection (pause >${bounceThreshold}%).`,
    `Merge variables: ${vars.length?vars.map((v)=>`{{${v}}}`).join(", "):"none"}.`,
    "",
    "Drafted sequence copy (use as the starting templates):",
    ...copy,
  ].join("\n");
}

/* ================= Sequence Builder (step 3) ================= */
function SequenceBuilder({ steps, setSteps, sameThread, setSameThread, active, setActive, defaultWait, onPreview, onRewrite }) {
  const t = useT();
  const toast = useToast();
  const [varOpen, setVarOpen] = useState(false);
  const curIdx = Math.min(active, steps.length-1);
  const cur = steps[curIdx];
  const patch = (edits) => setSteps(steps.map((s,i)=>i===curIdx?{...s,...edits}:s));
  const addStep = () => { setSteps([...steps, { label:`Follow-up ${steps.length}`, subject:"", delayDays:defaultWait, body:"Hi {{first_name}},\n\n" }]); setActive(steps.length); toast("Step added"); };
  const removeStep = () => {
    if (steps.length<=1) { toast("Can't remove the only step"); return; }
    setSteps(steps.filter((_,i)=>i!==curIdx));
    setActive(Math.max(0, curIdx-1));
    toast("Step removed");
  };
  const words = cur.body.trim() ? cur.body.trim().split(/\s+/).length : 0;
  const vars = detectVariables(steps);
  const subjectShown = curIdx>0 && sameThread && !cur.subject;
  const insertVar = (v) => { patch({ body: cur.body + `{{${v}}}` }); setVarOpen(false); toast(`{{${v}}} inserted`); };

  const tool = (n, msg) => <button title={msg} onClick={()=>toast(msg + " — decorative in this preview")} style={{ width:30, height:30, border:"none", background:"transparent",
    borderRadius:t.radiusSm, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name={n} size={15} color={t.textMuted}/></button>;

  return (
    <div style={{ height:"100%", display:"grid", gridTemplateColumns:"320px 1fr 268px", minHeight:0 }}>
      {/* left rail */}
      <div style={{ borderRight:`1px solid ${t.border}`, padding:16, overflowY:"auto" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <SectionLabel>Sequence · {steps.length} steps</SectionLabel><Badge tone="accent">Skip on reply</Badge></div>
        <div>
          {steps.map((s,i)=>{
            const isOn = curIdx===i;
            return (
              <div key={i}>
                {i>0 && (
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"1px 0" }}>
                    <div style={{ width:1.5, height:14, background:t.borderStrong }}/>
                    <div style={{ display:"flex", alignItems:"center", gap:6, padding:"4px 6px 4px 10px", border:`1px dashed ${t.borderStrong}`,
                      borderRadius:999, background:t.panel2, color:t.textMuted, fontSize:12, fontWeight:500 }}>
                      <Icon name="clock" size={13} color={t.textMuted}/> Wait
                      <button aria-label="less wait" onClick={()=>setSteps(steps.map((x,j)=>j===i?{...x,delayDays:Math.max(1,x.delayDays-1)}:x))}
                        style={{ border:"none", background:"transparent", cursor:"pointer", color:t.textMuted, fontSize:13, padding:"0 2px" }}>–</button>
                      <b style={{ fontFamily:t.mono, color:t.text }}>{s.delayDays}</b>
                      <button aria-label="more wait" onClick={()=>setSteps(steps.map((x,j)=>j===i?{...x,delayDays:Math.min(30,x.delayDays+1)}:x))}
                        style={{ border:"none", background:"transparent", cursor:"pointer", color:t.textMuted, fontSize:13, padding:"0 2px" }}>+</button>
                      days
                    </div>
                    <div style={{ width:1.5, height:14, background:t.borderStrong }}/>
                  </div>)}
                <div onClick={()=>setActive(i)} style={{ cursor:"pointer", padding:12, borderRadius:t.radiusLg,
                  border:`1px solid ${isOn?t.accent:t.border}`, background:isOn?t.accentSoft:t.panel,
                  boxShadow:isOn?`0 0 0 1px ${t.accent}`:t.shadow, transition:"all .12s" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:26, height:26, borderRadius:t.radius, flex:"0 0 auto", background:isOn?t.accent:t.panel2,
                      color:isOn?"#fff":t.textMuted, display:"flex", alignItems:"center", justifyContent:"center", border:isOn?"none":`1px solid ${t.border}` }}>
                      <Icon name="mail" size={14}/></div>
                    <span style={{ flex:1, fontSize:13, fontWeight:600, color:t.text }}>Step {i+1} · {s.label}</span>
                    <SectionLabel style={{ fontSize:10 }}>Day {stepDay(steps,i)}</SectionLabel>
                  </div>
                  <div style={{ marginTop:7, fontSize:12, color:t.textMuted, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {i>0 && sameThread && !s.subject ? "Re: (same thread)" : s.subject || "(no subject)"}</div>
                </div>
              </div>);
          })}
        </div>
        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          <Btn kind="soft" size="sm" icon="plus" full onClick={addStep}>Add step</Btn>
        </div>
      </div>

      {/* center editor */}
      <div style={{ overflowY:"auto", padding:22, display:"flex", flexDirection:"column", gap:14 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <input value={cur.label} onChange={(e)=>patch({ label:e.target.value })}
              style={{ fontSize:15, fontWeight:700, color:t.text, border:"none", outline:"none", background:"transparent", font:"inherit", width:260 }}/>
            <div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>
              {curIdx===0 ? "Sent at campaign start · Day 0" : `Sends after a ${cur.delayDays}-day wait · Day ${stepDay(steps,curIdx)}`}</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Btn kind="soft" size="sm" icon="eye" onClick={onPreview}>Preview</Btn>
            <IconBtn icon="trash" size={15} onClick={removeStep} title="Remove step"/>
          </div>
        </div>
        <Card>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
            <SectionLabel>Subject</SectionLabel>
            {curIdx>0 && (
              <label style={{ display:"flex", alignItems:"center", gap:7, fontSize:12, color:t.textMuted, cursor:"pointer" }}>
                <Toggle on={sameThread} onClick={()=>setSameThread(!sameThread)}/> Same thread (blank subject)</label>)}
          </div>
          {subjectShown ? (
            <div style={{ padding:"9px 11px", border:`1px solid ${t.borderStrong}`, borderRadius:t.radius,
              background:t.panel2, fontSize:14, minHeight:20, color:t.textFaint }}>
              <i>Empty — replies stay in the original thread</i></div>
          ) : (
            <input value={cur.subject} onChange={(e)=>patch({ subject:e.target.value })}
              placeholder="Subject line — {{merge_tags}} welcome"
              style={{ width:"100%", padding:"9px 11px", border:`1px solid ${t.borderStrong}`, borderRadius:t.radius,
                background:t.panel, fontSize:14, color:t.text, outline:"none", font:"inherit" }}/>)}
        </Card>
        <Card pad={false} style={{ overflow:"visible", display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", alignItems:"center", gap:2, padding:"6px 8px", borderBottom:`1px solid ${t.border}`, background:t.panel2, position:"relative", borderRadius:`${t.radiusLg}px ${t.radiusLg}px 0 0` }}>
            {tool("bold","Bold")}{tool("italic","Italic")}{tool("link","Link")}
            <div style={{ width:1, height:18, background:t.border, margin:"0 5px" }}/>
            <div style={{ position:"relative" }}>
              <button onClick={()=>setVarOpen(!varOpen)}
                style={{ display:"flex", alignItems:"center", gap:5, height:30, padding:"0 9px", border:"none",
                background:varOpen?t.accentSoft:"transparent", borderRadius:t.radiusSm, cursor:"pointer", color:t.accentText, fontWeight:600, fontSize:12, fontFamily:t.font }}>
                <Icon name="braces" size={14} color={t.accentText}/> Insert variable <Icon name="chevD" size={12} color={t.accentText}/></button>
              {varOpen && (
                <div style={{ position:"absolute", top:34, left:0, zIndex:40, background:t.panel, border:`1px solid ${t.border}`,
                  borderRadius:t.radius, boxShadow:t.shadowLg, padding:6, minWidth:170 }}>
                  {KNOWN_VARS.map((v)=>(
                    <button key={v} onClick={()=>insertVar(v)} style={{ display:"flex", alignItems:"center", gap:8, width:"100%",
                      padding:"7px 9px", border:"none", background:"transparent", cursor:"pointer", borderRadius:t.radiusSm,
                      fontFamily:t.mono, fontSize:12.5, color:t.accentText, textAlign:"left" }}
                      onMouseEnter={(e)=>e.currentTarget.style.background=t.accentSoft}
                      onMouseLeave={(e)=>e.currentTarget.style.background="transparent"}>
                      {`{{${v}}}`}<span style={{ fontFamily:t.font, color:t.textFaint, fontSize:11.5, marginLeft:"auto" }}>{SAMPLE_LEAD[v]}</span>
                    </button>))}
                </div>)}
            </div>
            <div style={{ flex:1 }}/>
            <Btn kind="soft" size="sm" icon="sparkle" onClick={onRewrite}>Rewrite</Btn>
          </div>
          <textarea value={cur.body} onChange={(e)=>patch({ body:e.target.value })} spellCheck={false}
            style={{ padding:18, fontSize:14, lineHeight:1.6, color:t.text, minHeight:200, flex:1,
              border:"none", outline:"none", resize:"vertical", background:"transparent", font:"inherit", width:"100%" }}/>
          <div style={{ display:"flex", alignItems:"center", gap:14, padding:"8px 14px", borderTop:`1px solid ${t.border}`, background:t.panel2, fontSize:11.5, color:t.textFaint, borderRadius:`0 0 ${t.radiusLg}px ${t.radiusLg}px` }}>
            <span style={{ fontFamily:t.mono }}>{words} words</span>
            <span style={{ fontFamily:t.mono }}>~{Math.max(1, Math.round(words/3.2))}s read</span>
            <span style={{ display:"flex", alignItems:"center", gap:5 }}><Icon name="braces" size={12} color={t.textFaint}/> {vars.length} variables</span></div>
        </Card>
        <Card style={{ background:t.panel2 }}>
          <SectionLabel style={{ marginBottom:8 }}>Preview with merge tags</SectionLabel>
          <div style={{ fontSize:13.5, lineHeight:1.6, color:t.text, whiteSpace:"pre-wrap" }}>{renderBody(cur.body, t)}</div>
        </Card>
      </div>

      {/* right checks */}
      <div style={{ borderLeft:`1px solid ${t.border}`, padding:16, overflowY:"auto", display:"flex", flexDirection:"column", gap:12 }}>
        <Card>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
            <SectionLabel>Readability</SectionLabel>
            <span style={{ width:24, height:24, borderRadius:t.radiusSm, background:t.good, color:"#fff", fontWeight:800, fontSize:13, fontFamily:t.mono, display:"flex", alignItems:"center", justifyContent:"center" }}>A</span></div>
          <div style={{ display:"flex", gap:4, marginBottom:8 }}>{[0,1,2,3,4].map(i=><div key={i} style={{ flex:1, height:5, borderRadius:3, background:i===0?t.good:t.border }}/>)}</div>
          <div style={{ fontSize:12, color:t.textMuted, lineHeight:1.45 }}>Reads at a <b style={{ color:t.text }}>6th-grade</b> level. Short sentences, no jargon.</div>
        </Card>
        <Card>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
            <SectionLabel>Spam check</SectionLabel>
            <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:12, fontWeight:600, color:t.good }}><Icon name="checkCircle" size={15} color={t.good}/> Low risk</span></div>
          {[["checkCircle",t.good,"No spam-trigger words"],["checkCircle",t.good,"1 link, clean domain"],["alert",t.warn,"“$500” — consider rephrasing"]].map(([ic,c,tx],i)=>(
            <div key={i} style={{ display:"flex", alignItems:"center", gap:8, padding:"5px 0", fontSize:12, color:t.textMuted }}><Icon name={ic} size={14} color={c}/><span>{tx}</span></div>))}
        </Card>
        <Card>
          <SectionLabel>Variables detected</SectionLabel>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:10 }}>
            {vars.length ? vars.map(v=><span key={v} style={{ fontFamily:t.mono, fontSize:11.5, color:t.accentText, background:t.accentSoft, border:`1px solid ${t.accentBorder}`, borderRadius:t.radiusSm, padding:"3px 8px" }}>{`{{${v}}}`}</span>)
              : <span style={{ fontSize:12, color:t.textFaint }}>None yet — add {"{{merge_tags}}"} to personalise.</span>}</div>
          <div style={{ marginTop:10, fontSize:11.5, color:t.textMuted, display:"flex", alignItems:"center", gap:6 }}><Icon name="checkCircle" size={13} color={t.good}/> All mapped from your CSV</div>
        </Card>
        <div style={{ padding:13, borderRadius:t.radiusLg, border:`1px dashed ${t.borderStrong}`, background:t.panel2 }}>
          <div style={{ fontSize:11.5, color:t.textMuted, lineHeight:1.5 }}><b style={{ color:t.text }}>Tip ·</b> 6 leads are missing <span style={{ fontFamily:t.mono, color:t.accentText }}>{`{{custom_day}}`}</span>. Set a fallback so the line never breaks.</div>
        </div>
      </div>
    </div>);
}

/* ================= shared layouts ================= */
function FormStep({ title, sub, children, width=880 }) {
  const t = useT();
  return <div style={{ padding:"28px 20px 40px" }}><div style={{ maxWidth:width, margin:"0 auto" }}>
    <div style={{ marginBottom:22 }}><div style={{ fontSize:21, fontWeight:750, color:t.text, letterSpacing:"-.02em" }}>{title}</div>
      {sub && <div style={{ fontSize:13.5, color:t.textFaint, marginTop:4 }}>{sub}</div>}</div>{children}</div></div>;
}
function SettingRow({ title, sub, children }) {
  const t = useT();
  return <div style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 0", borderBottom:`1px solid ${t.border}` }}>
    <div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:13.5, fontWeight:600, color:t.text }}>{title}</div>
      {sub && <div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>{sub}</div>}</div>
    <div style={{ flex:"0 0 auto", display:"flex", alignItems:"center", gap:10 }}>{children}</div></div>;
}

/* ================= STEP 1 · Leads ================= */
function StepLeads({ src, setSrc, leadCount, setLeadCount, leadFile, setLeadFile }) {
  const t = useT();
  const toast = useToast();
  const fileRef = React.useRef(null);
  const sources = [
    { id:"airscale", icon:"zap", name:"Airscale", desc:"Live leads pushed via webhook", badge:"Connected", tone:"good" },
    { id:"csv", icon:"upload", name:"CSV upload", desc:"Drag & drop or browse files", badge:null },
    { id:"paste", icon:"list", name:"Paste list", desc:"Paste emails or rows directly", badge:null },
  ];
  const onFile = (f) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result).split(/\r?\n/).filter((l)=>l.trim()).length;
      const n = Math.max(0, lines - 1); // minus header
      setLeadCount(n);
      setLeadFile(f.name);
      toast(`${n.toLocaleString()} leads parsed from ${f.name}`);
    };
    reader.readAsText(f);
  };
  return (
    <FormStep title="Import your leads" sub="Pick a source. Airscale pushes verified leads straight into MohitOS — no polling.">
      <input ref={fileRef} type="file" accept=".csv,.txt" style={{ display:"none" }} onChange={(e)=>onFile(e.target.files && e.target.files[0])}/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:20 }}>
        {sources.map((s)=>{ const on=src===s.id; return (
          <Card key={s.id} onClick={()=>setSrc(s.id)} style={{ borderColor:on?t.accent:t.border,
            boxShadow:on?`0 0 0 1px ${t.accent}, ${t.shadow}`:t.shadow, background:on?t.accentSoft:t.panel }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ width:34, height:34, borderRadius:t.radius, background:on?t.accent:t.panel2, border:on?"none":`1px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Icon name={s.icon} size={17} color={on?"#fff":t.textMuted}/></div>
              {s.badge ? <Badge tone={s.tone} icon="check">{s.badge}</Badge>
                : <span style={{ width:16, height:16, borderRadius:999, border:`1.5px solid ${on?t.accent:t.borderStrong}`, background:on?t.accent:"transparent", display:"flex", alignItems:"center", justifyContent:"center" }}>{on && <Icon name="check" size={11} color="#fff" sw={3}/>}</span>}
            </div>
            <div style={{ fontSize:14, fontWeight:700, color:t.text }}>{s.name}</div>
            <div style={{ fontSize:12, color:t.textFaint, marginTop:3 }}>{s.desc}</div>
          </Card>); })}
      </div>
      {src==="airscale" && (
        <Card>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
            <Icon name="zap" size={18} color={t.good}/>
            <div style={{ flex:1 }}><div style={{ fontSize:13.5, fontWeight:650, color:t.text }}>Airscale webhook is live</div>
              <div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>Endpoint receiving pushes from Airscale.io</div></div>
            <Badge tone="good" icon="dot">Receiving</Badge></div>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 12px", borderRadius:t.radius, background:t.panel2, border:`1px solid ${t.border}` }}>
            <Icon name="link" size={14} color={t.textFaint}/>
            <span style={{ fontFamily:t.mono, fontSize:12, color:t.textMuted, flex:1, overflow:"hidden", textOverflow:"ellipsis" }}>POST /api/cold/airscale-webhook</span>
            <IconBtn icon="copy" size={14} title="Copy endpoint" onClick={()=>{ if (navigator.clipboard) navigator.clipboard.writeText("POST /api/cold/airscale-webhook").then(()=>toast("Endpoint copied"), ()=>toast("Copy blocked by browser")); else toast("Copy not available"); }}/></div>
        </Card>)}
      {src==="csv" && (
        <div onClick={()=>fileRef.current && fileRef.current.click()}
          onDragOver={(e)=>e.preventDefault()}
          onDrop={(e)=>{ e.preventDefault(); onFile(e.dataTransfer.files && e.dataTransfer.files[0]); }}
          style={{ border:`2px dashed ${t.borderStrong}`, borderRadius:t.radiusLg, padding:"44px 20px", textAlign:"center", background:t.panel, cursor:"pointer" }}>
          <div style={{ width:48, height:48, borderRadius:999, background:t.accentSoft, margin:"0 auto 14px", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="upload" size={22} color={t.accentText}/></div>
          <div style={{ fontSize:14.5, fontWeight:650, color:t.text }}>{leadFile ? `Loaded: ${leadFile}` : "Drop your CSV here"}</div>
          <div style={{ fontSize:12.5, color:t.textFaint, marginTop:4, marginBottom:16 }}>{leadFile ? `${leadCount.toLocaleString()} data rows — drop another file to replace` : "or click to browse — we'll map columns in the next step"}</div>
          <Btn kind="soft" icon="file">Browse files</Btn>
        </div>)}
      {src==="paste" && (
        <Card pad={false}>
          <textarea placeholder={"Paste emails or CSV rows, one per line…"} spellCheck={false}
            onChange={(e)=>{ const n=e.target.value.split(/\r?\n/).filter((l)=>l.trim()).length; setLeadCount(n); setLeadFile(null); }}
            style={{ width:"100%", minHeight:140, padding:14, border:"none", outline:"none", resize:"vertical",
              background:"transparent", font:"inherit", fontFamily:t.mono, fontSize:12.5, color:t.text }}/>
        </Card>)}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:22, marginBottom:10 }}>
        <SectionLabel>Ready for this campaign</SectionLabel><span style={{ fontSize:12, color:t.textFaint }}>Deduped against 14 prior campaigns</span></div>
      <Card><div style={{ display:"flex", gap:28 }}>
        {[[leadCount.toLocaleString(),"Leads imported",t.accent],[Math.max(0,leadCount-6).toLocaleString(),"With company",t.good],["6","Missing custom_day",t.warn],["41","Duplicates removed",t.textMuted]].map(([n,l,c],i)=>(
          <div key={i} style={{ flex:1 }}><div style={{ fontSize:22, fontWeight:750, color:c, letterSpacing:"-.02em" }}>{n}</div><div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>{l}</div></div>))}
      </div></Card>
    </FormStep>);
}

/* ================= STEP 2 · Mapping ================= */
const FIELD_OPTIONS = ["Email","First name","Company","Job title","custom_day","Custom · linkedin","Don't import"];
function StepMapping({ rows, setRows, leadCount }) {
  const t = useT();
  const setField = (i, field) => setRows(rows.map((r,j)=>j===i?{...r, field}:r));
  return (
    <FormStep title="Map your columns" sub="We auto-matched 6 of 7. Confirm the mapping — fields power your {{merge_tags}}.">
      <Card pad={false} style={{ overflow:"hidden" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 30px 1fr 1fr", padding:"10px 16px", borderBottom:`1px solid ${t.border}`, background:t.panel2 }}>
          {["CSV column","","MohitOS field","Sample value"].map((h,i)=><SectionLabel key={i} style={{ fontSize:10 }}>{h}</SectionLabel>)}</div>
        {rows.map((r,i)=>{
          const skip = r.field==="Don't import";
          return (
          <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 30px 1fr 1fr", alignItems:"center", padding:"11px 16px", borderBottom:i<rows.length-1?`1px solid ${t.border}`:"none" }}>
            <span style={{ fontFamily:t.mono, fontSize:12.5, color:t.text, fontWeight:600 }}>{r.col}</span>
            <Icon name="arrowR" size={14} color={t.textFaint}/>
            <select value={r.field} onChange={(e)=>setField(i, e.target.value)} style={{ height:33, border:`1px solid ${t.borderStrong}`,
              borderRadius:t.radius, padding:"0 8px", background:skip?t.panel2:t.panel, maxWidth:230, font:"inherit", fontSize:13,
              color:skip?t.textFaint:t.text, outline:"none" }}>
              {FIELD_OPTIONS.map((o)=><option key={o} value={o}>{o}</option>)}
            </select>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontFamily:t.mono, fontSize:12, color:t.textMuted, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.sample}</span>
              {r.field==="Email" && <Badge tone="accent">required</Badge>}
              {r.field!=="Email" && !skip && <Icon name="checkCircle" size={15} color={t.good}/>}
              {skip && <Icon name="x" size={14} color={t.textFaint}/>}</div>
          </div>);})}
      </Card>
      <div style={{ display:"flex", alignItems:"center", gap:9, marginTop:14, fontSize:12.5, color:t.textMuted }}>
        {rows.some((r)=>r.field==="Email")
          ? <><Icon name="checkCircle" size={15} color={t.good}/> All required fields mapped. {leadCount.toLocaleString()} rows will import cleanly.</>
          : <><Icon name="alert" size={15} color={t.warn}/> Map a column to Email — it's required for sending.</>}
      </div>
    </FormStep>);
}

/* ================= STEP 4 · Follow-up ================= */
function StepFollowup({ rules, setRules, sameThread, setSameThread, maxFollowups, setMaxFollowups, defaultWait, setDefaultWait, sequence }) {
  const t = useT();
  const set = (k)=>()=>setRules({ ...rules, [k]:!rules[k] });
  return (
    <FormStep title="Follow-up rules" sub="Global behavior across every step. Per-step timing lives in the sequence.">
      <Card style={{ marginBottom:16 }}>
        <SectionLabel style={{ marginBottom:4 }}>Stop a lead's follow-ups when…</SectionLabel>
        <SettingRow title="They reply" sub="Conditional skip-on-reply — the rest of the sequence is cancelled for that lead"><Toggle on={rules.stopReply} onClick={set("stopReply")}/></SettingRow>
        <SettingRow title="They click a link" sub="Useful for warm sequences where a click is intent"><Toggle on={rules.stopClick} onClick={set("stopClick")}/></SettingRow>
        <SettingRow title="They book a meeting" sub="Detected via your calendar link"><Toggle on={rules.stopMeeting} onClick={set("stopMeeting")}/></SettingRow>
      </Card>
      <Card style={{ marginBottom:16 }}>
        <SettingRow title="Thread behavior" sub="A blank subject keeps the follow-up in the original email thread — shared with the sequence builder's toggle"><Toggle on={sameThread} onClick={()=>setSameThread(!sameThread)}/></SettingRow>
        <SettingRow title="Max follow-ups per lead" sub="Hard cap regardless of sequence length"><Stepper value={maxFollowups} onChange={setMaxFollowups} min={1} max={10}/></SettingRow>
        <SettingRow title="Default wait between steps" sub="Applied to new steps you add"><Stepper value={defaultWait} onChange={setDefaultWait} min={1} max={14} unit="days"/></SettingRow>
      </Card>
      <SectionLabel style={{ marginBottom:10 }}>Sequence timeline — live from your sequence</SectionLabel>
      <Card>
        <div style={{ display:"flex", alignItems:"center" }}>
          {sequence.map((s,i)=>(
            <React.Fragment key={i}>
              {i>0 && (
                <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"0 6px", marginBottom:26, minWidth:46 }}>
                  <div style={{ height:1.5, width:"100%", background:t.borderStrong }}/>
                  <span style={{ fontFamily:t.mono, fontSize:10, color:t.textFaint }}>wait {s.delayDays}d</span>
                </div>)}
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6, flex:"0 0 auto" }}>
                <div style={{ width:40, height:40, borderRadius:t.radius, background:t.accentSoft, border:`1px solid ${t.accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="mail" size={17} color={t.accentText}/></div>
                <span style={{ fontSize:11.5, fontWeight:650, color:t.text, maxWidth:90, textAlign:"center", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{s.label}</span>
                <span style={{ fontFamily:t.mono, fontSize:10, color:t.textFaint }}>Day {stepDay(sequence,i)}</span>
              </div>
            </React.Fragment>))}
        </div>
      </Card>
    </FormStep>);
}

/* ================= STEP 5 · Schedule ================= */
function StepSchedule({ sched, setSched, guards, setGuards, bounceThreshold, setBounceThreshold, inboxes, setInboxes, onManage }) {
  const t = useT();
  const days=["M","T","W","T","F","S","S"];
  const toggleDay = (i)=>setSched({ ...sched, days: sched.days.map((a,j)=>j===i?!a:a) });
  const toggleInbox = (i)=>setInboxes(inboxes.map((b,j)=>j===i?{...b,on:!b.on}:b));
  const nOn = inboxes.filter((b)=>b.on).length;
  const cap = inboxes.filter((b)=>b.on).reduce((s,b)=>s+b.cap,0);
  return (
    <FormStep title="Schedule & settings" sub="Inboxes, sending window, and the guardrails that protect deliverability." width={920}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <Card style={{ gridColumn:"1 / -1" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <div><div style={{ fontSize:13.5, fontWeight:700, color:t.text }}>Sending inboxes</div>
              <div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>{nOn} selected · {cap} emails/day capacity · rotated automatically</div></div>
            <Btn kind="soft" size="sm" icon="server" onClick={onManage}>Manage</Btn></div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {inboxes.map((b,i)=>(
              <div key={i} onClick={()=>toggleInbox(i)} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 11px", borderRadius:t.radius, border:`1px solid ${b.on?t.accentBorder:t.border}`, background:b.on?t.accentSoft:t.panel, cursor:"pointer" }}>
                <span style={{ width:16, height:16, borderRadius:4, border:`1.5px solid ${b.on?t.accent:t.borderStrong}`, background:b.on?t.accent:"transparent", display:"flex", alignItems:"center", justifyContent:"center", flex:"0 0 auto" }}>{b.on && <Icon name="check" size={11} color="#fff" sw={3}/>}</span>
                <div style={{ flex:1, minWidth:0 }}><div style={{ fontFamily:t.mono, fontSize:12, fontWeight:600, color:t.text, overflow:"hidden", textOverflow:"ellipsis" }}>{b.e}</div>
                  <div style={{ fontSize:10.5, color:t.textFaint }}>{b.esp} · {b.cap}/day</div></div>
                {b.warm && <Badge tone="warn" icon="flame">Warming</Badge>}</div>))}
          </div>
        </Card>
        <Card>
          <div style={{ fontSize:13.5, fontWeight:700, color:t.text, marginBottom:12 }}>Sending window</div>
          <SectionLabel style={{ marginBottom:8 }}>Days</SectionLabel>
          <div style={{ display:"flex", gap:6, marginBottom:16 }}>
            {days.map((d,i)=><button key={i} onClick={()=>toggleDay(i)} style={{ width:34, height:34, borderRadius:t.radius, border:`1px solid ${sched.days[i]?t.accent:t.border}`, background:sched.days[i]?t.accent:t.panel, color:sched.days[i]?"#fff":t.textMuted, fontWeight:700, fontSize:12.5, cursor:"pointer", fontFamily:t.font }}>{d}</button>)}</div>
          <div style={{ display:"flex", gap:10 }}>
            <Field label="From" value={sched.from} onChange={(v)=>setSched({ ...sched, from:v })} mono style={{ flex:1 }}/>
            <Field label="To" value={sched.to} onChange={(v)=>setSched({ ...sched, to:v })} mono style={{ flex:1 }}/></div>
          <div style={{ marginTop:12 }}><Field label="Timezone" value={sched.tz} onChange={(v)=>setSched({ ...sched, tz:v })}/></div>
        </Card>
        <Card>
          <div style={{ fontSize:13.5, fontWeight:700, color:t.text, marginBottom:4 }}>Guardrails</div>
          <SettingRow title="Ramp up volume" sub="Start low, scale daily sends gradually"><Toggle on={guards.ramp} onClick={()=>setGuards({...guards, ramp:!guards.ramp})}/></SettingRow>
          <SettingRow title="ESP matching" sub="Send Google→Google, MS→MS where possible"><Toggle on={guards.esp} onClick={()=>setGuards({...guards, esp:!guards.esp})}/></SettingRow>
          <SettingRow title="Bounce protection" sub="Auto-pause an inbox over threshold"><Toggle on={guards.bounce} onClick={()=>setGuards({...guards, bounce:!guards.bounce})}/></SettingRow>
          <SettingRow title="Pause campaign if bounce rate >" sub="Across all inboxes, rolling 24h"><Stepper value={bounceThreshold} onChange={setBounceThreshold} min={1} max={15} suffix="%"/></SettingRow>
        </Card>
      </div>
    </FormStep>);
}

/* ================= STEP 6 · Review (computed) ================= */
function StepReview({ go, st }) {
  const t = useT();
  const { leadSource, sequence, sameThread, followups, schedule, maxFollowups, inboxes, leadCount } = st;
  const stops = [followups.stopReply&&"reply", followups.stopClick&&"click", followups.stopMeeting&&"meeting"].filter(Boolean);
  const leadVia = leadSource==="airscale" ? "via Airscale" : leadSource==="csv" ? "via CSV upload" : "via pasted list";
  const openerWords = sequence[0] && sequence[0].body.trim() ? sequence[0].body.trim().split(/\s+/).length : 0;
  const seqVars = detectVariables(sequence);
  const nOn = inboxes.filter((b)=>b.on).length;
  const cap = inboxes.filter((b)=>b.on).reduce((s,b)=>s+b.cap,0);
  const items = [
    { icon:"users", label:"Leads", value:`${leadCount.toLocaleString()} imported · ${leadVia}`, step:0 },
    { icon:"braces", label:"Mapping", value:"7 columns mapped · 6 variables", step:1 },
    { icon:"mail", label:"Sequence", value:`${sequence.length} steps · ${openerWords}-word opener · ${seqVars.length} merge variables`, step:2 },
    { icon:"split", label:"Follow-up", value:`Stop on ${stops.length?stops.join(" & "):"nothing"} · max ${maxFollowups} · ${sameThread?"same thread":"new thread"}`, step:3 },
    { icon:"calendar", label:"Schedule", value:`${summariseDays(schedule.days)} · ${schedule.from}–${schedule.to} · ${nOn} inboxes`, step:4 },
    { icon:"shield", label:"Deliverability", value:"ESP matching · bounce protection on", step:4 },
  ];
  const daysToFinish = cap ? Math.ceil(leadCount / cap) : "∞";
  return (
    <FormStep title="Review & launch" sub="Everything checks out. Confirm the details, then launch.">
      <Card pad={false} style={{ overflow:"hidden", marginBottom:16 }}>
        {items.map((it,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:13, padding:"14px 16px", borderBottom:i<items.length-1?`1px solid ${t.border}`:"none" }}>
            <div style={{ width:32, height:32, borderRadius:t.radius, background:t.panel2, border:`1px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"center", flex:"0 0 auto" }}><Icon name={it.icon} size={16} color={t.textMuted}/></div>
            <div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:12.5, fontWeight:700, color:t.text }}>{it.label}</div><div style={{ fontSize:12.5, color:t.textMuted, marginTop:1 }}>{it.value}</div></div>
            <Icon name="checkCircle" size={17} color={t.good}/>
            <button onClick={()=>go(it.step)} style={{ border:"none", background:"transparent", color:t.accentText, fontWeight:600, fontSize:12.5, cursor:"pointer", fontFamily:t.font }}>Edit</button>
          </div>))}
      </Card>
      <div style={{ display:"flex", gap:12 }}>
        {[[leadCount.toLocaleString(),"leads"],[String(nOn),"inboxes"],[`~${daysToFinish} days`,"to complete"],[`~${cap}/day`,"send pace"]].map(([n,l],i)=>(
          <Card key={i} style={{ flex:1 }}><div style={{ fontSize:20, fontWeight:750, color:t.text, letterSpacing:"-.02em" }}>{n}</div><div style={{ fontSize:12, color:t.textFaint, marginTop:2 }}>{l}</div></Card>))}
      </div>
    </FormStep>);
}

/* ================= STEP 7 · Launch ================= */
function StepLaunch({ st, brief, launched, onLaunch, onExit }) {
  const t = useT();
  const toast = useToast();
  const nOn = st.inboxes.filter((b)=>b.on).length;
  if (launched) return (
    <div style={{ minHeight:"100%", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ maxWidth:720, width:"100%" }}>
        <div style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ width:72, height:72, borderRadius:999, background:t.goodSoft, margin:"0 auto 20px", display:"flex", alignItems:"center", justifyContent:"center", border:`1px solid ${t.goodSoft}` }}><Icon name="check" size={36} color={t.good} sw={2.4}/></div>
          <div style={{ fontSize:24, fontWeight:750, color:t.text, letterSpacing:"-.02em" }}>Campaign queued (preview)</div>
          <div style={{ fontSize:14, color:t.textMuted, marginTop:8, lineHeight:1.5 }}>
            In production this brief is POSTed to <span style={{ fontFamily:t.mono, fontSize:12.5 }}>/api/campaign-runs</span> — the agent
            plans the ICP, provisions via Maildoso, drafts from your templates, and pulls leads. This is the exact payload:</div>
        </div>
        <Card pad={false} style={{ overflow:"hidden" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"9px 14px", borderBottom:`1px solid ${t.border}`, background:t.panel2 }}>
            <SectionLabel>idea brief → /api/campaign-runs</SectionLabel>
            <Badge tone="purple" icon="send">voice: salesos-direct</Badge></div>
          <pre style={{ margin:0, padding:16, fontFamily:t.mono, fontSize:12, lineHeight:1.55, color:t.text, whiteSpace:"pre-wrap", maxHeight:380, overflowY:"auto" }}>{brief}</pre>
        </Card>
        <div style={{ display:"flex", gap:10, justifyContent:"center", marginTop:20 }}>
          <Btn kind="soft" icon="campaigns" onClick={onExit}>Back to start</Btn>
          <Btn kind="primary" icon="copy" onClick={()=>{ if (navigator.clipboard) navigator.clipboard.writeText(brief).then(()=>toast("Brief copied to clipboard"), ()=>toast("Copy blocked by browser")); else toast("Copy not available"); }}>Copy brief</Btn>
        </div>
      </div>
    </div>);
  return (
    <FormStep title="Ready to launch" sub="Sending is handled by Smartlead across your provisioned inboxes." width={620}>
      <Card style={{ textAlign:"center", padding:32 }}>
        <div style={{ width:60, height:60, borderRadius:t.radiusLg, background:t.accentSoft, margin:"0 auto 18px", display:"flex", alignItems:"center", justifyContent:"center", border:`1px solid ${t.accentBorder}` }}><Icon name="zap" size={28} color={t.accentText}/></div>
        <div style={{ fontSize:17, fontWeight:750, color:t.text }}>{st.name || "Untitled campaign"}</div>
        <div style={{ fontSize:13, color:t.textMuted, marginTop:6 }}>{st.leadCount.toLocaleString()} leads · {st.sequence.length}-step sequence · {nOn} inboxes · starts in next window</div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, margin:"18px 0", fontSize:12, color:t.textFaint }}><Icon name="send" size={14} color={t.purple}/> Routed to <b style={{ color:t.text }}>Smartlead</b> sequencer via Maildoso export</div>
        <Btn kind="primary" size="lg" iconR="zap" onClick={onLaunch} disabled={nOn===0} style={{ width:"100%" }}>{nOn===0?"Select at least one inbox":"Launch campaign"}</Btn>
        <div style={{ fontSize:11.5, color:t.textFaint, marginTop:12 }}>Preview mode — shows the composed idea brief instead of creating a run.</div>
      </Card>
    </FormStep>);
}

/* ================= Modals ================= */
function PreviewModal({ steps, sameThread, active, onClose }) {
  const t = useT();
  const i = Math.min(active, steps.length-1);
  const s = steps[i];
  const subject = i>0 && sameThread && !s.subject ? `Re: ${substitute(steps[0].subject)}` : substitute(s.subject || "(no subject)");
  return (
    <Modal title={`Preview · Step ${i+1} as ${SAMPLE_LEAD.first_name} @ ${SAMPLE_LEAD.company}`} onClose={onClose} width={620}>
      <div style={{ border:`1px solid ${t.border}`, borderRadius:t.radius, overflow:"hidden" }}>
        <div style={{ padding:"10px 14px", borderBottom:`1px solid ${t.border}`, background:t.panel2, fontSize:12, color:t.textMuted }}>
          <div><span style={{ color:t.textFaint }}>From:</span> <span style={{ fontFamily:t.mono }}>mohit@reachgrid.co</span></div>
          <div style={{ marginTop:3 }}><span style={{ color:t.textFaint }}>To:</span> <span style={{ fontFamily:t.mono }}>{SAMPLE_LEAD.email}</span> · {SAMPLE_LEAD.first_name} {SAMPLE_LEAD.last_name}, {SAMPLE_LEAD.title}</div>
        </div>
        <div style={{ padding:"11px 14px", borderBottom:`1px solid ${t.border}` }}>
          <SectionLabel style={{ marginBottom:4 }}>Subject</SectionLabel>
          <div style={{ fontSize:14, fontWeight:650, color:t.text }}>{subject}</div>
        </div>
        <div style={{ padding:14, fontSize:13.5, lineHeight:1.65, color:t.text, whiteSpace:"pre-wrap" }}>{substitute(s.body)}</div>
      </div>
      <div style={{ marginTop:12, fontSize:11.5, color:t.textFaint, display:"flex", alignItems:"center", gap:6 }}>
        <Icon name="sparkle" size={13} color={t.purple}/> Variables filled from sample lead. Production previews use real Airscale leads.
      </div>
    </Modal>);
}
function RewriteModal({ body, onApply, onClose }) {
  const t = useT();
  const paras = body.split(/\n\n+/);
  const sig = paras.length>1 ? paras[paras.length-1] : "";
  const tighter = paras.length>3 ? [paras[0], paras[1], sig].join("\n\n") : body;
  const friendlier = body.replace(/^Hi /m, "Hey ").trimEnd() + "\n\nP.S. Happy to send a 2-min Loom instead if that's easier.";
  const options = [
    { id:"tighter", name:"Tighter", desc:"Cut to the two strongest paragraphs + sign-off", text:tighter },
    { id:"friendlier", name:"Friendlier", desc:"Casual greeting + a low-pressure P.S.", text:friendlier },
  ];
  return (
    <Modal title="Rewrite with AI" onClose={onClose} width={640}>
      <div style={{ fontSize:12.5, color:t.textMuted, marginBottom:14, display:"flex", alignItems:"center", gap:7 }}>
        <Icon name="sparkle" size={14} color={t.purple}/> In production this routes through OpenRouter (cheapest viable model). Preview applies a deterministic rewrite.
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {options.map((o)=>(
          <div key={o.id} style={{ border:`1px solid ${t.border}`, borderRadius:t.radius, overflow:"hidden" }}>
            <div style={{ display:"flex", alignItems:"center", padding:"9px 12px", background:t.panel2, borderBottom:`1px solid ${t.border}` }}>
              <div style={{ flex:1 }}><span style={{ fontSize:13, fontWeight:700, color:t.text }}>{o.name}</span>
                <span style={{ fontSize:12, color:t.textFaint, marginLeft:8 }}>{o.desc}</span></div>
              <Btn kind="accentSoft" size="sm" onClick={()=>onApply(o.text)}>Apply</Btn>
            </div>
            <pre style={{ margin:0, padding:12, fontFamily:t.font, fontSize:12.5, lineHeight:1.55, color:t.textMuted, whiteSpace:"pre-wrap", maxHeight:140, overflowY:"auto" }}>{o.text}</pre>
          </div>))}
      </div>
    </Modal>);
}
function ManageInboxesModal({ inboxes, setInboxes, onClose }) {
  const t = useT();
  const nOn = inboxes.filter((b)=>b.on).length;
  const cap = inboxes.filter((b)=>b.on).reduce((s,b)=>s+b.cap,0);
  return (
    <Modal title="Manage sending inboxes" onClose={onClose} width={560}>
      <div style={{ fontSize:12.5, color:t.textMuted, marginBottom:12 }}>
        Provisioned by <b style={{ color:t.text }}>Maildoso</b> · exported to <b style={{ color:t.text }}>Smartlead</b>. {nOn} enabled · {cap}/day capacity.
      </div>
      <div style={{ display:"flex", flexDirection:"column" }}>
        {inboxes.map((b,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:11, padding:"11px 4px", borderBottom:i<inboxes.length-1?`1px solid ${t.border}`:"none" }}>
            <div style={{ width:30, height:30, borderRadius:t.radius, background:t.panel2, border:`1px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Icon name="mail" size={14} color={t.textMuted}/></div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontFamily:t.mono, fontSize:12.5, fontWeight:600, color:t.text }}>{b.e}</div>
              <div style={{ fontSize:11, color:t.textFaint }}>{b.esp} · {b.cap}/day{b.warm?" · warming":""}</div></div>
            {b.warm && <Badge tone="warn" icon="flame">Warming</Badge>}
            <Toggle on={b.on} onClick={()=>setInboxes(inboxes.map((x,j)=>j===i?{...x,on:!x.on}:x))}/>
          </div>))}
      </div>
      <div style={{ marginTop:14, display:"flex", justifyContent:"flex-end" }}>
        <Btn kind="primary" onClick={onClose}>Done</Btn>
      </div>
    </Modal>);
}

/* ================= Wizard shell ================= */
const WSTEPS = ["Leads","Mapping","Sequence","Follow-up","Schedule","Review","Launch"];
const DEFAULT_MAPPING = [
  { col:"email", field:"Email", sample:"dana@northwind.io" },
  { col:"first_name", field:"First name", sample:"Dana" },
  { col:"company", field:"Company", sample:"Northwind SaaS" },
  { col:"title", field:"Job title", sample:"VP Sales" },
  { col:"linkedin_url", field:"Custom · linkedin", sample:"linkedin.com/in/…" },
  { col:"best_day", field:"custom_day", sample:"Thursday" },
  { col:"notes", field:"Don't import", sample:"—" },
];
const DEFAULT_INBOXES = [
  { e:"mohit@reachgrid.co", esp:"Google", cap:40, on:true },
  { e:"growth@reachgrid.co", esp:"Google", cap:40, on:true },
  { e:"mohit@trygrid.io", esp:"Microsoft", cap:40, on:true },
  { e:"team@trygrid.io", esp:"Microsoft", cap:35, on:true },
  { e:"mohit@gridmail.co", esp:"Google", cap:25, on:true },
  { e:"hello@growthgrid.co", esp:"Google", cap:10, on:false, warm:true },
];
const DRAFT_KEY = "mohitos-cold-email-wizard-draft";

function loadDraft() {
  try { const raw = localStorage.getItem(DRAFT_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function Wizard({ mode, setMode }) {
  const t = useT();
  const toast = useToast();
  const draft = useMemo(loadDraft, []);
  const [step, setStep] = useState(2);
  const [launched, setLaunched] = useState(false);
  const [modal, setModal] = useState(null); // "preview" | "rewrite" | "manage"

  const [name, setName] = useState(draft?.name ?? "Q3 · Series-A SaaS founders");
  const [leadSource, setLeadSource] = useState(draft?.leadSource ?? "airscale");
  const [leadCount, setLeadCount] = useState(draft?.leadCount ?? 3000);
  const [leadFile, setLeadFile] = useState(draft?.leadFile ?? null);
  const [mapping, setMapping] = useState(draft?.mapping ?? DEFAULT_MAPPING);
  const [sequence, setSequence] = useState(draft?.sequence ?? DEFAULT_SEQUENCE);
  const [sameThread, setSameThread] = useState(draft?.sameThread ?? true);
  const [activeSeqStep, setActiveSeqStep] = useState(0);
  const [followups, setFollowups] = useState(draft?.followups ?? { stopReply:true, stopClick:false, stopMeeting:true });
  const [maxFollowups, setMaxFollowups] = useState(draft?.maxFollowups ?? 3);
  const [defaultWait, setDefaultWait] = useState(draft?.defaultWait ?? 3);
  const [schedule, setSchedule] = useState(draft?.schedule ?? { days:[true,true,true,true,true,false,false], from:"9:00 AM", to:"5:00 PM", tz:"Lead's local timezone" });
  const [guards, setGuards] = useState(draft?.guards ?? { ramp:true, esp:true, bounce:true });
  const [bounceThreshold, setBounceThreshold] = useState(draft?.bounceThreshold ?? 5);
  const [inboxes, setInboxes] = useState(draft?.inboxes ?? DEFAULT_INBOXES);

  useEffect(()=>{ if (draft) toast("Draft restored from your last session"); /* eslint-disable-next-line */ }, []);

  const st = { name, leadSource, leadCount, sequence, sameThread, followups, schedule, maxFollowups, bounceThreshold, inboxes };
  const brief = buildIdeaBrief(st);
  const go = (i)=>setStep(Math.max(0,Math.min(6,i)));
  const full = step===2;

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ name, leadSource, leadCount, leadFile, mapping, sequence, sameThread, followups, maxFollowups, defaultWait, schedule, guards, bounceThreshold, inboxes }));
      toast("Draft saved — restored automatically next visit");
    } catch { toast("Couldn't save (storage blocked)"); }
  };
  const resetDemo = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    setName("Q3 · Series-A SaaS founders"); setLeadSource("airscale"); setLeadCount(3000); setLeadFile(null);
    setMapping(DEFAULT_MAPPING); setSequence(DEFAULT_SEQUENCE); setSameThread(true); setActiveSeqStep(0);
    setFollowups({ stopReply:true, stopClick:false, stopMeeting:true }); setMaxFollowups(3); setDefaultWait(3);
    setSchedule({ days:[true,true,true,true,true,false,false], from:"9:00 AM", to:"5:00 PM", tz:"Lead's local timezone" });
    setGuards({ ramp:true, esp:true, bounce:true }); setBounceThreshold(5); setInboxes(DEFAULT_INBOXES);
    setLaunched(false); setStep(2); toast("Demo reset to defaults");
  };

  return (
    <div style={{ height:"100vh", width:"100%", display:"flex", flexDirection:"column", background:t.bg, color:t.text, fontFamily:t.font }}>
      {/* top bar */}
      <div style={{ display:"flex", alignItems:"center", gap:14, padding:"0 20px", height:52, background:t.panel, borderBottom:`1px solid ${t.border}`, flex:"0 0 auto" }}>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ width:24, height:24, borderRadius:t.radius, background:t.text, color:t.bg, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:13, fontFamily:t.mono }}>M</div>
          <span style={{ fontWeight:600, fontSize:13, color:t.textMuted }}>MohitOS</span>
          <Icon name="chevR" size={13} color={t.textFaint}/><span style={{ fontWeight:600, fontSize:13, color:t.text }}>New campaign</span></div>
        <div style={{ width:1, height:20, background:t.border }}/>
        <input value={name} onChange={(e)=>setName(e.target.value)} style={{ border:"none", outline:"none", background:"transparent", font:"inherit", fontSize:13, fontWeight:600, color:t.text, width:230 }}/>
        <Badge tone="neutral">Draft</Badge>
        <div style={{ flex:1 }}/>
        <Btn kind="ghost" size="sm" onClick={resetDemo} title="Reset all selections to defaults">Reset demo</Btn>
        <Btn kind="soft" size="sm" onClick={saveDraft}>Save draft</Btn>
        <IconBtn icon={mode==="dark"?"sun":"moon"} size={16} onClick={()=>setMode(mode==="dark"?"light":"dark")} title="Toggle light/dark"/>
      </div>
      {/* stepper */}
      <div style={{ display:"flex", alignItems:"center", gap:4, padding:"10px 20px", background:t.panel, borderBottom:`1px solid ${t.border}`, flex:"0 0 auto", overflowX:"auto" }}>
        {WSTEPS.map((label,i)=>{ const done=i<step, cur=i===step; return (
          <div key={label} style={{ display:"flex", alignItems:"center", gap:4 }}>
            <button onClick={()=>go(i)} style={{ display:"flex", alignItems:"center", gap:8, border:"none", background:"transparent", cursor:"pointer", padding:"4px 6px", borderRadius:t.radius, opacity:(!done&&!cur&&i>step)?.6:1 }}>
              <span style={{ width:22, height:22, borderRadius:999, flex:"0 0 auto", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, fontFamily:t.mono, background:cur?t.accent:done?t.good:t.panel2, color:cur||done?"#fff":t.textMuted, border:cur||done?"none":`1px solid ${t.borderStrong}` }}>{done?<Icon name="check" size={12} sw={2.4}/>:i+1}</span>
              <span style={{ fontSize:12.5, fontWeight:cur?700:500, color:cur?t.text:t.textMuted }}>{label}</span></button>
            {i<WSTEPS.length-1 && <div style={{ width:18, height:1.5, background:i<step?t.good:t.border, flex:"0 0 auto" }}/>}
          </div>); })}
      </div>
      {/* body */}
      <div style={{ flex:1, minHeight:0, overflowY:full?"hidden":"auto" }}>
        {step===0 && <StepLeads src={leadSource} setSrc={setLeadSource} leadCount={leadCount} setLeadCount={setLeadCount} leadFile={leadFile} setLeadFile={setLeadFile}/>}
        {step===1 && <StepMapping rows={mapping} setRows={setMapping} leadCount={leadCount}/>}
        {step===2 && <SequenceBuilder steps={sequence} setSteps={setSequence} sameThread={sameThread} setSameThread={setSameThread}
          active={activeSeqStep} setActive={setActiveSeqStep} defaultWait={defaultWait}
          onPreview={()=>setModal("preview")} onRewrite={()=>setModal("rewrite")}/>}
        {step===3 && <StepFollowup rules={followups} setRules={setFollowups} sameThread={sameThread} setSameThread={setSameThread}
          maxFollowups={maxFollowups} setMaxFollowups={setMaxFollowups} defaultWait={defaultWait} setDefaultWait={setDefaultWait} sequence={sequence}/>}
        {step===4 && <StepSchedule sched={schedule} setSched={setSchedule} guards={guards} setGuards={setGuards}
          bounceThreshold={bounceThreshold} setBounceThreshold={setBounceThreshold} inboxes={inboxes} setInboxes={setInboxes}
          onManage={()=>setModal("manage")}/>}
        {step===5 && <StepReview go={go} st={st}/>}
        {step===6 && <StepLaunch st={st} brief={brief} launched={launched} onLaunch={()=>setLaunched(true)} onExit={()=>{setLaunched(false);go(0);}}/>}
      </div>
      {/* footer */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"0 20px", height:60, background:t.panel, borderTop:`1px solid ${t.border}`, flex:"0 0 auto" }}>
        <Btn kind="ghost" icon="chevL" onClick={()=>go(step-1)} style={{ visibility:step===0?"hidden":"visible" }}>Back</Btn>
        <div style={{ flex:1 }}/>
        <span style={{ fontSize:12, color:t.textFaint }}>Step {step+1} of 7 · {WSTEPS[step]}</span>
        {step<6 ? <Btn kind="primary" iconR="arrowR" onClick={()=>go(step+1)}>Continue to {WSTEPS[step+1]}</Btn>
          : <Btn kind="primary" iconR="zap" onClick={()=>setLaunched(true)} disabled={launched}>{launched?"Launched":"Launch campaign"}</Btn>}
      </div>

      {/* modals */}
      {modal==="preview" && <PreviewModal steps={sequence} sameThread={sameThread} active={activeSeqStep} onClose={()=>setModal(null)}/>}
      {modal==="rewrite" && <RewriteModal body={sequence[Math.min(activeSeqStep, sequence.length-1)].body}
        onApply={(text)=>{ setSequence(sequence.map((s,i)=>i===Math.min(activeSeqStep, sequence.length-1)?{...s, body:text}:s)); setModal(null); toast("Rewrite applied"); }}
        onClose={()=>setModal(null)}/>}
      {modal==="manage" && <ManageInboxesModal inboxes={inboxes} setInboxes={setInboxes} onClose={()=>setModal(null)}/>}
    </div>);
}

/* ================= Root: theme + toasts ================= */
function Root() {
  const [mode, setMode] = useState("light");
  const [toasts, setToasts] = useState([]);
  const t = useMemo(()=>buildTokens(mode), [mode]);
  useEffect(()=>{ document.body.style.background = t.bg; }, [t.bg]);
  const showToast = (msg) => {
    const id = Date.now() + Math.random();
    setToasts((prev)=>[...prev, { id, msg }]);
    setTimeout(()=>setToasts((prev)=>prev.filter((x)=>x.id!==id)), 2600);
  };
  return (
    <ThemeCtx.Provider value={t}>
      <ToastCtx.Provider value={showToast}>
        <Wizard mode={mode} setMode={setMode}/>
        <div style={{ position:"fixed", bottom:74, left:"50%", transform:"translateX(-50%)", zIndex:200,
          display:"flex", flexDirection:"column", alignItems:"center", gap:8, pointerEvents:"none" }}>
          {toasts.map((x)=>(
            <div key={x.id} data-toast="" style={{ background:t.dark?"#f0ead9":"#1c1814", color:t.dark?"#1c1814":"#f0ead9",
              borderRadius:8, padding:"9px 16px", fontSize:12.5, fontWeight:600, fontFamily:t.font,
              boxShadow:"0 8px 24px rgba(0,0,0,.25)", maxWidth:420, textAlign:"center" }}>{x.msg}</div>))}
        </div>
      </ToastCtx.Provider>
    </ThemeCtx.Provider>);
}
ReactDOM.createRoot(document.getElementById("root")).render(<Root/>);
