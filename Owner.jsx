import { useEffect, useState } from 'react'
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth'
import { collection, deleteDoc, limit, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { auth, db, configRef, useConfig, isOpen, COLORS } from './lib'
function Dashboard(){
  const c=useConfig()
  const [reqs,setReqs]=useState([]), [top,setTop]=useState([]), [seen,setSeen]=useState([]), [url,setUrl]=useState(''), [,tick]=useState(0)
  useEffect(()=>{
    const subs=[
      onSnapshot(query(collection(db,'requests'),orderBy('at','desc')),s=>setReqs(s.docs)),
      onSnapshot(query(collection(db,'plays'),orderBy('count','desc'),limit(5)),s=>setTop(s.docs)),
      onSnapshot(collection(db,'presence'),s=>setSeen(s.docs.map(d=>d.data().at?.toMillis()||Date.now())))]
    const t=setInterval(()=>tick(n=>n+1),10000)
    return ()=>{subs.forEach(u=>u());clearInterval(t)}
  },[])
  if(!c) return null
  const save=p=>setDoc(configRef,p,{merge:true}).catch(e=>alert(e.message))
  const pin=()=>{ const id=url.match(/playlist[/:]([A-Za-z0-9]+)/)?.[1]; if(!id) return alert('Paste a Spotify playlist link.'); save({playlists:[...new Set([...c.playlists,id])]}); setUrl('') }
  const text=(k,label)=><label className="block">{label}<input key={c[k]} className="in" defaultValue={c[k]} onBlur={e=>save({[k]:e.target.value})}/></label>
  const check=(k,label)=><label className="block"><input type="checkbox" checked={c[k]} onChange={e=>save({[k]:e.target.checked,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})}/> {label}</label>
  return <main className="max-w-2xl mx-auto p-4 space-y-4">
    <button onClick={()=>save({active:!c.active})} className={'w-full py-8 rounded-xl text-2xl font-bold '+(c.active?'bg-green-600':'bg-red-600')}>{c.active?'Switch on. Tap to lock the site':'Switch off. Tap to unlock the site'}</button>
    <p>Students see: {isOpen(c)?'online':'locked'}. Online now: {seen.filter(t=>Date.now()-t<70000).length}</p>
    <section className="box space-y-2">{check('schedule','Use daily schedule')}
      <div className="flex gap-2">{['open','close'].map(k=><input key={k} type="time" aria-label={k+' time'} className="in" value={c[k]} onChange={e=>save({[k]:e.target.value})}/>)}</div>
      <small>Time zone: {c.tz}</small>{check('safe','Hide explicit songs in search')}{text('lock','Lock message')}{text('banner','Announcement (empty hides it)')}
      <select className="in" aria-label="Theme" value={c.theme} onChange={e=>save({theme:e.target.value})}>{Object.keys(COLORS).map(k=><option key={k}>{k}</option>)}</select></section>
    <section className="box space-y-2"><h2>Featured playlists</h2><input className="in" placeholder="Playlist link" value={url} onChange={e=>setUrl(e.target.value)}/><button className="btn" onClick={pin}>Pin playlist</button>
      {c.playlists.map(id=><p key={id}>{id} <button onClick={()=>save({playlists:c.playlists.filter(x=>x!==id)})}>Remove</button></p>)}</section>
    <section className="box"><h2>Song requests</h2>{reqs.length?reqs.map(r=><p key={r.id}>{r.data().text} <button className="underline" onClick={()=>deleteDoc(r.ref)}>Clear</button></p>):<p>No requests yet.</p>}</section>
    <section className="box"><h2>Top 5 played</h2>{top.map(d=><p key={d.id}>{d.data().name}: {d.data().count}</p>)}</section>
  </main>
}
export default function Owner(){
  const [user,setUser]=useState(null), [f,setF]=useState({email:'',pw:''}), [err,setErr]=useState('')
  useEffect(()=>onAuthStateChanged(auth,setUser),[])
  if(user && !user.isAnonymous) return <Dashboard/>
  const go=e=>{e.preventDefault(); signInWithEmailAndPassword(auth,f.email,f.pw).catch(()=>setErr('Wrong email or password.'))}
  return <form onSubmit={go} className="max-w-xs mx-auto mt-24 space-y-3 p-4">
    <input className="in" type="email" placeholder="Owner email" onChange={e=>setF({...f,email:e.target.value})}/>
    <input className="in" type="password" placeholder="Password" onChange={e=>setF({...f,pw:e.target.value})}/>
    <button className="btn">Sign in</button><p role="alert">{err}</p></form>
}
