import { useState, useRef, useCallback, useEffect } from "react";

/* ═══════════════════════════════════════════════════════════════════
   DESIGN: Industrial HMI aesthetic — dark steel, amber warnings,
   green OK status. Fonts: Share Tech Mono + Barlow Condensed.
   Feels like a real machine operator panel.
═══════════════════════════════════════════════════════════════════ */
const C = {
  bg:       "#07080c",
  panel:    "#0c0e14",
  surface:  "#121620",
  raised:   "#181d28",
  border:   "#1e2535",
  borderHi: "#2a3349",
  amber:    "#ffb020",
  amberLo:  "#7a5410",
  blue:     "#4d8fff",
  blueLo:   "#1f3d7a",
  green:    "#2dd4a0",
  red:      "#ff4d4d",
  cyan:     "#38bdf8",
  text:     "#d8dce8",
  sub:      "#7a8499",
  muted:    "#3a4255",
  mono:     "'Share Tech Mono', 'IBM Plex Mono', monospace",
  sans:     "'Barlow Condensed', 'IBM Plex Sans', sans-serif",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Barlow+Condensed:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  html,body,#root { height:100%; overflow:hidden; }
  body { background:${C.bg}; color:${C.text}; font-family:${C.sans}; font-weight:400; -webkit-font-smoothing:antialiased; }
  ::selection { background:${C.amber}33; }
  ::-webkit-scrollbar { width:5px; height:5px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:${C.border}; border-radius:3px; }
  ::-webkit-scrollbar-thumb:hover { background:${C.borderHi}; }
  button,input,textarea { font-family:${C.sans}; }
  textarea { resize:none; }

  /* node rows */
  .nr { display:flex; align-items:center; gap:5px; border-radius:4px; cursor:pointer; user-select:none; transition:background .1s; }
  .nr:hover { background:rgba(255,255,255,.035); }
  .nr.af { background:${C.blue}16; }
  .nr .xa { opacity:0; transition:opacity .12s; }
  .nr:hover .xa { opacity:1; }

  /* icon buttons */
  .ib { display:inline-flex; align-items:center; justify-content:center; border:none; background:transparent; color:${C.sub}; border-radius:3px; padding:3px; transition:color .1s,background .1s; }
  .ib:hover { color:${C.text}; background:${C.raised}; }
  .ib.del:hover { color:${C.red}; background:${C.red}18; }

  /* chat bubble */
  .bubble { animation: bubIn .18s ease; }
  @keyframes bubIn { from{opacity:0;transform:translateY(5px)} to{opacity:1;transform:none} }

  /* drop zone */
  .dz { transition:border-color .15s,background .15s; }
  .dz.ov { border-color:${C.amber}!important; background:${C.amber}08!important; }

  /* pill badge */
  .pill { display:inline-flex; align-items:center; gap:3px; padding:2px 8px; border-radius:2px; font-size:10px; font-family:${C.mono}; font-weight:400; letter-spacing:.06em; }

  /* chat tab button (right edge) */
  .chat-tab { position:absolute; left:-34px; top:50%; transform:translateY(-50%);
    width:34px; height:80px; background:${C.panel}; border:1px solid ${C.border}; border-right:none;
    border-radius:6px 0 0 6px; display:flex; flex-direction:column; align-items:center;
    justify-content:center; gap:4px; cursor:pointer; transition:background .15s; }
  .chat-tab:hover { background:${C.raised}; }
  .chat-tab-text { font-size:9px; font-family:${C.mono}; color:${C.sub}; writing-mode:vertical-rl; letter-spacing:.12em; }

  /* quick chips */
  .qc { padding:4px 12px; border-radius:2px; font-size:11.5px; font-weight:600; letter-spacing:.04em; border:1px solid ${C.border}; background:transparent; color:${C.sub}; white-space:nowrap; transition:all .12s; }
  .qc:hover { border-color:${C.amber}88; color:${C.amber}; background:${C.amber}0a; }

  /* doc chip */
  .dc { font-size:11px; padding:3px 9px; border-radius:2px; cursor:pointer; font-family:${C.mono}; border:1px solid ${C.border}; color:${C.sub}; background:transparent; transition:all .12s; white-space:nowrap; max-width:155px; overflow:hidden; text-overflow:ellipsis; }
  .dc:hover { border-color:${C.borderHi}; color:${C.text}; }
  .dc.on { border-color:${C.cyan}66; color:${C.cyan}; background:${C.cyan}10; }

  /* send button */
  .sb { width:40px; height:40px; border-radius:4px; border:none; background:${C.amber}; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:background .15s; }
  .sb:hover:not(:disabled) { background:#ffc84a; }
  .sb:disabled { opacity:.3; cursor:not-allowed; }

  /* category tags */
  .cat-plc  { background:#1a2a4a; color:${C.cyan};  border:1px solid ${C.cyan}44; }
  .cat-hyd  { background:#1a2a1a; color:${C.green}; border:1px solid ${C.green}44; }
  .cat-par  { background:#2a1a1a; color:${C.red};   border:1px solid ${C.red}44; }
  .cat-vac  { background:#251a2a; color:#c084fc;     border:1px solid #c084fc44; }
  .cat-gen  { background:#1e1e1e; color:${C.sub};   border:1px solid ${C.border}; }

  @keyframes spin  { to{transform:rotate(360deg)} }
  .spin  { animation:spin .9s linear infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
  .blink { animation:pulse 1.2s ease-in-out infinite; }

  /* section separator */
  .sep { height:1px; background:linear-gradient(90deg,transparent,${C.border},transparent); margin:2px 0; }

  /* scrollbar none */
  .no-sb::-webkit-scrollbar { display:none; }
  .no-sb { scrollbar-width:none; }

  /* HMI header grill texture */
  .grill { background-image: repeating-linear-gradient(90deg, transparent, transparent 3px, ${C.border}40 3px, ${C.border}40 4px); }
`;

/* ── SVG icon helper ─────────────────────────────────────── */
const Ic = ({ d, s=16, c="currentColor", sw=1.8, fi="none", cls="" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fi} stroke={c} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}} className={cls}>
    {(Array.isArray(d)?d:[d]).map((p,i)=><path key={i} d={p}/>)}
  </svg>
);

const D = {
  folder: "M3 7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z",
  folderO:["M5 19a2 2 0 01-2-2V7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v1","M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"],
  pdf:    ["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z","M14 2v6h6","M12 18v-6","M9 15h6"],
  plus:   "M12 5v14M5 12h14",
  trash:  ["M3 6h18","M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"],
  up:     ["M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4","M17 8l-5-5-5 5","M12 3v12"],
  send:   "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  bot:    ["M12 2a4 4 0 014 4v1h1a2 2 0 012 2v7a2 2 0 01-2 2H7a2 2 0 01-2-2V9a2 2 0 012-2h1V6a4 4 0 014-4z","M9 12h.01","M15 12h.01","M9 16s1 1.5 3 1.5 3-1.5 3-1.5"],
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  edit:   ["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7","M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"],
  wrench: "M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z",
  chevR:  "M9 18l6-6-6-6",
  x:      "M18 6L6 18M6 6l12 12",
  hist:   ["M3 12a9 9 0 109 9","M3 3v6h6","M12 7v5l4 2"],
  loader: "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
  zap:    ["M13 2L3 14h9l-1 8 10-12h-9l1-8z"],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"],
  cog:    ["M12 15a3 3 0 100-6 3 3 0 000 6z","M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"],
  gauge:  ["M12 2a10 10 0 010 20","M12 2a10 10 0 010 20M12 6v2M12 16v2M6 12H4M20 12h-2","M12 12l4-4"],
};

/* ── utils ───────────────────────────────────────────────── */
let _u=1; const uid=()=>`n${_u++}_${Math.random().toString(36).slice(2,6)}`;
const kb = b => b<1024?`${b}B`:b<1048576?`${(b/1024).toFixed(0)}KB`:`${(b/1048576).toFixed(1)}MB`;

function findNode(t,id){for(const n of t){if(n.id===id)return n;if(n.children){const f=findNode(n.children,id);if(f)return f;}}return null;}
function upNode(t,id,fn){return t.map(n=>n.id===id?fn(n):n.children?{...n,children:upNode(n.children,id,fn)}:n);}
function delNode(t,id){return t.filter(n=>n.id!==id).map(n=>n.children?{...n,children:delNode(n.children,id)}:n);}
function flat(t){let o=[];for(const n of t){if(n.type==="file")o.push(n);if(n.children)o=o.concat(flat(n.children));}return o;}
function toB64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(file);});}

/* storage — localStorage dla wersji standalone */
const ST = {
  save: async (k,v) => { try{ localStorage.setItem("techlib_"+k, JSON.stringify(v)); }catch{} },
  load: async (k) => { try{ const r=localStorage.getItem("techlib_"+k); return r?JSON.parse(r):null; }catch{return null;} },
};

/* ══════════════════════════════════════════════════════════
   CATEGORY DETECTION from folder name
══════════════════════════════════════════════════════════ */
function detectCat(name="") {
  const n = name.toLowerCase();
  if (/plc|siemens|allen|omron|mitsubishi|schneider|hmi|scada|sterownik|automat/.test(n)) return "plc";
  if (/hydraul|pneumat|zawór|pompa hydr|siłownik|cylinder|olej/.test(n)) return "hyd";
  if (/para|wytwornic|kocioł|steam|boiler|ciśnienie|pressure/.test(n)) return "par";
  if (/próżni|vacuum|vac|ssak|ejekt/.test(n)) return "vac";
  return "gen";
}
const CAT_LABEL = { plc:"PLC", hyd:"HYDR.", par:"PARA", vac:"PRÓŻNIA", gen:"OGÓLNE" };

/* ══════════════════════════════════════════════════════════
   RENAME MODAL
══════════════════════════════════════════════════════════ */
function RenameModal({node, onSave, onClose}) {
  const [v,setV]=useState(node.name);
  const ref=useRef();
  useEffect(()=>{ ref.current?.select(); },[]);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.8)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:C.panel,border:`1px solid ${C.borderHi}`,borderRadius:6,padding:"22px 26px",minWidth:320,boxShadow:"0 24px 72px rgba(0,0,0,.7)"}}>
        <div style={{fontSize:11,fontFamily:C.mono,color:C.amber,letterSpacing:".12em",marginBottom:12}}>// ZMIEŃ NAZWĘ</div>
        <input ref={ref} value={v} onChange={e=>setV(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter")onSave(v);if(e.key==="Escape")onClose();}}
          style={{width:"100%",background:C.surface,border:`1px solid ${C.borderHi}`,borderRadius:4,padding:"8px 12px",color:C.text,fontSize:14,outline:"none",fontFamily:C.sans}}
        />
        <div style={{display:"flex",gap:8,marginTop:16,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"6px 16px",borderRadius:3,border:`1px solid ${C.border}`,background:"transparent",color:C.sub,fontSize:13,fontWeight:600}}>ANULUJ</button>
          <button onClick={()=>onSave(v)} style={{padding:"6px 16px",borderRadius:3,border:"none",background:C.amber,color:"#000",fontSize:13,fontWeight:700,letterSpacing:".05em"}}>ZAPISZ</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   TREE NODE
══════════════════════════════════════════════════════════ */
function TreeNode({node,depth,activeId,onSel,onDel,onRen,onNewF,onUpload,onDrop}) {
  const [open,setOpen]=useState(true);
  const [over,setOver]=useState(false);
  const isF = node.type==="folder";
  const isA = node.id===activeId;
  const cat  = isF ? detectCat(node.name) : null;
  const kids  = node.children||[];

  return (
    <div>
      <div className={`nr dz${isA?" af":""}${over&&isF?" ov":""}`}
        style={{padding:`4px 7px 4px ${depth*14+7}px`,marginBottom:1,borderLeft:`2px solid ${isA?C.blue:"transparent"}`}}
        onClick={()=>isF?setOpen(o=>!o):onSel(node)}
        onDragOver={e=>{e.preventDefault();if(isF)setOver(true);}}
        onDragLeave={()=>setOver(false)}
        onDrop={e=>{e.preventDefault();e.stopPropagation();setOver(false);if(isF)onDrop(e.dataTransfer.files,node.id);}}>

        {isF && <span style={{color:C.muted,transform:open?"rotate(90deg)":"",transition:"transform .15s",flexShrink:0,display:"flex"}}><Ic d={D.chevR} s={10} c={C.muted}/></span>}
        <span style={{flexShrink:0}}>{isF ? <Ic d={open?D.folderO:D.folder} s={13} c={C.amber}/> : <Ic d={D.pdf} s={12} c={isA?C.blue:C.sub}/>}</span>
        <span style={{flex:1,fontSize:12.5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:isF?600:400,color:isF?C.text:isA?C.blue:C.sub,letterSpacing:".01em"}}>{node.name}</span>
        {isF && cat && cat!=="gen" && <span className={`pill cat-${cat}`} style={{flexShrink:0,fontSize:9}}>{CAT_LABEL[cat]}</span>}
        {isF && kids.filter(k=>k.type==="file").length>0 && <span style={{fontSize:9,color:C.muted,fontFamily:C.mono,flexShrink:0}}>{kids.filter(k=>k.type==="file").length}</span>}
        <span className="xa" style={{display:"flex",gap:2}}>
          {isF&&<><button className="ib" onClick={e=>{e.stopPropagation();onNewF(node.id);}} title="Podfolder"><Ic d={D.plus} s={10}/></button>
          <button className="ib" onClick={e=>{e.stopPropagation();onUpload(node.id);}} title="Wgraj PDF"><Ic d={D.up} s={10}/></button></>}
          <button className="ib" onClick={e=>{e.stopPropagation();onRen(node);}} title="Zmień nazwę"><Ic d={D.edit} s={10}/></button>
          <button className="ib del" onClick={e=>{e.stopPropagation();onDel(node.id);}} title="Usuń"><Ic d={D.trash} s={10}/></button>
        </span>
      </div>
      {isF&&open&&kids.map(c=><TreeNode key={c.id} node={c} depth={depth+1} activeId={activeId} onSel={onSel} onDel={onDel} onRen={onRen} onNewF={onNewF} onUpload={onUpload} onDrop={onDrop}/>)}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════════════════════ */
function Sidebar({tree,setTree,activeId,onSel}) {
  const fRef=useRef(); const [tgt,setTgt]=useState(null);
  const [q,setQ]=useState(""); const [ren,setRen]=useState(null);
  const [rOver,setROver]=useState(false);

  const addFolder = pid => {
    const n={id:uid(),type:"folder",name:"Nowy folder",children:[]};
    setTree(t=>{const nx=!pid?[...t,n]:upNode(t,pid,p=>({...p,children:[...(p.children||[]),n]}));ST.save("tree",nx);return nx;});
    setRen(n);
  };
  const trigUp = fid => { setTgt(fid); fRef.current.click(); };
  const ingest = useCallback(async(files,fid)=>{
    const pdfs=Array.from(files).filter(f=>f.type==="application/pdf");
    for(const file of pdfs){
      const b64=await toB64(file);
      const n={id:uid(),type:"file",name:file.name,b64,size:file.size,added:Date.now()};
      setTree(t=>{const nx=fid?upNode(t,fid,p=>({...p,children:[...(p.children||[]),n]})):[...t,n];ST.save("tree",nx);return nx;});
    }
  },[]);

  const allF=flat(tree);
  const hits=q.trim().length>1?allF.filter(f=>f.name.toLowerCase().includes(q.toLowerCase())):[];

  return (
    <div style={{width:240,background:C.panel,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",height:"100%",flexShrink:0}}>
      {/* logo */}
      <div className="grill" style={{padding:"10px 12px 9px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:9}}>
        <div style={{width:28,height:28,background:C.amber,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <Ic d={D.wrench} s={15} c="#000" sw={2.2}/>
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:13,fontWeight:700,fontFamily:C.mono,color:C.amber,letterSpacing:".1em",lineHeight:1}}>TECHLIB</div>
          <div style={{fontSize:9,color:C.sub,marginTop:1,letterSpacing:".06em"}}>DOKUMENTACJA MASZYN</div>
        </div>
        <div style={{display:"flex",gap:2}}>
          <button className="ib" style={{padding:4}} onClick={()=>addFolder(null)} title="Nowy folder"><Ic d={D.folder} s={13}/></button>
          <button className="ib" style={{padding:4}} onClick={()=>trigUp(null)} title="Wgraj PDF"><Ic d={D.up} s={13}/></button>
        </div>
      </div>

      {/* search */}
      <div style={{padding:"7px 9px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:6,background:C.surface,border:`1px solid ${C.border}`,borderRadius:3,padding:"5px 9px"}}>
          <Ic d={D.search} s={12} c={C.muted}/>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Szukaj pliku..."
            style={{flex:1,background:"transparent",border:"none",outline:"none",fontSize:12,color:C.text,letterSpacing:".01em"}}/>
          {q&&<button className="ib" style={{padding:1}} onClick={()=>setQ("")}><Ic d={D.x} s={10}/></button>}
        </div>
      </div>

      {/* tree */}
      <div className={`dz${rOver?" ov":""}`} style={{flex:1,overflowY:"auto",padding:"5px 4px",border:"1px solid transparent"}}
        onDragOver={e=>{e.preventDefault();setROver(true);}}
        onDragLeave={()=>setROver(false)}
        onDrop={e=>{e.preventDefault();setROver(false);ingest(e.dataTransfer.files,null);}}>
        {q.trim().length>1 ? (
          hits.length===0
            ? <div style={{padding:"18px 12px",color:C.muted,fontSize:12,textAlign:"center",fontFamily:C.mono}}>// brak wyników</div>
            : hits.map(f=>(
              <div key={f.id} className="nr" style={{padding:"5px 10px",marginBottom:1}} onClick={()=>{onSel(f);setQ("");}}>
                <Ic d={D.pdf} s={12} c={C.sub}/><span style={{flex:1,fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:C.sub}}>{f.name}</span>
              </div>
            ))
        ) : tree.length===0 ? (
          <div style={{padding:"28px 14px",textAlign:"center",color:C.muted,lineHeight:1.8}}>
            <div style={{opacity:.2,marginBottom:8}}><Ic d={D.folder} s={34} c={C.muted}/></div>
            <div style={{fontSize:11,fontFamily:C.mono}}>// puste repozytorium<br/>przeciągnij PDF lub<br/>utwórz folder</div>
          </div>
        ) : tree.map(n=>(
          <TreeNode key={n.id} node={n} depth={0} activeId={activeId}
            onSel={onSel} onDel={id=>setTree(t=>{const nx=delNode(t,id);ST.save("tree",nx);return nx;})}
            onRen={setRen} onNewF={addFolder} onUpload={trigUp} onDrop={ingest}/>
        ))}
      </div>

      {/* footer stats */}
      <div style={{padding:"7px 12px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10,alignItems:"center"}}>
        <span style={{fontSize:10,fontFamily:C.mono,color:C.sub}}>PDF: <span style={{color:C.blue,fontWeight:700}}>{flat(tree).length}</span></span>
        <span style={{fontSize:10,fontFamily:C.mono,color:C.sub}}>DIR: <span style={{color:C.amber,fontWeight:700}}>{tree.filter(n=>n.type==="folder").length}</span></span>
        <div style={{flex:1}}/>
        <div style={{display:"flex",alignItems:"center",gap:4}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:C.green}} className="blink"/>
          <span style={{fontSize:9,color:C.muted,fontFamily:C.mono}}>ONLINE</span>
        </div>
      </div>

      <input ref={fRef} type="file" accept=".pdf" multiple style={{display:"none"}} onChange={e=>{ingest(e.target.files,tgt);e.target.value="";}}/>
      {ren&&<RenameModal node={ren}
        onSave={name=>{setTree(t=>{const nx=upNode(t,ren.id,n=>({...n,name}));ST.save("tree",nx);return nx;});setRen(null);}}
        onClose={()=>setRen(null)}/>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PDF VIEWER
══════════════════════════════════════════════════════════ */
function PdfViewer({file}) {
  const bRef=useRef(null); const [url,setUrl]=useState(null);
  useEffect(()=>{
    if(bRef.current){URL.revokeObjectURL(bRef.current);bRef.current=null;}
    if(!file?.b64){setUrl(null);return;}
    const bytes=Uint8Array.from(atob(file.b64),c=>c.charCodeAt(0));
    const blob=new Blob([bytes],{type:"application/pdf"});
    bRef.current=URL.createObjectURL(blob); setUrl(bRef.current);
    return()=>{if(bRef.current)URL.revokeObjectURL(bRef.current);};
  },[file?.id]);

  if(!file) return (
    <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,color:C.muted}}>
      <div style={{opacity:.15}}><Ic d={D.pdf} s={64} c={C.muted}/></div>
      <div style={{textAlign:"center",lineHeight:1.8}}>
        <div style={{fontSize:15,fontWeight:600,color:C.sub,fontFamily:C.mono,letterSpacing:".04em"}}>// BRAK PLIKU</div>
        <div style={{fontSize:12,marginTop:4,color:C.muted}}>Wybierz PDF z drzewa po lewej</div>
      </div>
    </div>
  );

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{padding:"7px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:8,background:C.panel,flexShrink:0}}>
        <Ic d={D.pdf} s={13} c={C.blue}/>
        <span style={{fontSize:12,fontFamily:C.mono,color:C.sub,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",letterSpacing:".02em"}}>{file.name}</span>
        <span className="pill" style={{background:C.blue+"1a",color:C.blue}}>{kb(file.size)}</span>
        <span className={`pill cat-${detectCat(file.name)}`}>{CAT_LABEL[detectCat(file.name)]}</span>
      </div>
      {url&&<iframe src={`${url}#toolbar=1&navpanes=0`} style={{flex:1,border:"none",background:"#0a0a0a"}} title={file.name}/>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CHAT MESSAGE
══════════════════════════════════════════════════════════ */
function Msg({m}) {
  const isU=m.role==="user";
  return (
    <div className="bubble" style={{display:"flex",flexDirection:"column",alignItems:isU?"flex-end":"flex-start",marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:4}}>
        {!isU&&<div style={{width:18,height:18,borderRadius:3,background:C.green+"1a",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic d={D.bot} s={11} c={C.green}/></div>}
        <span style={{fontSize:9.5,fontFamily:C.mono,color:isU?C.amberLo:C.green,letterSpacing:".1em"}}>{isU?"OPERATOR":"AI DIAGNOSTYKA"}</span>
      </div>
      <div style={{maxWidth:"92%",padding:"9px 13px",borderRadius:isU?"10px 3px 10px 10px":"3px 10px 10px 10px",
        background:isU?`linear-gradient(135deg,${C.amber},#ffd06a)`:C.surface,
        color:isU?"#000":C.text,fontSize:13.5,lineHeight:1.7,fontWeight:400,
        border:isU?"none":`1px solid ${C.border}`,whiteSpace:"pre-wrap",letterSpacing:".01em"}}>
        {m.loading
          ? <span style={{display:"flex",alignItems:"center",gap:8,color:C.sub,fontStyle:"italic"}}><Ic d={D.loader} s={13} c={C.green} cls="spin"/>Analizuję dokumentację…</span>
          : m.content}
      </div>
      {m.sources?.length>0&&(
        <div style={{marginTop:5,display:"flex",gap:4,flexWrap:"wrap",justifyContent:isU?"flex-end":"flex-start"}}>
          {m.sources.map((s,i)=><span key={i} className="pill" style={{background:C.blue+"18",color:C.blue,fontSize:9}}>📄 {s.replace(".pdf","")}</span>)}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   QUICK PROMPTS — specialized for industrial equipment
══════════════════════════════════════════════════════════ */
const QUICK = [
  {e:"🔴",l:"Awaria",p:"Na podstawie dokumentacji zdiagnozuj przyczynę awarii. Podaj możliwe przyczyny, metody diagnostyczne i sposób usunięcia usterki:"},
  {e:"⚙️",l:"Zasada działania",p:"Wyjaśnij zasadę działania tego urządzenia — opisz poszczególne etapy pracy, główne komponenty i ich funkcje:"},
  {e:"🔩",l:"Części zamienne",p:"Sporządź tabelę części zamiennych z numerami katalogowymi, nazwami i zalecaną ilością na magazyn:"},
  {e:"📋",l:"Procedura serwisu",p:"Podaj krok po kroku procedurę serwisową z narzędziami, momentami dokręcania i środkami ostrożności:"},
  {e:"⚡",l:"Kody błędów",p:"Wyjaśnij kody błędów i alarmy — znaczenie, możliwe przyczyny i sposoby kasowania:"},
  {e:"🛡️",l:"BHP",p:"Jakie są wymagania BHP i procedury bezpieczeństwa przy pracy z tym urządzeniem?"},
];

/* ══════════════════════════════════════════════════════════
   CHAT PANEL (sliding from right)
══════════════════════════════════════════════════════════ */
const SYS_BASE = `Jesteś ekspertem technicznym przemysłowym. Odpowiadasz WYŁĄCZNIE po polsku. Specjalizujesz się w:
• Sterownikach PLC (Siemens S7/TIA Portal, Allen-Bradley, Mitsubishi, Omron, Schneider)
• Układach hydraulicznych i pneumatycznych (zawory, siłowniki, pompy, sprężarki)
• Wytwornicach pary i kotłach (ciśnienie, temperatura, armatura, BHP)
• Pompach próżniowych i systemach podciśnienia (ejektory, pompy pierścieniowe, rotacyjne)
• Ogólnej diagnostyce maszyn przemysłowych

ZASADY ODPOWIEDZI:
1. Strukturyzuj odpowiedź — używaj nagłówków sekcji
2. Procedury = numerowane kroki
3. Zawsze zaznaczaj zagrożenia: UWAGA⚠️ / NIEBEZPIECZEŃSTWO🔴
4. Tabele dla list części (Nazwa | Nr katalogowy | Ilość)
5. Przy kodach błędów: Kod | Opis | Przyczyna | Akcja
6. Bądź konkretny — unikaj ogólników
7. Podawaj typowe wartości ciśnień, temperatur, momentów w nawiasach kwadratowych []`;

const initSession = () => ({id:uid(),name:"Nowa sesja",messages:[{id:uid(),role:"assistant",
  content:`// TECHLIB AI DIAGNOSTYKA v3.0\n// Tryb: Offline-ready | Specjalizacja: PLC / Hydraulika / Para / Próżnia\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nGotowy do diagnostyki. Aby uzyskać najlepsze wyniki:\n\n1️⃣  Wgraj dokumentację PDF maszyny/urządzenia\n2️⃣  Zaznacz pliki w sekcji KONTEKST poniżej\n3️⃣  Zadaj pytanie lub użyj szybkich poleceń\n\nMożesz pytać o:\n🔴  Diagnozę awarii i usterek\n⚙️  Zasadę działania urządzeń\n🔩  Numery katalogowe części zamiennych\n📋  Procedury serwisowe i regulacyjne\n⚡  Kody alarmów i błędów PLC\n🛡️  Wymagania BHP i procedury bezpieczeństwa`
}]});

function ChatPanel({tree,activeFile,open,onToggle,apiKey}) {
  const [sessions,setSessions]=useState([initSession()]);
  const [active,setActive]=useState(sessions[0].id);
  const [inp,setInp]=useState(""); const [busy,setBusy]=useState(false);
  const [ctx,setCtx]=useState([]); const [showH,setShowH]=useState(false);
  const scrollRef=useRef(); const txtRef=useRef();
  const files=flat(tree);
  const sess=sessions.find(s=>s.id===active)||sessions[0];

  useEffect(()=>{ST.load("chat_sessions").then(d=>{if(d?.length){setSessions(d);setActive(d[0].id);}});},[]);
  useEffect(()=>{if(activeFile&&!ctx.includes(activeFile.id))setCtx(c=>[...c,activeFile.id]);},[activeFile?.id]);
  useEffect(()=>{if(scrollRef.current)scrollRef.current.scrollTop=scrollRef.current.scrollHeight;},[sess.messages]);
  useEffect(()=>{
    // save light version
    const light=sessions.map(s=>({...s,messages:s.messages.map(m=>({id:m.id,role:m.role,content:m.content,sources:m.sources}))}));
    ST.save("chat_sessions",light);
  },[sessions]);

  const upSess=(id,fn)=>setSessions(s=>s.map(x=>x.id===id?fn(x):x));
  const newSess=()=>{const s=initSession();setSessions(o=>[s,...o]);setActive(s.id);setShowH(false);};
  const delSess=id=>setSessions(s=>s.filter(x=>x.id!==id));

  const buildSys=(selF)=>{
    let sys=SYS_BASE;
    if(selF.length>0){
      sys+=`\n\nDOKUMENTACJA TECHNICZNA (załadowana przez operatora):\n`;
      selF.forEach(f=>{sys+=`• ${f.name}\n`;});
      sys+=`\nAnalizuj pytania w BEZPOŚREDNIM odniesieniu do tej dokumentacji. Odwołuj się do konkretnych sekcji. Gdy informacja nie występuje w dokumentach — wyraźnie napisz "NIE MA W DOKUMENTACJI" i podaj ogólną odpowiedź na podstawie wiedzy technicznej.`;
    }
    return sys;
  };

  const send=async()=>{
    if(!inp.trim()||busy)return;
    const txt=inp.trim();
    const selF=files.filter(f=>ctx.includes(f.id));
    const uMsg={id:uid(),role:"user",content:txt};
    const aMsg={id:uid(),role:"assistant",content:"",loading:true};
    const isFirst=sess.messages.filter(m=>m.role!=="assistant"||m.content.startsWith("//")).length===0;
    upSess(active,s=>({...s,name:isFirst?txt.slice(0,40)+(txt.length>40?"…":""):s.name,messages:[...s.messages,uMsg,aMsg]}));
    setInp(""); setBusy(true);
    try {
      const hist=sess.messages.filter(m=>!m.loading);
      const apiMsgs=hist.map(m=>({role:m.role,content:m.content}));
      const uc=[];
      for(const f of selF) uc.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:f.b64}});
      uc.push({type:"text",text:txt});
      apiMsgs.push({role:"user",content:uc});
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1600,system:buildSys(selF),messages:apiMsgs})
      });
      const data=await res.json();
      const reply=data.content?.map(b=>b.text||"").join("")||"Brak odpowiedzi.";
      upSess(active,s=>({...s,messages:s.messages.map(m=>m.id===aMsg.id?{...m,content:reply,loading:false,sources:selF.map(f=>f.name)}:m)}));
    } catch(e) {
      upSess(active,s=>({...s,messages:s.messages.map(m=>m.id===aMsg.id?{...m,content:`// BŁĄD POŁĄCZENIA\n${e.message}`,loading:false}:m)}));
    }
    setBusy(false);
  };

  const W = 400; // chat panel width

  return (
    <div style={{position:"relative",width:open?W:0,transition:"width .28s cubic-bezier(.4,0,.2,1)",overflow:"visible",flexShrink:0}}>
      {/* toggle tab */}
      <div className="chat-tab" onClick={onToggle} style={{zIndex:10}}>
        <Ic d={D.bot} s={14} c={open?C.amber:C.sub}/>
        <span className="chat-tab-text" style={{color:open?C.amber:C.sub}}>AI CHAT</span>
        {busy&&<div style={{width:6,height:6,borderRadius:"50%",background:C.green}} className="blink"/>}
      </div>

      {/* panel */}
      <div style={{width:W,height:"100%",background:C.panel,borderLeft:`1px solid ${C.border}`,display:"flex",flexDirection:"column",overflow:"hidden",opacity:open?1:0,transition:"opacity .2s",pointerEvents:open?"all":"none"}}>
        {/* header */}
        <div className="grill" style={{padding:"9px 13px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
          <div style={{width:24,height:24,borderRadius:4,background:C.green+"1f",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic d={D.bot} s={13} c={C.green}/></div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:11,fontWeight:700,fontFamily:C.mono,letterSpacing:".08em",color:C.green,lineHeight:1}}>AI DIAGNOSTYKA</div>
            <div style={{fontSize:10,color:C.sub,marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={sess.name}>{sess.name}</div>
          </div>
          <button className="ib" style={{padding:4}} onClick={newSess} title="Nowa sesja"><Ic d={D.plus} s={13}/></button>
          <button className="ib" style={{padding:4,color:showH?C.amber:""}} onClick={()=>setShowH(h=>!h)} title="Historia"><Ic d={D.hist} s={13}/></button>
          <button className="ib" style={{padding:4}} onClick={onToggle} title="Zamknij"><Ic d={D.x} s={13}/></button>
        </div>

        {/* session history */}
        {showH&&(
          <div style={{background:C.bg,borderBottom:`1px solid ${C.border}`,maxHeight:160,overflowY:"auto",flexShrink:0}}>
            <div style={{fontSize:9,fontFamily:C.mono,color:C.muted,padding:"5px 11px",letterSpacing:".1em"}}>// HISTORIA SESJI</div>
            {sessions.map(s=>(
              <div key={s.id} className="nr" style={{padding:"5px 10px",background:s.id===active?C.surface:"transparent"}} onClick={()=>{setActive(s.id);setShowH(false);}}>
                <span style={{flex:1,fontSize:11.5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:s.id===active?C.amber:C.sub}}>{s.name}</span>
                <span style={{fontSize:9,color:C.muted,fontFamily:C.mono,flexShrink:0}}>{s.messages.length}</span>
                <button className="ib del" style={{padding:2}} onClick={e=>{e.stopPropagation();delSess(s.id);}}><Ic d={D.trash} s={9}/></button>
              </div>
            ))}
          </div>
        )}

        {/* context docs */}
        {files.length>0&&(
          <div style={{padding:"7px 11px",borderBottom:`1px solid ${C.border}`,background:C.bg,flexShrink:0}}>
            <div style={{fontSize:9,fontFamily:C.mono,color:C.muted,marginBottom:5,letterSpacing:".1em"}}>// KONTEKST — zaznacz dokumenty</div>
            <div className="no-sb" style={{display:"flex",flexWrap:"wrap",gap:3,maxHeight:58,overflowY:"auto"}}>
              {files.map(f=>(
                <span key={f.id} className={`dc${ctx.includes(f.id)?" on":""}`}
                  onClick={()=>setCtx(c=>c.includes(f.id)?c.filter(x=>x!==f.id):[...c,f.id])} title={f.name}>
                  {ctx.includes(f.id)?"✓ ":""}{f.name.replace(".pdf","")}
                </span>
              ))}
            </div>
            {ctx.length>0&&<div style={{marginTop:4}}><span className="pill" style={{background:C.green+"18",color:C.green,fontSize:9}}>{ctx.length} dok. aktywne</span></div>}
          </div>
        )}

        {/* messages */}
        <div ref={scrollRef} style={{flex:1,overflowY:"auto",padding:"14px 13px"}}>
          {sess.messages.map(m=><Msg key={m.id} m={m}/>)}
        </div>

        {/* quick prompts */}
        <div className="no-sb" style={{padding:"6px 9px",borderTop:`1px solid ${C.border}`,display:"flex",gap:5,overflowX:"auto",flexShrink:0}}>
          {QUICK.map((q,i)=>(
            <button key={i} className="qc" onClick={()=>{setInp(q.p);txtRef.current?.focus();}}>{q.e} {q.l}</button>
          ))}
        </div>

        {/* input */}
        <div style={{padding:"9px 10px",borderTop:`1px solid ${C.border}`,display:"flex",gap:7,alignItems:"flex-end",flexShrink:0}}>
          <textarea ref={txtRef} value={inp} rows={1}
            onChange={e=>setInp(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder="Opisz problem lub zadaj pytanie… (Enter = wyślij)"
            style={{flex:1,background:C.surface,border:`1px solid ${C.border}`,borderRadius:4,padding:"9px 12px",color:C.text,fontSize:13,outline:"none",lineHeight:1.55,minHeight:40,maxHeight:120,letterSpacing:".01em",transition:"border-color .12s"}}
            onFocus={e=>e.target.style.borderColor=C.amber}
            onBlur={e=>e.target.style.borderColor=C.border}
          />
          <button className="sb" onClick={send} disabled={busy||!inp.trim()}>
            {busy?<Ic d={D.loader} s={15} c="#000" sw={2} cls="spin"/>:<Ic d={D.send} s={15} c="#000" sw={2}/>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   API KEY SETUP SCREEN
══════════════════════════════════════════════════════════ */
function ApiKeyScreen({onSave}) {
  const [val,setVal]=useState("");
  const [err,setErr]=useState("");
  const [testing,setTesting]=useState(false);

  const test=async()=>{
    if(!val.trim().startsWith("sk-ant-")){setErr("Klucz powinien zaczynać się od sk-ant-…");return;}
    setTesting(true); setErr("");
    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":val.trim(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:10,messages:[{role:"user",content:"hi"}]})
      });
      if(r.status===200||r.status===400){onSave(val.trim());}
      else{setErr(`Błąd ${r.status} — sprawdź czy klucz jest poprawny`);}
    }catch(e){setErr("Błąd połączenia: "+e.message);}
    setTesting(false);
  };

  return (
    <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:C.bg,fontFamily:C.sans}}>
      <style>{CSS}</style>
      <div style={{width:420,background:C.panel,border:`1px solid ${C.borderHi}`,borderRadius:8,padding:"36px 40px",boxShadow:"0 32px 80px rgba(0,0,0,.6)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28}}>
          <div style={{width:38,height:38,background:C.amber,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <Ic d={D.wrench} s={20} c="#000" sw={2.2}/>
          </div>
          <div>
            <div style={{fontSize:16,fontWeight:700,fontFamily:C.mono,color:C.amber,letterSpacing:".1em"}}>TECHLIB PRO</div>
            <div style={{fontSize:11,color:C.sub,marginTop:2}}>Pierwsze uruchomienie</div>
          </div>
        </div>

        <div style={{fontSize:12,color:C.sub,lineHeight:1.7,marginBottom:24}}>
          Aby korzystać z AI Diagnostyki, potrzebujesz klucza API Anthropic.<br/>
          Klucz jest przechowywany <strong style={{color:C.text}}>wyłącznie lokalnie</strong> w Twojej przeglądarce.
        </div>

        <div style={{fontSize:11,fontFamily:C.mono,color:C.muted,marginBottom:6,letterSpacing:".08em"}}>// KLUCZ API ANTHROPIC</div>
        <input
          value={val} onChange={e=>setVal(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter")test();}}
          placeholder="sk-ant-api03-…"
          type="password"
          style={{width:"100%",background:C.surface,border:`1px solid ${err?C.red:C.borderHi}`,borderRadius:4,padding:"10px 14px",color:C.text,fontSize:13,outline:"none",fontFamily:C.mono,letterSpacing:".04em",marginBottom:8}}
        />
        {err&&<div style={{fontSize:11,color:C.red,marginBottom:8,fontFamily:C.mono}}>⚠ {err}</div>}

        <div style={{fontSize:11,color:C.muted,marginBottom:20,lineHeight:1.6}}>
          Klucz znajdziesz na{" "}
          <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer"
            style={{color:C.amber,textDecoration:"none"}}>console.anthropic.com → API Keys</a>
          . Konto daje darmowe kredyty na start.
        </div>

        <button onClick={test} disabled={testing||!val.trim()}
          style={{width:"100%",padding:"11px",borderRadius:4,border:"none",background:testing?"#7a5410":C.amber,color:"#000",fontSize:14,fontWeight:700,fontFamily:C.mono,letterSpacing:".08em",cursor:testing?"wait":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          {testing?<><Ic d={D.loader} s={14} c="#000" cls="spin"/>WERYFIKACJA…</>:<>AKTYWUJ TECHLIB →</>}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
const DEMO = [
  {id:uid(),type:"folder",name:"Sterowniki PLC Siemens S7",children:[
    {id:uid(),type:"folder",name:"TIA Portal dokumentacja",children:[]},
    {id:uid(),type:"folder",name:"Kody błędów i alarmy",children:[]},
  ]},
  {id:uid(),type:"folder",name:"Hydraulika — pompy i zawory",children:[
    {id:uid(),type:"folder",name:"Zawory proporcjonalne",children:[]},
    {id:uid(),type:"folder",name:"Pompy hydrauliczne",children:[]},
  ]},
  {id:uid(),type:"folder",name:"Wytwornice pary",children:[
    {id:uid(),type:"folder",name:"Instrukcje obsługi",children:[]},
    {id:uid(),type:"folder",name:"Armatura i zawory bezpieczeństwa",children:[]},
  ]},
  {id:uid(),type:"folder",name:"Pompy próżniowe",children:[
    {id:uid(),type:"folder",name:"Pompy pierścieniowe",children:[]},
    {id:uid(),type:"folder",name:"Ejektory parowe",children:[]},
  ]},
];

export default function App() {
  const [tree,setTree]=useState(DEMO);
  const [file,setFile]=useState(null);
  const [chatOpen,setChatOpen]=useState(true);
  const [ready,setReady]=useState(false);
  const [apiKey,setApiKey]=useState("");

  useEffect(()=>{
    const stored=localStorage.getItem("techlib_apikey")||"";
    if(stored) setApiKey(stored);
    ST.load("tree").then(t=>{if(t)setTree(t);setReady(true);});
  },[]);

  const saveKey=k=>{ localStorage.setItem("techlib_apikey",k); setApiKey(k); };

  if(!ready) return (
    <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:C.bg,gap:10,fontFamily:C.mono,fontSize:12,color:C.muted,letterSpacing:".08em"}}>
      <style>{CSS}</style>
      <Ic d={D.loader} s={16} c={C.amber} cls="spin"/>ŁADOWANIE SYSTEMU…
    </div>
  );

  if(!apiKey) return <ApiKeyScreen onSave={saveKey}/>;


  return (
    <div style={{display:"flex",flexDirection:"column",height:"100vh",background:C.bg,overflow:"hidden"}}>
      <style>{CSS}</style>

      {/* topbar */}
      <div className="grill" style={{height:40,background:C.panel,borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",padding:"0 14px",gap:12,flexShrink:0}}>
        <Ic d={D.gauge} s={15} c={C.amber} sw={1.8}/>
        <span style={{fontSize:13,fontWeight:700,fontFamily:C.mono,color:C.amber,letterSpacing:".14em"}}>TECHLIB PRO</span>
        <div style={{width:1,height:18,background:C.border}}/>
        <div style={{display:"flex",gap:6}}>
          {[["PLC",C.cyan,"cat-plc"],["HYDRAULIKA",C.green,"cat-hyd"],["PARA",C.red,"cat-par"],["PRÓŻNIA","#c084fc","cat-vac"]].map(([l,c,cls])=>(
            <span key={l} className={`pill ${cls}`} style={{fontSize:9,letterSpacing:".1em"}}>{l}</span>
          ))}
        </div>
        <div style={{flex:1}}/>
        {file&&(
          <div style={{display:"flex",alignItems:"center",gap:7,maxWidth:260,overflow:"hidden"}}>
            <Ic d={D.pdf} s={12} c={C.blue}/>
            <span style={{fontSize:11,color:C.sub,fontFamily:C.mono,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{file.name}</span>
          </div>
        )}
        <div style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:C.green}} className="blink"/>
          <span style={{fontSize:9,color:C.muted,fontFamily:C.mono,letterSpacing:".08em"}}>SYSTEM AKTYWNY</span>
          <button className="ib" style={{marginLeft:6,padding:"2px 7px",fontSize:9,fontFamily:C.mono,letterSpacing:".06em",color:C.muted}} title="Zmień klucz API"
            onClick={()=>{if(window.confirm("Zmienić klucz API?"))saveKey("");}}>
            KEY
          </button>
        </div>
      </div>

      {/* body */}
      <div style={{flex:1,display:"flex",overflow:"hidden",position:"relative"}}>
        <Sidebar tree={tree} setTree={setTree} activeId={file?.id} onSel={setFile}/>

        {/* PDF viewer — takes all remaining space */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <PdfViewer file={file}/>
        </div>

        {/* Chat panel — sliding from right */}
        <ChatPanel tree={tree} activeFile={file} open={chatOpen} onToggle={()=>setChatOpen(o=>!o)} apiKey={apiKey}/>
      </div>
    </div>
  );
}
