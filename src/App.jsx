import { useState, useRef, useEffect, useCallback } from "react";

// ── Tokens ────────────────────────────────────────────────────────────────────
const T = {
  parchment:  "#F2EAD8",
  parchmentD: "#E8DCBF",
  brick:      "#B8382B",
  brickD:     "#8C2820",
  pine:       "#2B6B52",
  pineL:      "#3D8C6A",
  teal:       "#4A8FA8",
  tealL:      "#6AAEC4",
  gold:       "#C9933A",
  goldL:      "#E0B455",
  ink:        "#2C2016",
  inkL:       "#5C4A30",
  cream:      "#FBF6EC",
};

// ── Data ──────────────────────────────────────────────────────────────────────
const THEMES = [
  { id:1,  name:"Gift Cards Galore",  emoji:"🎁", free:true  },
  { id:2,  name:"Outdoor Adventure",  emoji:"🏕️", free:true  },
  { id:3,  name:"Wine & Dine",        emoji:"🍷", free:true  },
  { id:4,  name:"Home Sweet Home",    emoji:"🏠", free:false },
  { id:5,  name:"Cozy & Comfort",     emoji:"🧸", free:false },
  { id:6,  name:"Tech Lovers",        emoji:"💻", free:false },
  { id:7,  name:"Game Night",         emoji:"🎮", free:false },
  { id:8,  name:"Spa & Relaxation",   emoji:"🧖", free:false },
  { id:9,  name:"Sports Fanatic",     emoji:"⚽", free:false },
  { id:10, name:"Movie Night",        emoji:"🎬", free:false },
  { id:11, name:"Coffee Obsession",   emoji:"☕", free:false },
  { id:12, name:"Pet Lovers",         emoji:"🐾", free:false },
  { id:13, name:"DIY & Crafts",       emoji:"🔨", free:false },
  { id:14, name:"Book Lovers",        emoji:"📚", free:false },
  { id:15, name:"Fitness & Wellness", emoji:"💪", free:false },
];
const GIFT_AMOUNTS = [25, 50, 75, 100, 200];
const GIFT_HINTS = {
  25:"Coffee, treats, or eats!",
  50:"Something to read!",
  75:"For your inner chef!",
  100:"Home sweet home!",
  200:"A little luxury for you!",
};
const SEG_COLORS = [
  "#B8382B","#2B6B52","#4A8FA8","#8C2820",
  "#1E5040","#35728A","#C9933A","#3D5A30",
  "#6B3A2A","#2B506B","#7A4A2A",
];
const DEFAULT_NAMES = [
  "Jingle Jess","Cousin Cringle","Christmas Chad",
  "Holly & Jolly","The Gifted Gus","Merry Mandy",
  "Santa's Sidekick","Tinsel Tina","Rudolph & Rita","Frosty Frank",
];

// ── AdSense slot IDs — replace with your real values after approval ───────────
// To activate: replace XXXXXXXXXXXXXXXX with your publisher ID and slot IDs
// from Google AdSense → Ads → By ad unit
const ADSENSE_CLIENT  = "ca-pub-XXXXXXXXXXXXXXXX"; // your AdSense publisher ID
const AD_SLOT_BANNER  = "XXXXXXXXXX";               // 728×90 leaderboard (wheel tab top)
const AD_SLOT_RECT    = "XXXXXXXXXX";               // 300×250 rectangle (wheel tab bottom)

// ── Google Fonts loader ───────────────────────────────────────────────────────
function useFonts() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel  = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Lato:wght@300;400;700&display=swap";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);
}

// ── AdSense slot component ─────────────────────────────────────────────────────
// Shows a styled placeholder in development; renders real <ins> tag in production.
// To go live: set LIVE_ADS = true after your AdSense account is approved.
const LIVE_ADS = false;

function AdSlot({ slot, width = "100%", height = 90, label = "Advertisement" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!LIVE_ADS) return;
    try {
      if (ref.current && ref.current.offsetHeight === 0) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (e) { /* silently ignore adsbygoogle errors */ }
  }, []);

  if (!LIVE_ADS) {
    // Development placeholder — styled to match the Hallmark card aesthetic
    return (
      <div style={{
        width, height,
        background: T.parchmentD,
        border: `1px dashed ${T.gold}`,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        margin: "0 auto",
      }}>
        <div style={{
          fontFamily: "'Lato', sans-serif",
          fontSize: 9,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: T.inkL,
          opacity: 0.5,
        }}>{label}</div>
        <div style={{
          fontFamily: "'Lato', sans-serif",
          fontSize: 9,
          color: T.inkL,
          opacity: 0.35,
        }}>
          AdSense · {typeof width === "number" ? width : "fluid"} × {height} · slot: {slot}
        </div>
      </div>
    );
  }

  return (
    <ins
      ref={ref}
      className="adsbygoogle"
      style={{ display: "block", width, height }}
      data-ad-client={ADSENSE_CLIENT}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

// ── Ad banner wrapper — shown only to free users, dismissed with Go Pro ────────
function AdBanner({ isPro, onUpgrade, slot, height = 90 }) {
  if (isPro) return null;
  return (
    <div style={{
      background: T.cream,
      border: `1px solid ${T.parchmentD}`,
      borderRadius: 2,
      padding: "8px 10px 6px",
      width: "100%",
    }}>
      <AdSlot slot={slot} width="100%" height={height}/>
      <div style={{
        display: "flex",
        justifyContent: "center",
        marginTop: 5,
      }}>
        <button onClick={onUpgrade} style={{
          background: "none",
          border: "none",
          color: T.pine,
          fontFamily: "'Lato', sans-serif",
          fontSize: 9,
          letterSpacing: 2,
          textTransform: "uppercase",
          cursor: "pointer",
          textDecoration: "underline",
        }}>
          Remove ads — Go Pro
        </button>
      </div>
    </div>
  );
}

// ── SVG Corner ornament ───────────────────────────────────────────────────────
function Corner({ flip = false }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none"
      style={flip ? { transform:"scaleX(-1)" } : {}}>
      <line x1="4" y1="4" x2="60" y2="4" stroke={T.pine} strokeWidth="2.5"/>
      <line x1="4" y1="4" x2="4"  y2="60" stroke={T.pine} strokeWidth="2.5"/>
      <line x1="4" y1="4" x2="28" y2="28" stroke={T.pine} strokeWidth="1.5"/>
      <ellipse cx="18" cy="11" rx="6"  ry="3.5" fill={T.pine}  transform="rotate(-45 18 11)"/>
      <ellipse cx="11" cy="18" rx="6"  ry="3.5" fill={T.pine}  transform="rotate(-45 11 18)"/>
      <ellipse cx="24" cy="17" rx="5"  ry="2.5" fill={T.pineL} transform="rotate(-45 24 17)"/>
      <ellipse cx="17" cy="24" rx="5"  ry="2.5" fill={T.pineL} transform="rotate(-45 17 24)"/>
      <circle cx="8"  cy="8"  r="4"   fill={T.gold}/>
      <circle cx="20" cy="8"  r="2.5" fill={T.brick}/>
      <circle cx="8"  cy="20" r="2.5" fill={T.brick}/>
    </svg>
  );
}

// ── Stipple snow ──────────────────────────────────────────────────────────────
function StippleSnow() {
  const dots = Array.from({ length: 60 }, (_, i) => ({
    cx: ((i * 137.508) % 100),
    cy: ((i * 97.3)    % 100),
    r:  [1, 1.5, 2, 1, 1.5][i % 5],
    op: [0.18, 0.28, 0.22, 0.15, 0.25][i % 5],
  }));
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"
      style={{ position:"fixed", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:0, opacity:0.55 }}>
      {dots.map((d, i) => (
        <circle key={i} cx={`${d.cx}%`} cy={`${d.cy}%`} r={d.r} fill="#fff" opacity={d.op}/>
      ))}
    </svg>
  );
}

// ── Ribbon divider ────────────────────────────────────────────────────────────
function RibbonDivider({ color = T.brick }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, margin:"10px 0" }}>
      <div style={{ flex:1, height:2, background:`linear-gradient(90deg,transparent,${color})` }}/>
      <svg width="20" height="20" viewBox="0 0 20 20">
        <polygon points="10,1 12.9,7 19.5,7.6 14.8,11.8 16.4,18.2 10,14.5 3.6,18.2 5.2,11.8 0.5,7.6 7.1,7"
          fill={color} opacity="0.85"/>
      </svg>
      <div style={{ flex:1, height:2, background:`linear-gradient(90deg,${color},transparent)` }}/>
    </div>
  );
}

// ── Panel ─────────────────────────────────────────────────────────────────────
function Panel({ children, style = {} }) {
  return (
    <div style={{
      background: T.cream,
      border: `2px solid ${T.parchmentD}`,
      borderRadius: 4,
      padding: "14px 16px",
      boxShadow: "0 2px 8px rgba(44,32,22,0.12), inset 0 1px 0 rgba(255,255,255,0.8)",
      ...style,
    }}>{children}</div>
  );
}

// ── Label ─────────────────────────────────────────────────────────────────────
function Label({ children, color = T.pine }) {
  return (
    <div style={{
      fontFamily: "'Lato', sans-serif",
      fontWeight: 700, fontSize: 10,
      letterSpacing: 3, textTransform: "uppercase",
      color, marginBottom: 10,
    }}>{children}</div>
  );
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti({ active }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const parts     = useRef([]);
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const cols = [T.brick, T.gold, T.pine, T.teal, T.parchment, T.brickD, T.goldL];
    parts.current = Array.from({ length: 130 }, () => ({
      x: Math.random()*canvas.width, y: -20,
      vx: (Math.random()-0.5)*5, vy: Math.random()*3+2,
      color: cols[Math.floor(Math.random()*cols.length)],
      size: Math.random()*8+4,
      rot: Math.random()*360, rs: (Math.random()-0.5)*9,
      shape: Math.random()>0.5 ? "rect" : "circle",
    }));
    const run = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.current.forEach(p => {
        p.x+=p.vx; p.y+=p.vy; p.rot+=p.rs; p.vy+=0.06;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
        ctx.fillStyle=p.color;
        p.shape==="rect"
          ? ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.55)
          : (ctx.beginPath(), ctx.arc(0,0,p.size/2,0,Math.PI*2), ctx.fill());
        ctx.restore();
      });
      parts.current = parts.current.filter(p => p.y < canvas.height+20);
      if (parts.current.length > 0) animRef.current = requestAnimationFrame(run);
    };
    animRef.current = requestAnimationFrame(run);
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);
  if (!active) return null;
  return <canvas ref={canvasRef} style={{ position:"fixed", top:0, left:0, pointerEvents:"none", zIndex:9999 }}/>;
}

// ── Wheel ─────────────────────────────────────────────────────────────────────
function SpinWheel({ players, onResult }) {
  const canvasRef = useRef(null);
  const [spinning, setSpinning] = useState(false);
  const angle   = useRef(0);
  const animRef = useRef(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas || players.length === 0) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width/2, cy = canvas.height/2, r = Math.min(cx,cy)-16;
    const seg = (2*Math.PI)/players.length;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Outer ring
    ctx.beginPath(); ctx.arc(cx,cy,r+14,0,2*Math.PI);
    ctx.fillStyle=T.parchmentD; ctx.fill();
    ctx.strokeStyle=T.gold; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,r+10,0,2*Math.PI);
    ctx.strokeStyle=T.ink; ctx.lineWidth=1; ctx.stroke();
    // Segments
    players.forEach((name, i) => {
      const s=angle.current+i*seg, e=s+seg;
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,s,e); ctx.closePath();
      ctx.fillStyle=SEG_COLORS[i%SEG_COLORS.length]; ctx.fill();
      ctx.strokeStyle="rgba(242,234,216,0.3)"; ctx.lineWidth=1.5; ctx.stroke();
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(s+seg/2); ctx.textAlign="right";
      const fs = Math.max(8, Math.min(13, 190/players.length));
      ctx.font=`bold ${fs}px 'Lato',sans-serif`;
      ctx.fillStyle="#F2EAD8"; ctx.shadowColor="rgba(0,0,0,0.5)"; ctx.shadowBlur=3;
      const lbl = name.length>14 ? name.slice(0,13)+"…" : name;
      ctx.fillText(lbl, r-14, fs/3); ctx.restore();
    });
    // Gold rim
    ctx.beginPath(); ctx.arc(cx,cy,r,0,2*Math.PI);
    ctx.strokeStyle=T.gold; ctx.lineWidth=4; ctx.shadowBlur=0; ctx.stroke();
    // Center medallion
    ctx.beginPath(); ctx.arc(cx,cy,44,0,2*Math.PI);
    ctx.fillStyle=T.parchment; ctx.fill();
    ctx.strokeStyle=T.gold; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx,cy,38,0,2*Math.PI);
    ctx.strokeStyle=T.ink; ctx.lineWidth=1; ctx.stroke();
    ctx.font="italic bold 9px 'Playfair Display',serif";
    ctx.fillStyle=T.ink; ctx.textAlign="center"; ctx.shadowBlur=0;
    ctx.fillText("Spin-A", cx, cy-5); ctx.fillText("Claus", cx, cy+9);
  }, [players]);

  useEffect(() => { draw(); }, [draw]);

  const spin = () => {
    if (spinning || players.length < 2) return;
    setSpinning(true);
    const total = (Math.floor(Math.random()*5)+6)*2*Math.PI + Math.random()*2*Math.PI;
    const dur   = 4000 + Math.random()*2000;
    const t0 = performance.now(), a0 = angle.current;
    const ease = t => 1 - Math.pow(1-t, 4);
    const go = now => {
      const p = Math.min((now-t0)/dur, 1);
      angle.current = a0 + ease(p)*total; draw();
      if (p < 1) { animRef.current = requestAnimationFrame(go); }
      else {
        setSpinning(false);
        const seg = (2*Math.PI)/players.length;
        const norm = (((-angle.current%(2*Math.PI))+2*Math.PI)%(2*Math.PI));
        onResult(players[Math.floor(norm/seg)%players.length]);
      }
    };
    animRef.current = requestAnimationFrame(go);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
      <div style={{ marginBottom:-20, zIndex:10 }}>
        <svg width="28" height="24" viewBox="0 0 28 24">
          <polygon points="14,22 0,2 28,2" fill={T.gold} stroke={T.ink} strokeWidth="1"/>
          <polygon points="14,18 4,4 24,4" fill={T.goldL}/>
        </svg>
      </div>
      <div onClick={spin} style={{ cursor:spinning?"default":"pointer", position:"relative" }}>
        <canvas ref={canvasRef} width={340} height={340} style={{
          display:"block", borderRadius:"50%",
          boxShadow:`0 0 0 4px ${T.parchmentD}, 0 0 0 8px ${T.gold}, 0 0 0 12px ${T.ink}, 0 8px 32px rgba(44,32,22,0.35)`,
        }}/>
        {players.length===0&&(
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
            borderRadius:"50%", background:"rgba(242,234,216,0.85)",
            color:T.ink, fontFamily:"'Playfair Display',serif", fontSize:14, textAlign:"center", padding:24 }}>
            Add players to spin!
          </div>
        )}
      </div>
      <button onClick={spin} disabled={spinning||players.length<2} style={{
        background: spinning ? T.parchmentD : `linear-gradient(135deg,${T.brick},${T.brickD})`,
        color: spinning ? T.inkL : T.parchment,
        border: `2px solid ${T.gold}`, borderRadius:2,
        padding:"11px 40px", fontSize:14,
        fontFamily:"'Playfair Display',serif", fontWeight:700, letterSpacing:3,
        cursor: spinning||players.length<2 ? "not-allowed" : "pointer",
        boxShadow: spinning ? "none" : `0 3px 0 ${T.brickD}, 0 5px 16px rgba(184,56,43,0.3)`,
        transition:"all 0.2s", opacity:players.length<2?0.5:1, textTransform:"uppercase",
      }}>
        {spinning ? "Spinning…" : "Spin the Wheel"}
      </button>
      {players.length<2&&(
        <p style={{ color:T.inkL, fontSize:11, margin:0, fontFamily:"'Lato',sans-serif", letterSpacing:1 }}>
          Add at least 2 players
        </p>
      )}
    </div>
  );
}

// ── Tab Button ────────────────────────────────────────────────────────────────
function TabBtn({ id, label, emoji, current, onClick }) {
  const active = current === id;
  return (
    <button onClick={() => onClick(id)} style={{
      flex:1, padding:"7px 2px",
      background: active ? T.brick : T.parchmentD,
      border: `2px solid ${active ? T.brickD : T.parchmentD}`,
      color: active ? T.parchment : T.inkL,
      borderRadius:2, fontFamily:"'Lato',sans-serif",
      fontWeight:700, fontSize:9, letterSpacing:1.5,
      cursor:"pointer", transition:"all 0.15s", textTransform:"uppercase",
      boxShadow: active ? `0 2px 0 ${T.brickD}` : "0 1px 0 rgba(44,32,22,0.15)",
    }}>
      <div style={{ fontSize:14, marginBottom:1 }}>{emoji}</div>
      <div>{label}</div>
    </button>
  );
}

// ── How-To step ───────────────────────────────────────────────────────────────
function Step({ n, title, children }) {
  return (
    <div style={{ display:"flex", gap:12, marginBottom:14 }}>
      <div style={{
        flexShrink:0, width:28, height:28, borderRadius:"50%",
        background:T.brick, color:T.parchment,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:13,
      }}>{n}</div>
      <div>
        <div style={{ fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:12,
          color:T.pine, letterSpacing:1, textTransform:"uppercase", marginBottom:3 }}>{title}</div>
        <div style={{ fontFamily:"'Lato',sans-serif", fontSize:13, color:T.inkL, lineHeight:1.55 }}>{children}</div>
      </div>
    </div>
  );
}

// ── ToS section ───────────────────────────────────────────────────────────────
function TosSection({ title, children }) {
  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:10,
        letterSpacing:3, textTransform:"uppercase", color:T.pine, marginBottom:5 }}>{title}</div>
      <div style={{ fontFamily:"'Lato',sans-serif", fontSize:12, color:T.inkL,
        lineHeight:1.65 }}>{children}</div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function SpinAClaus() {
  useFonts();
  const [tab,          setTab]          = useState("wheel");
  const [players,      setPlayers]      = useState(DEFAULT_NAMES.slice(0,6));
  const [newName,      setNewName]      = useState("");
  const [result,       setResult]       = useState(null);
  const [roundHistory, setRoundHistory] = useState([]);
  const [removed,      setRemoved]      = useState([]);
  const [round,        setRound]        = useState(1);
  const [confetti,     setConfetti]     = useState(false);
  const [limit,        setLimit]        = useState(400);
  const [giftAmt,      setGiftAmt]      = useState(50);
  const [theme,        setTheme]        = useState(THEMES[0]);
  const [tracker,      setTracker]      = useState({});
  const [isPro,        setIsPro]        = useState(false);
  const [showPro,      setShowPro]      = useState(false);

  const handleResult = w => {
    setResult(w); setConfetti(true);
    setTimeout(() => setConfetti(false), 3500);
    setRoundHistory(h => [...h, { round, winner:w, gift:giftAmt, theme:theme.name }]);
    setTracker(t => ({ ...t, [w]:(t[w]||0)+giftAmt }));
  };
  const removePlayer = n => {
    setRemoved(r => [...r, n]);
    setPlayers(p => p.filter(x => x !== n));
    if (result === n) setResult(null);
  };
  const addPlayer = () => {
    const t = newName.trim();
    if (!t || players.includes(t)) return;
    setPlayers(p => [...p, t]); setNewName("");
  };
  const nextRound = () => {
    setRound(r => r+1); setPlayers(p => [...p, ...removed]);
    setRemoved([]); setResult(null);
  };
  const resetGame = () => {
    setPlayers(DEFAULT_NAMES.slice(0,6)); setRound(1); setResult(null);
    setRoundHistory([]); setTracker({}); setRemoved([]);
  };
  const allPlayers = [...players, ...removed];

  const inputStyle = {
    flex:1, background:T.cream, border:`1.5px solid ${T.parchmentD}`,
    color:T.ink, borderRadius:2, padding:"9px 12px",
    fontFamily:"'Lato',sans-serif", fontSize:14, outline:"none",
  };

  const TABS_ROW1 = [
    { id:"wheel",   label:"Wheel",    emoji:"🎡" },
    { id:"players", label:"Players",  emoji:"👥" },
    { id:"themes",  label:"Themes",   emoji:"🎨" },
    { id:"tracker", label:"Tracker",  emoji:"💰" },
  ];
  const TABS_ROW2 = [
    { id:"howto",   label:"How to Play", emoji:"📖" },
    { id:"tos",     label:"Terms",       emoji:"📜" },
  ];

  return (
    <div style={{
      minHeight:"100vh",
      background:`linear-gradient(170deg, #4A8FA8 0%, #2B6B52 40%, #B8382B 100%)`,
      fontFamily:"'Playfair Display',serif",
      position:"relative",
      padding:"0 0 60px",
    }}>
      <StippleSnow/>
      <Confetti active={confetti}/>

      <div style={{ position:"relative", zIndex:10, maxWidth:600, margin:"0 auto", padding:"12px 14px" }}>

        {/* ── GREETING CARD ── */}
        <div style={{
          background:T.parchment, borderRadius:4,
          border:`3px solid ${T.gold}`,
          boxShadow:`0 0 0 6px ${T.ink}, 0 12px 48px rgba(44,32,22,0.5)`,
          overflow:"hidden", position:"relative",
        }}>

          {/* Top candy stripe */}
          <div style={{
            background:`repeating-linear-gradient(90deg,${T.brick} 0,${T.brick} 24px,${T.brickD} 24px,${T.brickD} 48px)`,
            height:12,
          }}/>

          <div style={{ padding:"20px 20px 24px", position:"relative" }}>

            {/* Corner ornaments */}
            <div style={{ position:"absolute", top:12, left:12 }}><Corner/></div>
            <div style={{ position:"absolute", top:12, right:12 }}><Corner flip/></div>

            {/* ── HEADER ── */}
            <div style={{ textAlign:"center", paddingTop:8, paddingBottom:4 }}>
              <div style={{
                fontFamily:"'Lato',sans-serif", fontWeight:300, fontSize:10,
                letterSpacing:6, color:T.pine, textTransform:"uppercase", marginBottom:8,
              }}>Hallmark Presents</div>

              <div style={{ position:"relative", display:"inline-block" }}>
                <h1 style={{
                  margin:"0 0 2px",
                  fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontWeight:900,
                  fontSize:"clamp(32px,7vw,58px)", color:T.brick, letterSpacing:2,
                  lineHeight:1, textShadow:`2px 2px 0 ${T.parchmentD}`,
                }}>Spin-A-Claus</h1>
                <div style={{ height:3, background:`linear-gradient(90deg,transparent,${T.gold},transparent)`, borderRadius:2 }}/>
              </div>

              <div style={{
                fontFamily:"'Lato',sans-serif", fontWeight:300, fontSize:12,
                color:T.inkL, letterSpacing:3, marginTop:8, fontStyle:"italic",
              }}>The Gift Game That Keeps Christmas Spinning</div>

              <div style={{
                display:"flex", alignItems:"center", justifyContent:"center",
                gap:10, marginTop:8,
                fontFamily:"'Lato',sans-serif", fontSize:11, color:T.inkL, letterSpacing:1,
              }}>
                <span>Round {round}</span>
                <span style={{ color:T.gold }}>✦</span>
                <span>{players.length} players</span>
                {!isPro&&(
                  <button onClick={()=>setShowPro(true)} style={{
                    background:`linear-gradient(135deg,${T.gold},${T.goldL})`,
                    color:T.ink, border:`1px solid ${T.brickD}`, borderRadius:2,
                    padding:"2px 10px", fontSize:10, cursor:"pointer", fontWeight:700,
                    fontFamily:"'Lato',sans-serif", letterSpacing:1,
                  }}>★ Go Pro</button>
                )}
              </div>
            </div>

            <RibbonDivider/>

            {/* ── TABS ROW 1 ── */}
            <div style={{ display:"flex", gap:4, marginBottom:4 }}>
              {TABS_ROW1.map(t => (
                <TabBtn key={t.id} {...t} current={tab} onClick={setTab}/>
              ))}
            </div>
            {/* ── TABS ROW 2 ── */}
            <div style={{ display:"flex", gap:4, marginBottom:14 }}>
              {TABS_ROW2.map(t => (
                <TabBtn key={t.id} {...t} current={tab} onClick={setTab}/>
              ))}
              {/* Spacer to left-align row 2 */}
              <div style={{ flex:2 }}/>
            </div>

            {/* ══════════════════════════════════════════
                WHEEL TAB
            ══════════════════════════════════════════ */}
            {tab==="wheel"&&(
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>

                {/* Ad — top of wheel tab (free only) */}
                <AdBanner isPro={isPro} onUpgrade={()=>setShowPro(true)}
                  slot={AD_SLOT_BANNER} height={60}/>

                {/* Theme chip */}
                <div style={{
                  background:T.pine, color:T.parchment, borderRadius:2,
                  padding:"5px 18px",
                  fontFamily:"'Lato',sans-serif", fontSize:12, fontWeight:700,
                  letterSpacing:2, textTransform:"uppercase",
                }}>{theme.emoji} {theme.name}</div>

                <SpinWheel players={players} onResult={handleResult}/>

                {/* Gift selector */}
                <Panel style={{ width:"100%" }}>
                  <Label color={T.pine}>Gift Amount</Label>
                  <div style={{ display:"flex", gap:6, justifyContent:"center", flexWrap:"wrap" }}>
                    {GIFT_AMOUNTS.map(a => (
                      <button key={a} onClick={()=>setGiftAmt(a)} style={{
                        background: giftAmt===a ? T.brick : T.parchmentD,
                        border: `2px solid ${giftAmt===a ? T.brickD : T.parchmentD}`,
                        color: giftAmt===a ? T.parchment : T.inkL,
                        borderRadius:2, padding:"8px 14px", cursor:"pointer",
                        fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:14,
                        transition:"all 0.13s",
                        boxShadow: giftAmt===a ? `0 2px 0 ${T.brickD}` : "0 1px 0 rgba(44,32,22,0.1)",
                      }}>${a}</button>
                    ))}
                  </div>
                  {giftAmt&&(
                    <p style={{ textAlign:"center", color:T.inkL, fontSize:12, margin:"8px 0 0",
                      fontStyle:"italic", fontFamily:"'Playfair Display',serif" }}>
                      "{GIFT_HINTS[giftAmt]}"
                    </p>
                  )}
                </Panel>

                {/* Result banner */}
                {result&&(
                  <Panel style={{
                    width:"100%", textAlign:"center",
                    background:`linear-gradient(135deg,${T.pine},${T.pineL})`,
                    border:`2px solid ${T.gold}`, position:"relative", overflow:"hidden",
                  }}>
                    <div style={{ position:"absolute", top:-10, right:-10, fontSize:80, opacity:0.08, color:T.parchment }}>✦</div>
                    <div style={{ fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:10,
                      letterSpacing:4, color:T.goldL, textTransform:"uppercase", marginBottom:6 }}>Winner!</div>
                    <div style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontWeight:700,
                      fontSize:"clamp(20px,5vw,28px)", color:T.parchment, margin:"2px 0 6px" }}>{result}</div>
                    <div style={{ color:"rgba(242,234,216,0.7)", fontSize:13, marginBottom:14,
                      fontFamily:"'Lato',sans-serif", fontStyle:"italic" }}>
                      Picks a <strong style={{ color:T.goldL }}>${giftAmt}</strong> gift card
                    </div>
                    <div style={{ display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
                      <button onClick={()=>removePlayer(result)} style={{
                        background:T.brickD, border:`1px solid ${T.gold}`,
                        color:T.parchment, borderRadius:2, padding:"8px 14px",
                        cursor:"pointer", fontFamily:"'Lato',sans-serif", fontSize:12, letterSpacing:1,
                      }}>Sit Out Next Round</button>
                      <button onClick={()=>setResult(null)} style={{
                        background:"rgba(242,234,216,0.15)", border:`1px solid rgba(242,234,216,0.3)`,
                        color:T.parchment, borderRadius:2, padding:"8px 14px",
                        cursor:"pointer", fontFamily:"'Lato',sans-serif", fontSize:12, letterSpacing:1,
                      }}>Keep & Spin Again</button>
                    </div>
                  </Panel>
                )}

                {/* Round controls */}
                <div style={{ display:"flex", gap:8, width:"100%", flexWrap:"wrap" }}>
                  {removed.length>0&&(
                    <button onClick={nextRound} style={{
                      flex:1, background:T.pine, border:`2px solid ${T.pineL}`,
                      color:T.parchment, borderRadius:2, padding:"10px 14px", cursor:"pointer",
                      fontFamily:"'Lato',sans-serif", fontWeight:700, fontSize:12, letterSpacing:1,
                      textTransform:"uppercase", boxShadow:`0 2px 0 ${T.pineL}`,
                    }}>Start Round {round+1} — {removed.length} returning</button>
                  )}
                  <button onClick={resetGame} style={{
                    flex:1, background:"transparent", border:`1.5px solid ${T.parchmentD}`,
                    color:T.inkL, borderRadius:2, padding:"10px 14px", cursor:"pointer",
                    fontFamily:"'Lato',sans-serif", fontSize:12, letterSpacing:1,
                  }}>Reset Game</button>
                </div>

                {/* Ad — bottom of wheel tab (free only) */}
                <AdBanner isPro={isPro} onUpgrade={()=>setShowPro(true)}
                  slot={AD_SLOT_RECT} height={120}/>

              </div>
            )}

            {/* ══════════════════════════════════════════
                PLAYERS TAB
            ══════════════════════════════════════════ */}
            {tab==="players"&&(
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Panel>
                  <Label>Add Player</Label>
                  <div style={{ display:"flex", gap:8 }}>
                    <input value={newName} onChange={e=>setNewName(e.target.value)}
                      onKeyDown={e=>e.key==="Enter"&&addPlayer()}
                      placeholder="Name or nickname…" style={inputStyle}/>
                    <button onClick={addPlayer} style={{
                      background:T.brick, border:`2px solid ${T.gold}`,
                      color:T.parchment, borderRadius:2, padding:"9px 18px",
                      cursor:"pointer", fontFamily:"'Lato',sans-serif",
                      fontWeight:700, letterSpacing:1, fontSize:13,
                    }}>Add</button>
                  </div>
                </Panel>
                <Panel>
                  <Label>Active Players ({players.length})</Label>
                  {players.length===0&&<p style={{ color:T.inkL, fontSize:13, textAlign:"center", fontStyle:"italic" }}>No active players</p>}
                  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                    {players.map((name,i) => (
                      <div key={name} style={{
                        display:"flex", alignItems:"center", gap:10,
                        background:T.parchmentD, borderRadius:2, padding:"8px 12px",
                        borderLeft:`4px solid ${SEG_COLORS[i%SEG_COLORS.length]}`,
                      }}>
                        <span style={{ flex:1, fontSize:13, fontFamily:"'Lato',sans-serif", color:T.ink }}>{name}</span>
                        {tracker[name]>0&&<span style={{ fontSize:12, color:T.pine, fontWeight:700 }}>${tracker[name]}</span>}
                        <button onClick={()=>removePlayer(name)} style={{
                          background:"none", border:"none", color:T.brick, cursor:"pointer", fontSize:14, padding:0,
                        }}>✕</button>
                      </div>
                    ))}
                  </div>
                </Panel>
                {removed.length>0&&(
                  <Panel style={{ opacity:0.8 }}>
                    <Label color={T.inkL}>Sitting Out ({removed.length})</Label>
                    {removed.map(name => (
                      <div key={name} style={{
                        display:"flex", alignItems:"center", gap:10,
                        background:T.parchmentD, borderRadius:2, padding:"8px 12px", marginBottom:5, opacity:0.65,
                      }}>
                        <span style={{ flex:1, fontSize:13, fontFamily:"'Lato',sans-serif", color:T.inkL }}>{name}</span>
                        <button onClick={()=>{setRemoved(r=>r.filter(n=>n!==name));setPlayers(p=>[...p,name]);}} style={{
                          background:"none", border:`1px solid ${T.pine}`, color:T.pine,
                          cursor:"pointer", fontSize:11, padding:"2px 8px", borderRadius:2,
                          fontFamily:"'Lato',sans-serif",
                        }}>Re-add</button>
                      </div>
                    ))}
                  </Panel>
                )}
                <Panel>
                  <Label>Spending Limit</Label>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ color:T.inkL, fontSize:15, fontFamily:"'Playfair Display',serif" }}>$</span>
                    <input type="number" value={limit} onChange={e=>setLimit(Number(e.target.value))}
                      style={{...inputStyle, flex:1}}/>
                    <span style={{ color:T.inkL, fontSize:12, fontFamily:"'Lato',sans-serif", whiteSpace:"nowrap" }}>per person</span>
                  </div>
                </Panel>
              </div>
            )}

            {/* ══════════════════════════════════════════
                THEMES TAB
            ══════════════════════════════════════════ */}
            {tab==="themes"&&(
              <div>
                <div style={{ textAlign:"center", marginBottom:12,
                  fontFamily:"'Lato',sans-serif", fontSize:11, color:T.inkL, letterSpacing:2 }}>
                  {isPro ? "All themes unlocked ★" : `${THEMES.filter(t=>t.free).length} free · ${THEMES.filter(t=>!t.free).length} Pro themes`}
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  {THEMES.map(th => {
                    const locked = !th.free && !isPro;
                    const active = theme.id === th.id;
                    return (
                      <button key={th.id} onClick={()=>{if(locked){setShowPro(true);return;}setTheme(th);}} style={{
                        background: active ? T.pine : T.cream,
                        border: `2px solid ${active ? T.gold : T.parchmentD}`,
                        borderRadius:2, padding:"12px 10px", cursor:"pointer", textAlign:"left",
                        transition:"all 0.13s", opacity:locked?0.6:1,
                        boxShadow: active ? `0 2px 0 ${T.pineL}` : "0 1px 0 rgba(44,32,22,0.1)",
                      }}>
                        <div style={{ fontSize:22, marginBottom:3 }}>{th.emoji}</div>
                        <div style={{ fontSize:12, fontFamily:"'Lato',sans-serif", fontWeight:700,
                          color:active?T.parchment:T.ink, lineHeight:1.3, letterSpacing:0.5 }}>{th.name}</div>
                        {locked&&<div style={{ fontSize:10, color:T.gold, marginTop:3, letterSpacing:1 }}>★ PRO</div>}
                        {active&&<div style={{ fontSize:10, color:T.goldL, marginTop:3, letterSpacing:1 }}>✓ Active</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════
                TRACKER TAB
            ══════════════════════════════════════════ */}
            {tab==="tracker"&&(
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Panel>
                  <Label>Spending Tracker — Limit ${limit}/person</Label>
                  {allPlayers.length===0
                    ? <p style={{ color:T.inkL, textAlign:"center", fontSize:13, fontStyle:"italic" }}>No players yet</p>
                    : <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                        {allPlayers.map(name => {
                          const spent = tracker[name]||0;
                          const pct   = Math.min((spent/limit)*100, 100);
                          const over  = spent > limit;
                          return (
                            <div key={name}>
                              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                                <span style={{ fontSize:13, fontFamily:"'Lato',sans-serif", color:T.ink }}>{name}</span>
                                <span style={{ fontSize:13, color:over?T.brick:T.pine, fontWeight:700, fontFamily:"'Lato',sans-serif" }}>
                                  ${spent}{over&&" ⚠"}
                                </span>
                              </div>
                              <div style={{ background:T.parchmentD, borderRadius:2, height:8, overflow:"hidden" }}>
                                <div style={{
                                  width:`${pct}%`, height:"100%", borderRadius:2,
                                  background:over?T.brick:pct>75?T.gold:T.pine,
                                  transition:"width 0.4s ease",
                                }}/>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                  }
                </Panel>
                {roundHistory.length>0&&(
                  <Panel>
                    <Label>Round History</Label>
                    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                      {[...roundHistory].reverse().map((e,i) => (
                        <div key={i} style={{
                          display:"flex", justifyContent:"space-between", alignItems:"center",
                          background:T.parchmentD, borderRadius:2, padding:"8px 12px",
                        }}>
                          <div>
                            <div style={{ fontSize:13, fontFamily:"'Playfair Display',serif", fontStyle:"italic", color:T.ink }}>{e.winner}</div>
                            <div style={{ fontSize:11, fontFamily:"'Lato',sans-serif", color:T.inkL, letterSpacing:1 }}>Round {e.round} · {e.theme}</div>
                          </div>
                          <div style={{ color:T.pine, fontWeight:700, fontSize:15, fontFamily:"'Lato',sans-serif" }}>${e.gift}</div>
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}
              </div>
            )}

            {/* ══════════════════════════════════════════
                HOW TO PLAY TAB
            ══════════════════════════════════════════ */}
            {tab==="howto"&&(
              <div>
                <Panel style={{ marginBottom:12 }}>
                  <Label>Before You Begin</Label>
                  <div style={{ fontFamily:"'Lato',sans-serif", fontSize:13, color:T.inkL,
                    lineHeight:1.6, fontStyle:"italic", marginBottom:10 }}>
                    Spin-A-Claus is a gift-exchange party game for 2–20 players.
                    Set a spending limit, choose a theme, and let the wheel decide who picks first.
                  </div>
                  <div style={{
                    background:T.parchmentD, borderRadius:2, padding:"8px 12px",
                    display:"flex", alignItems:"center", gap:8,
                    fontFamily:"'Lato',sans-serif", fontSize:12, color:T.pine, fontWeight:700,
                  }}>
                    <span style={{ fontSize:18 }}>💡</span>
                    Suggested limit: $25–$100 per person or couple
                  </div>
                </Panel>

                <Panel>
                  <Label>How to Play</Label>
                  <Step n="1" title="Add Players">
                    Go to the Players tab and type in everyone's name or nickname.
                    You can add couples or families as a single entry.
                  </Step>
                  <Step n="2" title="Set Your Limit">
                    Enter a spending limit per person in the Players tab.
                    No one can exceed this amount by the end of the night.
                  </Step>
                  <Step n="3" title="Pick a Theme">
                    Head to Themes and choose a gift card category — like Wine &amp; Dine
                    or Outdoor Adventure. This focuses everyone's gift shopping.
                  </Step>
                  <Step n="4" title="Choose a Gift Amount">
                    On the Wheel tab, select a dollar amount ($25, $50, $75, $100, or $200)
                    before each spin. This is what the winner gets to pick.
                  </Step>
                  <Step n="5" title="Spin the Wheel">
                    Tap <em>Spin the Wheel</em>. Whoever it lands on picks a gift card
                    in that amount and theme. Keep it — or trade it later.
                  </Step>
                  <Step n="6" title="Name Drops Off">
                    After winning, a player can sit out until the next round so
                    everyone gets a turn. Hit <em>Sit Out Next Round</em>.
                  </Step>
                  <Step n="7" title="New Round">
                    Once everyone has had a turn, tap <em>Start Round 2</em>. All names
                    return to the wheel. Repeat until the budget runs out!
                  </Step>
                </Panel>

                <Panel style={{ marginTop:12 }}>
                  <Label>Gift Rules</Label>
                  <div style={{ fontFamily:"'Lato',sans-serif", fontSize:13, color:T.inkL, lineHeight:1.7 }}>
                    <div style={{ marginBottom:6 }}>🎁 &nbsp;Pick gift cards labeled by the chosen amount.</div>
                    <div style={{ marginBottom:6 }}>🔄 &nbsp;You may trade gifts with anyone at any time.</div>
                    <div style={{ marginBottom:6 }}>⚖️ &nbsp;No one may exceed the spending limit by end of night.</div>
                    <div>✨ &nbsp;Rotate themes each year to keep things fresh!</div>
                  </div>
                </Panel>
              </div>
            )}

            {/* ══════════════════════════════════════════
                TERMS OF SERVICE TAB
            ══════════════════════════════════════════ */}
            {tab==="tos"&&(
              <Panel>
                <div style={{ textAlign:"center", marginBottom:16 }}>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic",
                    fontSize:20, color:T.brick, marginBottom:2 }}>Terms of Service</div>
                  <div style={{ fontFamily:"'Lato',sans-serif", fontSize:10, color:T.inkL,
                    letterSpacing:2 }}>Effective Date: January 1, 2026</div>
                </div>

                <TosSection title="1. Acceptance of Terms">
                  By accessing or using Spin-A-Claus ("the App"), you agree to be bound
                  by these Terms of Service. If you do not agree, please discontinue use
                  of the App immediately.
                </TosSection>

                <TosSection title="2. Use of the App">
                  Spin-A-Claus is intended for personal, non-commercial entertainment use.
                  You may not reproduce, redistribute, or create derivative works based
                  on the App without prior written consent. Users must be 13 years of age
                  or older to use this App.
                </TosSection>

                <TosSection title="3. In-App Purchases">
                  The App offers optional paid upgrades, including a one-time Pro purchase
                  ($7.99) and theme packs ($2.99 each). All purchases are final and
                  non-refundable except where required by applicable law. Pricing is
                  subject to change with notice.
                </TosSection>

                <TosSection title="4. Advertising">
                  Free-tier users will see advertisements served by Google AdSense and
                  its partners. Ads are selected automatically based on content and
                  general location. We do not share personally identifiable information
                  with advertisers. Pro users see no advertisements. You may opt out of
                  personalized ads via your Google account settings.
                </TosSection>

                <TosSection title="5. Privacy">
                  Spin-A-Claus does not collect, store, or transmit personally identifiable
                  information. Player names entered in the App are stored locally in your
                  browser session only and are not transmitted to our servers. Ad partners
                  may use cookies; refer to Google's Privacy Policy for details.
                </TosSection>

                <TosSection title="6. Disclaimers">
                  The App is provided "as is" without warranties of any kind. We are not
                  responsible for gift card purchases, trades, or disputes arising from
                  gameplay. Spending limit tracking is a convenience feature only; we are
                  not liable for overspending or disputes between players.
                </TosSection>

                <TosSection title="7. Intellectual Property">
                  All content, design, and code within Spin-A-Claus is the property of
                  its respective owners. The 1960s Hallmark aesthetic is used for artistic
                  purposes only; Spin-A-Claus is not affiliated with or endorsed by
                  Hallmark Cards, Inc.
                </TosSection>

                <TosSection title="8. Changes to Terms">
                  We reserve the right to update these Terms at any time. Continued use
                  of the App after changes constitutes acceptance of the revised Terms.
                </TosSection>

                <TosSection title="9. Contact">
                  For questions regarding these Terms, please contact us at:
                  legal@spinaclaus.com
                </TosSection>

                <div style={{
                  marginTop:16, paddingTop:12, borderTop:`1px solid ${T.parchmentD}`,
                  fontFamily:"'Playfair Display',serif", fontStyle:"italic",
                  fontSize:11, color:T.inkL, textAlign:"center",
                }}>
                  Spin-A-Claus™ · All rights reserved · spinaclaus.com
                </div>
              </Panel>
            )}

            <RibbonDivider color={T.pine}/>
            <p style={{
              textAlign:"center", margin:"4px 0 0",
              fontFamily:"'Playfair Display',serif", fontStyle:"italic",
              fontSize:11, color:T.inkL, letterSpacing:1,
            }}>
              Where every spin brings joy, laughter &amp; the perfect gift
            </p>
          </div>

          {/* Bottom candy stripe */}
          <div style={{
            background:`repeating-linear-gradient(90deg,${T.pine} 0,${T.pine} 24px,${T.pineL} 24px,${T.pineL} 48px)`,
            height:12,
          }}/>
        </div>

        {/* Card shadow lip */}
        <div style={{ height:6, background:T.ink, borderRadius:"0 0 4px 4px", opacity:0.2, marginTop:-2 }}/>
      </div>

      {/* ── PRO MODAL ── */}
      {showPro&&(
        <div onClick={()=>setShowPro(false)} style={{
          position:"fixed", inset:0, background:"rgba(44,32,22,0.75)",
          display:"flex", alignItems:"center", justifyContent:"center",
          zIndex:1000, padding:20, backdropFilter:"blur(4px)",
        }}>
          <div onClick={e=>e.stopPropagation()} style={{
            background:T.parchment, border:`3px solid ${T.gold}`,
            borderRadius:4, padding:"28px 24px", maxWidth:320, width:"100%", textAlign:"center",
            boxShadow:`0 0 0 6px ${T.ink}, 0 24px 60px rgba(44,32,22,0.7)`,
          }}>
            <div style={{
              background:`repeating-linear-gradient(90deg,${T.brick} 0,${T.brick} 16px,${T.brickD} 16px,${T.brickD} 32px)`,
              height:8, margin:"-28px -24px 20px",
            }}/>
            <div style={{ fontSize:32, marginBottom:6 }}>★</div>
            <h2 style={{
              fontFamily:"'Playfair Display',serif", fontStyle:"italic",
              color:T.brick, margin:"0 0 6px", fontSize:26,
            }}>Go Pro</h2>
            <p style={{
              fontFamily:"'Lato',sans-serif", color:T.inkL,
              fontSize:13, lineHeight:1.6, margin:"0 0 20px",
            }}>
              Unlock all 15 themes, remove ads, and customize your wheel for the whole crew.
            </p>
            <div style={{ display:"flex", gap:8, flexDirection:"column", marginBottom:16 }}>
              {[
                { label:"One-Time Purchase", price:"$7.99", sub:"All themes forever · No ads" },
                { label:"Theme Pack – Add-On", price:"$2.99", sub:"Unlock any 5 premium themes" },
              ].map(o => (
                <button key={o.label} onClick={()=>{setIsPro(true);setShowPro(false);}} style={{
                  background:`linear-gradient(135deg,${T.brick},${T.brickD})`,
                  border:`2px solid ${T.gold}`, color:T.parchment,
                  borderRadius:2, padding:"12px 16px", cursor:"pointer",
                  fontFamily:"'Lato',sans-serif",
                  boxShadow:`0 3px 0 ${T.brickD}`,
                }}>
                  <div style={{ fontWeight:700, fontSize:14, letterSpacing:1 }}>{o.label} — {o.price}</div>
                  <div style={{ fontSize:11, opacity:0.7, marginTop:2, fontStyle:"italic" }}>{o.sub}</div>
                </button>
              ))}
            </div>
            <button onClick={()=>setShowPro(false)} style={{
              background:"none", border:"none", color:T.inkL,
              cursor:"pointer", fontSize:12, fontFamily:"'Lato',sans-serif", letterSpacing:1,
            }}>Maybe later</button>
          </div>
        </div>
      )}
    </div>
  );
}
