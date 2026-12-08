import { useEffect, useState } from 'react'
import { addDoc, collection, doc, increment, serverTimestamp, setDoc } from 'firebase/firestore'
import { Lock, Search } from 'lucide-react'
import { auth, db, useConfig, isOpen, ensureUser, COLORS } from './lib'
import { api, login } from './spotify'
import Player from './Player'
function Timer(){
  const [s,set]=useState({left:1500,on:false,rest:false})
  useEffect(()=>{ if(!s.on) return; const t=setInterval(()=>set(v=>v.left>1?{...v,left:v.left-1}:{on:true,rest:!v.rest,left:v.rest?1500:300}),1000); return ()=>clearInterval(t)},[s.on])
  return <button className="box" onClick={()=>set({...s,on:!s.on})}>{s.rest?'Break':'Focus'} {Math.floor(s.left/60)}:{String(s.left%60).padStart(2,'0')} {s.on?'⏸':'▶'}</button>
}
export default function Student(){
  const c=useConfig()
  const [q,setQ]=useState(''), [list,setList]=useState([]), [track,setTrack]=useState(null), [msg,setMsg]=useState(''), [req,setReq]=useState(null), [floats,setFloats]=useState([])
  const open = c && isOpen(c)
  useEffect(()=>{
    if(!open){ setTrack(null); return }
    const beat=()=>ensureUser().then(()=>setDoc(doc(db,'presence',auth.currentUser.uid),{at:serverTimestamp()})).catch(()=>{})
    beat(); const t=setInterval(beat,30000); return ()=>clearInterval(t)
  },[open])
  useEffect(()=>{
    if(!q.trim()){ setList([]); return }
    let stale=false
    const t=setTimeout(()=>api('/search?type=track&limit=10&q='+encodeURIComponent(q)).then(r=>{if(!stale){setList(r.tracks.items);setMsg('')}}).catch(e=>setMsg(e.message)),400)
    return ()=>{stale=true;clearTimeout(t)}
  },[q])
  if(!c) return <p className="p-8">Loading…</p>
  if(!open) return <main className="min-h-screen grid place-content-center text-center gap-4 p-6"><Lock className="mx-auto" size={48}/><h1 className="text-2xl">{c.lock}</h1></main>
  const play=t=>{ setTrack(t); ensureUser().then(()=>setDoc(doc(db,'plays',t.id),{name:t.name,count:increment(1)},{merge:true})).catch(()=>{}) }
  const react=e=>{ const id=Math.random(); setFloats(f=>[...f,{id,e,x:10+Math.random()*80}]); setTimeout(()=>setFloats(f=>f.filter(i=>i.id!==id)),2000) }
  const send=async()=>{ if(!req.trim()) return; try{ await ensureUser(); await addDoc(collection(db,'requests'),{text:req.trim().slice(0,100),at:serverTimestamp()}); setReq(null); setMsg('Request sent') }catch{ setMsg('Request not sent. Try again.') } }
  return <div style={{'--ac':COLORS[c.theme]}} className="max-w-3xl mx-auto p-4 pb-32 space-y-4">
    {c.banner && <div className="btn text-center">{c.banner}</div>}
    <header className="flex justify-between items-center"><h1 className="text-3xl font-black">Study Beats</h1><button className="btn" onClick={login}>Connect with Spotify</button></header>
    <label className="flex gap-2 items-center"><Search/><input className="in" placeholder="Search songs, e.g. Akh Lad Jaave" value={q} onChange={e=>setQ(e.target.value)}/></label>
    {msg && <p role="status">{msg}</p>}
    {list.filter(t=>!c.safe||!t.explicit).map(t=><button key={t.id} onClick={()=>play(t)} className="box w-full flex gap-3 text-left">
      <img src={t.album.images.at(-1)?.url} alt="" className="w-12 h-12"/><span>{t.name}<br/><small>{t.artists.map(a=>a.name).join(', ')}</small></span></button>)}
    {c.playlists.map(id=><iframe key={id} title="Featured playlist" className="w-full" height="352" src={'https://open.spotify.com/embed/playlist/'+id}/>)}
    <div className="flex flex-wrap gap-2"><Timer/>{['🔥','❤️','🎵'].map(e=><button key={e} className="box" onClick={()=>react(e)}>{e}</button>)}<button className="btn" onClick={()=>setReq('')}>Request a song</button></div>
    {req!==null && <div className="fixed inset-0 bg-black/70 grid place-items-center p-4 z-10"><div className="box w-full max-w-sm space-y-3"><input autoFocus className="in" maxLength={100} placeholder="Song name" value={req} onChange={e=>setReq(e.target.value)}/><button className="btn" onClick={send}>Send request</button> <button onClick={()=>setReq(null)}>Cancel</button></div></div>}
    {floats.map(f=><span key={f.id} className="float" style={{left:f.x+'%'}}>{f.e}</span>)}
    <Player track={track}/>
  </div>
}
