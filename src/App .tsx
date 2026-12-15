import {useEffect,useState,FormEvent} from 'react'
import {Routes,Route,Link,Navigate,useNavigate,useParams} from 'react-router-dom'
import QRCode from 'qrcode'
import {Crosshair,Plus,Search,Pencil,Eye,Trash2,Download,Link2,Printer,LogOut,Lock,Layers} from 'lucide-react'
import {sb,configured,publicUrl,qrUrl} from './supabase'

type R=Record<string,any>
const STATUS=['Active','Damaged','Missing','Inactive']
const SC:R={Active:'bg-emerald-100 text-emerald-700',Damaged:'bg-amber-100 text-amber-700',Missing:'bg-red-100 text-red-700',Inactive:'bg-slate-200 text-slate-600'}

const Logo=({light=true}:{light?:boolean})=>(<span className="flex items-center gap-2 font-bold tracking-wide"><Crosshair className="text-gold" size={26}/><span className={light?'text-white':'text-navy'}>SMART <span className="text-gold">TBM</span></span></span>)

function useSession(){const [s,setS]=useState<any>(undefined)
 useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const {data}=sb.auth.onAuthStateChange((_e,x)=>setS(x));return()=>data.subscription.unsubscribe()},[]);return s}

function Nav({session}:{session:any}){const nav=useNavigate()
 return(<header className="contour noprint text-white"><div className="max-w-6xl mx-auto flex items-center justify-between p-4"><Link to="/"><Logo/></Link>
 <nav className="flex gap-2 items-center text-sm">{session?<><Link className="btn-gold" to="/dashboard">My TBM Records</Link><Link className="btn-ghost !text-navy" to="/stock">QR Stock</Link><button className="btn-ghost !text-navy" onClick={async()=>{await sb.auth.signOut();nav('/')}}><LogOut size={16}/>Logout</button></>:<><Link className="btn-ghost !text-navy" to="/login">Login</Link><Link className="btn-gold" to="/register">Register</Link></>}</nav></div></header>)}

function Home({session}:{session:any}){
 const steps=[['Create','Register and add a TBM record with its survey data.'],['Scan','Print the QR label and attach it to the 3D-printed picket.'],['Access','Anyone scans it and sees the latest data, read-only.']]
 return(<><section className="contour text-white"><div className="max-w-4xl mx-auto px-6 py-20 text-center fade"><Crosshair className="mx-auto text-gold mb-4" size={56}/><h1 className="text-3xl md:text-5xl font-bold">Smart Temporary Benchmark Management System</h1><p className="text-gold text-xl mt-3 font-semibold">Create. Scan. Access. Anywhere.</p><p className="mt-4 text-slate-300 max-w-2xl mx-auto">Manage temporary benchmarks online. Every TBM gets its own permanent QR code that always shows its latest survey information.</p>
 <div className="mt-8 flex gap-3 justify-center flex-wrap"><Link className="btn-gold" to={session?'/tbm/new':'/register'}><Plus size={16}/>Create TBM</Link><Link className="btn-ghost !text-navy" to="/login">Login</Link><Link className="btn-ghost !text-navy" to="/register">Register</Link></div></div></section>
 <section className="max-w-5xl mx-auto p-6 grid md:grid-cols-3 gap-4 -mt-8">{steps.map(([t,d],i)=><div key={t} className="card fade" style={{animationDelay:i*120+'ms'}}><div className="text-gold font-bold text-3xl">0{i+1}</div><h3 className="font-bold text-lg">{t}</h3><p className="text-sm text-slate-600">{d}</p></div>)}</section></>)}

function Auth({mode}:{mode:'login'|'register'|'forgot'|'reset'}){
 const nav=useNavigate();const [f,setF]=useState<R>({});const [msg,setMsg]=useState('');const [err,setErr]=useState('');const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value})
 async function go(e:FormEvent){e.preventDefault();setErr('');setMsg('')
  if((mode==='register'||mode==='reset')&&f.password!==f.confirm)return setErr('Passwords do not match.')
  if((mode==='register'||mode==='reset')&&(f.password||'').length<8)return setErr('Password must be at least 8 characters.')
  let r:any
  if(mode==='login'){r=await sb.auth.signInWithPassword({email:f.email,password:f.password});if(!r.error)return nav('/dashboard')}
  if(mode==='register'){r=await sb.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.name},emailRedirectTo:window.location.origin+'/login'}});if(!r.error){if(r.data?.session)return nav('/dashboard');setMsg('Account created. You can log in now.')}}
  if(mode==='forgot'){r=await sb.auth.resetPasswordForEmail(f.email,{redirectTo:window.location.origin+'/reset'});if(!r.error)setMsg('If that email exists, a reset link has been sent.')}
  if(mode==='reset'){r=await sb.auth.updateUser({password:f.password});if(!r.error)return nav('/dashboard')}
  if(r?.error)setErr(r.error.message)}
 const title={login:'Login',register:'Create account',forgot:'Forgot password',reset:'Set new password'}[mode]
 return(<div className="max-w-md mx-auto p-6"><form onSubmit={go} className="card space-y-3 fade"><h2 className="text-2xl font-bold">{title}</h2>
 {mode==='register'&&<input className="inp" required placeholder="Full name" onChange={set('name')}/>}
 {mode!=='reset'&&<input className="inp" required type="email" placeholder="Email address" onChange={set('email')}/>}
 {mode!=='forgot'&&<input className="inp" required type="password" placeholder="Password" onChange={set('password')}/>}
 {(mode==='register'||mode==='reset')&&<input className="inp" required type="password" placeholder="Confirm password" onChange={set('confirm')}/>}
 {err&&<p className="text-red-600 text-sm">{err}</p>}{msg&&<p className="text-emerald-700 text-sm">{msg}</p>}
 <button className="btn-gold w-full justify-center">{title}</button>
 <div className="text-sm flex justify-between text-slate-600">{mode==='login'?<><Link to="/register">Register</Link><Link to="/forgot">Forgot password?</Link></>:<Link to="/login">Back to login</Link>}</div></form></div>)}

async function dlPng(r:R){const u=await QRCode.toDataURL(r._u||publicUrl(r.id),{width:1024,margin:4,errorCorrectionLevel:'H'});const a=document.createElement('a');a.href=u;a.download=r.ref_no+'.png';a.click()}
async function dlSvg(r:R){const s=await QRCode.toString(r._u||publicUrl(r.id),{type:'svg',margin:4,errorCorrectionLevel:'H'});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));a.download=r.ref_no+'.svg';a.click()}

function Dashboard({session}:{session:any}){
 const [rows,setRows]=useState<R[]>([]);const [q,setQ]=useState('');const [flt,setFlt]=useState('All');const [copied,setCopied]=useState('')
 const load=async()=>{const {data}=await sb.from('tbm_records').select('*').eq('owner_id',session.user.id).order('created_at',{ascending:false});const {data:qs}=await sb.from('qr_codes').select('id,record_id').eq('owner_id',session.user.id);const m:R={};(qs||[]).forEach((x:R)=>{if(x.record_id)m[x.record_id]=x.id});setRows((data||[]).map((r:R)=>({...r,_u:m[r.id]?qrUrl(m[r.id]):publicUrl(r.id)})))}
 useEffect(()=>{load()},[])
 const shown=rows.filter(r=>(flt==='All'||r.status===flt)&&(r.ref_no+(r.project_name||'')+(r.location_description||'')).toLowerCase().includes(q.toLowerCase()))
 async function del(r:R){if(!confirm('Delete '+r.ref_no+'? Its QR code will stop working.'))return;await sb.from('tbm_records').delete().eq('id',r.id);load()}
 return(<div className="max-w-6xl mx-auto p-4"><div className="flex justify-between items-center my-4 flex-wrap gap-2"><h2 className="text-2xl font-bold">My TBM Records</h2><Link className="btn-gold" to="/tbm/new"><Plus size={16}/>Create New TBM</Link></div>
 <div className="grid grid-cols-2 md:grid-cols-5 gap-3">{[['Total',rows.length],...STATUS.map(s=>[s,rows.filter(r=>r.status===s).length])].map(([l,n])=><div key={l as string} className="card !p-4"><div className="text-xs text-slate-500">{l} TBMs</div><div className="text-3xl font-bold text-gold">{n}</div></div>)}</div>
 <div className="flex gap-2 my-4 flex-wrap"><div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-2.5 text-slate-400" size={16}/><input className="inp !pl-9" placeholder="Search records" value={q} onChange={e=>setQ(e.target.value)}/></div><select className="inp !w-auto" value={flt} onChange={e=>setFlt(e.target.value)}>{['All',...STATUS].map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="space-y-3">{shown.map(r=><div key={r.id} className="card flex flex-wrap gap-3 items-center justify-between"><div><div className="font-bold">{r.ref_no} <span className={`text-xs px-2 py-0.5 rounded-full ${SC[r.status]}`}>{r.status}</span></div><div className="text-sm text-slate-600">{r.project_name||'—'} · RL {r.reduced_level??'—'} m</div></div>
 <div className="flex gap-1 flex-wrap text-xs"><Link className="btn-ghost" to={'/t/'+r.id}><Eye size={14}/>View</Link><Link className="btn-ghost" to={'/tbm/'+r.id+'/edit'}><Pencil size={14}/>Edit</Link><button className="btn-ghost" onClick={()=>dlPng(r)}><Download size={14}/>PNG</button><button className="btn-ghost" onClick={()=>dlSvg(r)}>SVG</button><Link className="btn-ghost" to={'/label/'+r.id}><Printer size={14}/>Label</Link><button className="btn-ghost" onClick={()=>{navigator.clipboard.writeText(publicUrl(r.id));setCopied(r.id);setTimeout(()=>setCopied(''),1500)}}><Link2 size={14}/>{copied===r.id?'Copied':'Copy link'}</button><button className="btn-ghost !text-red-600" onClick={()=>del(r)}><Trash2 size={14}/>Delete</button></div></div>)}
 {!shown.length&&<p className="text-slate-500 text-center py-10">No records yet.</p>}</div></div>)}

const FIELDS:[string,string,string,boolean?][]=[['project_name','Project Name','text'],['location_description','Location Description','text'],['organization','Organization / Company','text'],['established_by','Established By','text'],['date_established','Date Established','date'],['easting','Easting (E) metres','number'],['northing','Northing (N) metres','number'],['reduced_level','Reduced Level (RL) metres','number'],['crs','Horizontal Coordinate Reference System','text'],['vertical_datum','Vertical Datum','text'],['survey_method','Survey Method','text'],['instrument','Survey Instrument Used','text'],['latitude','Latitude (decimal degrees, for map)','number'],['longitude','Longitude (decimal degrees, for map)','number']]

function Form({session}:{session:any}){
 const {id}=useParams();const nav=useNavigate();const [f,setF]=useState<R>({status:'Active'});const [files,setFiles]=useState<R>({});const [err,setErr]=useState('');const [busy,setBusy]=useState(false);const [free,setFree]=useState<R[]>([]);const [qrSel,setQrSel]=useState('');useEffect(()=>{if(!id)sb.from('qr_codes').select('id,code').eq('owner_id',session.user.id).is('record_id',null).order('code').then(({data})=>setFree(data||[]))},[id])
 useEffect(()=>{if(id)sb.from('tbm_records').select('*').eq('id',id).eq('owner_id',session.user.id).single().then(({data,error})=>error?nav('/dashboard'):setF(data))},[id])
 const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value})
 async function up(rid:string,key:string,file:File){const p=`${session.user.id}/${rid}-${key}-${Date.now()}`;const {error}=await sb.storage.from('tbm-photos').upload(p,file,{upsert:true});if(error)throw error;return sb.storage.from('tbm-photos').getPublicUrl(p).data.publicUrl}
 async function save(e:FormEvent){e.preventDefault();setBusy(true);setErr('')
  try{const rid=id||crypto.randomUUID();const row:R={};[...FIELDS.map(x=>x[0]),'description','remarks','status'].forEach(k=>row[k]=f[k]===''||f[k]===undefined?null:f[k])
   if(files.tbm)row.tbm_photo_url=await up(rid,'tbm',files.tbm);if(files.site)row.site_photo_url=await up(rid,'site',files.site)
   const {error}=id?await sb.from('tbm_records').update(row).eq('id',id):await sb.from('tbm_records').insert({...row,id:rid})
   if(error)throw error;if(!id&&qrSel){const q2=await sb.from('qr_codes').update({record_id:rid}).eq('id',qrSel);if(q2.error)throw q2.error};nav('/label/'+rid)}catch(x:any){setErr(x.message);setBusy(false)}}
 return(<form onSubmit={save} className="max-w-3xl mx-auto p-4 space-y-4"><h2 className="text-2xl font-bold">{id?'Edit '+(f.ref_no||'TBM'):'Create New TBM'}</h2>
 {!id&&<p className="text-sm text-slate-500">The TBM reference number is generated automatically when you save.</p>}
 <div className="card grid md:grid-cols-2 gap-3">{FIELDS.map(([k,l,t])=><label key={k} className="text-sm font-medium">{l}<input className="inp mt-1" type={t} step={t==='number'?'any':undefined} value={f[k]??''} onChange={set(k)}/></label>)}
 <label className="text-sm font-medium">TBM Status<select className="inp mt-1" value={f.status} onChange={set('status')}>{STATUS.map(s=><option key={s}>{s}</option>)}</select></label>
 <label className="text-sm font-medium md:col-span-2">Benchmark Description<textarea className="inp mt-1" rows={2} value={f.description??''} onChange={set('description')}/></label>
 <label className="text-sm font-medium md:col-span-2">Remarks / Notes<textarea className="inp mt-1" rows={2} value={f.remarks??''} onChange={set('remarks')}/></label>
 <label className="text-sm font-medium">TBM Photo<input className="inp mt-1" type="file" accept="image/*" onChange={e=>setFiles({...files,tbm:e.target.files?.[0]})}/></label>
 <label className="text-sm font-medium">Site Photo<input className="inp mt-1" type="file" accept="image/*" onChange={e=>setFiles({...files,site:e.target.files?.[0]})}/></label></div>
 {err&&<p className="text-red-600 text-sm">{err}</p>}
 {!id&&<label className="card block text-sm font-medium">Attach a pre-printed QR code (optional)<select className="inp mt-1" value={qrSel} onChange={e=>setQrSel(e.target.value)}><option value="">None (use this record's own QR)</option>{free.map(x=><option key={x.id} value={x.id}>{x.code}</option>)}</select></label>}<div className="flex gap-2"><button disabled={busy} className="btn-gold">{busy?'Saving…':'Save & Generate QR Code'}</button><Link to="/dashboard" className="btn-ghost">Cancel</Link></div></form>)}

function Label({session}:{session:any}){
 const {id}=useParams();const [r,setR]=useState<R|null>(null);const [qr,setQr]=useState('')
 useEffect(()=>{(async()=>{const {data}=await sb.from('tbm_records').select('*').eq('id',id).single();if(!data)return;const {data:q}=await sb.from('qr_codes').select('id').eq('record_id',data.id).maybeSingle();const u=q?qrUrl(q.id):publicUrl(data.id);setR({...data,_u:u});setQr(await QRCode.toDataURL(u,{width:600,margin:4,errorCorrectionLevel:'H'}))})()},[id])
 if(!r)return <p className="p-6">Loading…</p>
 return(<div className="max-w-md mx-auto p-4 text-center"><div className="border-2 border-navy rounded-xl bg-white p-4 inline-block w-72"><div className="flex justify-center"><Logo light={false}/></div><div className="text-xs font-bold tracking-widest mt-1">TEMPORARY BENCHMARK</div><img src={qr} className="mx-auto my-2 w-48 h-48"/><div className="font-bold text-lg">{r.ref_no}</div><div className="text-[10px] tracking-widest font-semibold">SCAN FOR TBM INFORMATION</div></div>
 <p className="noprint text-xs text-slate-500 mt-3 break-all">{r._u}</p>
 <div className="noprint flex gap-2 justify-center mt-3 flex-wrap"><button className="btn-gold" onClick={()=>window.print()}><Printer size={16}/>Print label</button><button className="btn-ghost" onClick={()=>dlPng(r)}>PNG</button><button className="btn-ghost" onClick={()=>dlSvg(r)}>SVG</button><Link className="btn-ghost" to="/dashboard">Dashboard</Link></div></div>)}

function Public(){
 const {id}=useParams();const [r,setR]=useState<R|null|false>(null)
 useEffect(()=>{sb.from('tbm_records').select('*').eq('id',id).maybeSingle().then(({data})=>setR(data||false))},[id])
 if(r===null)return <p className="p-6">Loading…</p>
 if(r===false)return <p className="p-10 text-center">TBM record not found.</p>
 const Card=({l,v}:{l:string,v:any})=><div className="card !p-4"><div className="text-xs text-slate-500">{l}</div><div className="font-semibold break-words">{v||'—'}</div></div>
 return(<div><div className="contour text-white text-center py-10 px-4"><div className="flex justify-center"><Logo/></div><h1 className="text-3xl font-bold mt-3">{r.ref_no}</h1><span className={`inline-block mt-2 text-sm px-3 py-1 rounded-full ${SC[r.status]}`}>{r.status}</span>
 <div className="mt-5 text-slate-300 text-sm">REDUCED LEVEL (RL)</div><div className="text-5xl font-bold text-gold">{r.reduced_level??'—'} <span className="text-xl">m</span></div></div>
 <div className="max-w-3xl mx-auto p-4 space-y-3"><div className="grid grid-cols-2 gap-3"><Card l="Easting (E) m" v={r.easting}/><Card l="Northing (N) m" v={r.northing}/><Card l="Coordinate Reference System" v={r.crs}/><Card l="Vertical Datum" v={r.vertical_datum}/></div>
 <div className="grid md:grid-cols-2 gap-3"><Card l="Project" v={r.project_name}/><Card l="Location" v={r.location_description}/><Card l="Date Established" v={r.date_established}/><Card l="Established By" v={r.established_by}/><Card l="Survey Method" v={r.survey_method}/><Card l="Organization" v={r.organization}/></div>
 <Card l="Benchmark Description" v={r.description}/><Card l="Remarks" v={r.remarks}/>
 {r.latitude!=null&&r.longitude!=null&&(()=>{const la=Number(r.latitude),lo=Number(r.longitude),d=0.003;return <div className="card !p-2"><iframe title="map" className="w-full h-64 rounded-xl" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${lo-d},${la-d},${lo+d},${la+d}&layer=mapnik&marker=${la},${lo}`}/><a className="text-sm underline block mt-2 text-center" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${la},${lo}`}>Open in Google Maps</a></div>})()}
 {(r.tbm_photo_url||r.site_photo_url)&&<div className="grid grid-cols-2 gap-3">{[r.tbm_photo_url,r.site_photo_url].filter(Boolean).map(u=><img key={u} src={u} className="rounded-xl w-full object-cover"/>)}</div>}
 <p className="text-xs text-slate-500 text-center flex items-center justify-center gap-1"><Lock size={12}/>Read-Only Access · Last updated {new Date(r.updated_at).toLocaleDateString()}</p></div></div>)}

function QRGo(){
 const {id}=useParams();const [st,setSt]=useState<any>(null)
 useEffect(()=>{sb.from('qr_codes').select('record_id').eq('id',id).maybeSingle().then(({data})=>setSt(data||false))},[id])
 if(st===null)return <p className="p-6">Loading…</p>
 if(st===false)return <p className="p-10 text-center">QR code not found.</p>
 if(!st.record_id)return <p className="p-10 text-center">This QR code has not been linked to a TBM yet.</p>
 return <Navigate to={'/t/'+st.record_id} replace/>}

function Stock({session}:{session:any}){
 const [rows,setRows]=useState<R[]>([]);const [n,setN]=useState(20);const [img,setImg]=useState<R>({})
 const load=async()=>{const {data}=await sb.from('qr_codes').select('*').eq('owner_id',session.user.id).order('code');setRows(data||[]);const m:R={};for(const x of data||[])m[x.id]=await QRCode.toDataURL(qrUrl(x.id),{width:400,margin:4,errorCorrectionLevel:'H'});setImg(m)}
 useEffect(()=>{load()},[])
 async function gen(){const k=Math.min(Math.max(Number(n)||1,1),100);const {error}=await sb.from('qr_codes').insert(Array.from({length:k},()=>({record_id:null})));if(error)alert(error.message);load()}
 const freeN=rows.filter(x=>!x.record_id).length
 return(<div className="max-w-5xl mx-auto p-4"><div className="noprint"><h2 className="text-2xl font-bold my-3">QR Stock</h2><p className="text-sm text-slate-600">Generate QR labels in bulk, print them once, then attach one to each new TBM when you create it. Only unused labels are printed.</p>
 <div className="flex gap-2 my-3 flex-wrap items-center"><input className="inp !w-24" type="number" min={1} max={100} value={n} onChange={e=>setN(Number(e.target.value))}/><button className="btn-gold" onClick={gen}><Plus size={16}/>Generate QR codes</button><button className="btn-navy" onClick={()=>window.print()} disabled={!freeN}><Printer size={16}/>Print {freeN} unused labels</button></div></div>
 <div className="flex flex-wrap gap-3">{rows.map(x=><div key={x.id} className={'border-2 border-navy rounded-xl bg-white p-2 text-center w-44 '+(x.record_id?'print:hidden opacity-50':'')}><div className="flex justify-center"><Logo light={false}/></div><div className="text-[8px] font-bold tracking-widest">TEMPORARY BENCHMARK</div><img src={img[x.id]} className="mx-auto w-28 h-28"/><div className="font-bold text-sm">{x.code}</div><div className="text-[7px] tracking-widest font-semibold">SCAN FOR TBM INFORMATION</div><div className="noprint text-xs mt-1">{x.record_id?'Used':'Unused'}</div></div>)}</div></div>)}

export default function App(){
 const s=useSession()
 if(!configured)return <div className="p-8 max-w-xl mx-auto card mt-10"><h2 className="font-bold text-xl mb-2">Setup needed</h2><p>Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).</p></div>
 if(s===undefined)return <p className="p-6">Loading…</p>
 const P=(el:JSX.Element)=>s?el:<Navigate to="/login"/>
 return(<><Nav session={s}/><main className="min-h-[70vh]"><Routes>
 <Route path="/" element={<Home session={s}/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/forgot" element={<Auth mode="forgot"/>}/><Route path="/reset" element={<Auth mode="reset"/>}/>
 <Route path="/dashboard" element={P(<Dashboard session={s}/>)}/><Route path="/tbm/new" element={P(<Form session={s}/>)}/><Route path="/tbm/:id/edit" element={P(<Form session={s}/>)}/><Route path="/label/:id" element={P(<Label session={s}/>)}/>
 <Route path="/stock" element={P(<Stock session={s}/>)}/><Route path="/q/:id" element={<QRGo/>}/><Route path="/t/:id" element={<Public/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></main>
 <footer className="contour text-slate-300 text-center text-sm py-5 noprint">Smart TBM QR System | Geomatics Innovation Project</footer></>)}
