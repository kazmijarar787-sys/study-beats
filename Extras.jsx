import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, ensureUser, useConfig, isOpen, COLORS } from './lib'

const songs = import.meta.glob('./songs/*.mp3', { eager: true, query: '?url', import: 'default' })
const onlyOne = e => document.querySelectorAll('audio').forEach(a => { if (a !== e.target) a.pause() })
const saved = () => { try { return localStorage.getItem('myname') || '' } catch { return '' } }

function Panel() {
  const [name, setName] = useState(saved)
  const [text, setText] = useState(saved)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!name) return
    const beat = () => ensureUser()
      .then(() => setDoc(doc(db, 'names', auth.currentUser.uid), { name, at: serverTimestamp() }))
      .then(() => setMsg('Naam save ho gaya'))
      .catch(() => setMsg('Naam save nahi hua'))
    beat()
    const t = setInterval(beat, 30000)
    return () => clearInterval(t)
  }, [name])

  const save = () => {
    const n = text.trim().slice(0, 20)
    if (!n) return
    try { localStorage.setItem('myname', n) } catch {}
    setName(n)
  }

  return (
    <>
      <section className="box space-y-2">
        <h2 className="font-bold">Tumhara naam (sirf owner ko dikhega)</h2>
        <input className="in" maxLength={20} placeholder="Sirf pehla naam" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn" onClick={save}>Save</button>
        <p>{msg}</p>
      </section>
      <section className="box space-y-3">
        <h2 className="font-bold">School Library</h2>
        {Object.keys(songs).length === 0 && <p>Abhi koi gaana nahi hai.</p>}
        {Object.entries(songs).map(([path, url]) => (
          <div key={path}>
            <p>{path.replace('./songs/', '').replace('.mp3', '')}</p>
            <audio className="w-full" controls preload="none" src={url} onPlay={onlyOne} />
          </div>
        ))}
      </section>
    </>
  )
}

export function StudentExtras() {
  const c = useConfig()
  if (!c || !isOpen(c)) return null
  return <div style={{ '--ac': COLORS[c.theme] }} className="max-w-3xl mx-auto p-4 space-y-4"><Panel /></div>
}

export function OwnerNames() {
  const [owner, setOwner] = useState(false)
  const [list, setList] = useState([])
  const [, tick] = useState(0)
  useEffect(() => onAuthStateChanged(auth, u => setOwner(!!u && !u.isAnonymous)), [])
  useEffect(() => {
    if (!owner) return
    const stop = onSnapshot(collection(db, 'names'), s => setList(s.docs.map(d => ({ id: d.id, ...d.data() }))))
    const t = setInterval(() => tick(n => n + 1), 10000)
    return () => { stop(); clearInterval(t) }
  }, [owner])
  if (!owner) return null
  const online = list.filter(s => Date.now() - (s.at?.toMillis() || Date.now()) < 70000)
  return (
    <div className="max-w-2xl mx-auto p-4">
      <section className="box">
        <h2 className="font-bold">Online students ({online.length} naam)</h2>
        {online.map(s => <p key={s.id}>{s.name}</p>)}
      </section>
    </div>
  )
}
