import { useEffect, useState } from 'react'
import { useConfig, isOpen, COLORS } from './lib'

function useSaved(key, start) {
  const [v, set] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? start } catch { return start }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  return [v, set]
}
const day = (back = 0) => new Date(Date.now() - back * 86400000).toLocaleDateString('en-CA')
const lines = ['Chhota step bhi step hai.', 'Aaj ki mehnat kal kaam aayegi.', 'Pehle 10 minute shuru karo.', 'Galti se hi seekhte hain.', 'Thoda roz, bahut saara saal mein.']
const stopMusic = () => {
  document.querySelectorAll('iframe').forEach(f => { f.src = f.src })
  document.querySelectorAll('audio').forEach(a => a.pause())
}

function Panel() {
  const [todos, setTodos] = useSaved('todos', [])
  const [text, setText] = useState('')
  const [notes, setNotes] = useSaved('notes', '')
  const [mins, setMins] = useSaved('mins', 25)
  const [left, setLeft] = useState(0)
  const [sleep, setSleep] = useState(0)
  const [study, setStudy] = useSaved('study', { day: '', secs: 0, last: '', streak: 0 })
  const [exam, setExam] = useSaved('exam', '')
  const [calc, setCalc] = useState('')
  const [answer, setAnswer] = useState('')

  useEffect(() => {
    if (!left) return
    const t = setTimeout(() => {
      setLeft(left - 1)
      setStudy(s => {
        const today = day()
        const secs = (s.day === today ? s.secs : 0) + 1
        let { last, streak } = s
        if (secs >= 60 && last !== today) {
          streak = last === day(1) ? streak + 1 : 1
          last = today
        }
        return { day: today, secs, last, streak }
      })
    }, 1000)
    return () => clearTimeout(t)
  }, [left])

  useEffect(() => {
    if (!sleep) return
    const t = setTimeout(() => { stopMusic(); setSleep(0) }, sleep * 60000)
    return () => clearTimeout(t)
  }, [sleep])

  const add = () => {
    if (!text.trim()) return
    setTodos([...todos, { id: Date.now(), text, done: false }])
    setText('')
  }
  const solve = () => {
    try {
      if (!/^[0-9+\-*/(). ]+$/.test(calc)) throw 0
      setAnswer(String(Function('return ' + calc)()))
    } catch { setAnswer('Sahi sum likho, jaise 12*4') }
  }
  const streak = study.last === day() || study.last === day(1) ? study.streak : 0
  const todaySecs = study.day === day() ? study.secs : 0
  const daysLeft = exam ? Math.round((new Date(exam) - new Date(day())) / 86400000) : null

  return (
    <>
      <p className="box text-center">{lines[new Date().getDate() % lines.length]}</p>
      <p className="box">🔥 Streak: {streak} din. Aaj padhai: {Math.floor(todaySecs / 60)} minute</p>

      <section className="box space-y-2">
        <h2 className="font-bold">Study timer</h2>
        <input className="in" type="number" min="1" max="180" aria-label="Minutes" value={mins} onChange={e => setMins(e.target.value)} />
        <p className="text-3xl">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
        <button className="btn" onClick={() => setLeft(left ? 0 : Math.min(180, Math.max(1, Math.floor(mins) || 25)) * 60)}>{left ? 'Stop' : 'Start'}</button>
      </section>

      <section className="box space-y-2">
        <h2 className="font-bold">Sleep timer</h2>
        <select className="in" aria-label="Sleep timer" value={sleep} onChange={e => setSleep(Number(e.target.value))}>
          <option value="0">Off</option>
          {[15, 30, 60].map(m => <option key={m} value={m}>{m} minute baad music band</option>)}
        </select>
      </section>

      <section className="box space-y-2">
        <h2 className="font-bold">To-do list</h2>
        <input className="in" placeholder="Naya kaam" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
        <button className="btn" onClick={add}>Add</button>
        {todos.map(t => (
          <div key={t.id} className="flex justify-between">
            <label className={t.done ? 'line-through' : ''}>
              <input type="checkbox" checked={t.done} onChange={() => setTodos(todos.map(x => x.id === t.id ? { ...x, done: !x.done } : x))} /> {t.text}
            </label>
            <button onClick={() => setTodos(todos.filter(x => x.id !== t.id))}>✕</button>
          </div>
        ))}
      </section>

      <section className="box space-y-2">
        <h2 className="font-bold">Notes</h2>
        <textarea className="in" rows="5" value={notes} onChange={e => setNotes(e.target.value)} />
      </section>

      <section className="box space-y-2">
        <h2 className="font-bold">Exam countdown</h2>
        <input className="in" type="date" aria-label="Exam date" value={exam} onChange={e => setExam(e.target.value)} />
        {daysLeft !== null && <p>{daysLeft > 0 ? daysLeft + ' din baaki' : daysLeft === 0 ? 'Exam aaj hai. All the best!' : 'Ye date nikal chuki hai'}</p>}
      </section>

      <section className="box space-y-2">
        <h2 className="font-bold">Calculator</h2>
        <input className="in" placeholder="12*4+3" value={calc} onChange={e => setCalc(e.target.value)} onKeyDown={e => e.key === 'Enter' && solve()} />
        <button className="btn" onClick={solve}>Solve</button>
        <p>{answer}</p>
      </section>
    </>
  )
}

export default function Tools() {
  const c = useConfig()
  if (!c || !isOpen(c)) return null
  return <div style={{ '--ac': COLORS[c.theme] }} className="max-w-3xl mx-auto p-4 pb-32 space-y-4"><Panel /></div>
}
