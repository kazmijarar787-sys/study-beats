import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore, doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
const e = import.meta.env
const app = initializeApp({ apiKey:e.VITE_FB_API_KEY, authDomain:e.VITE_FB_AUTH_DOMAIN, projectId:e.VITE_FB_PROJECT_ID, appId:e.VITE_FB_APP_ID })
export const auth = getAuth(app), db = getFirestore(app)
export const configRef = doc(db,'site','config')
export const COLORS = { green:'#1db954', purple:'#b388ff', blue:'#4cc2ff', red:'#ff5c6c' }
export const defaults = { active:true, schedule:false, open:'17:00', close:'20:00', tz:'Asia/Kolkata', lock:'The music room is closed right now.', safe:true, playlists:[], banner:'', theme:'green' }
export async function ensureUser(){ await auth.authStateReady(); if(!auth.currentUser) await signInAnonymously(auth) }
export function useConfig(){
  const [c,set] = useState(null), [,tick] = useState(0)
  useEffect(()=>onSnapshot(configRef, s=>set({...defaults,...s.data()}), ()=>set({...defaults,active:false,lock:'Cannot reach the server.'})),[])
  useEffect(()=>{const t=setInterval(()=>tick(n=>n+1),5000); return ()=>clearInterval(t)},[])
  return c
}
export function isOpen(c){
  if(!c.active) return false
  if(!c.schedule) return true
  const now = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:c.tz}).format(new Date())
  return c.open <= c.close ? now>=c.open && now<c.close : now>=c.open || now<c.close
}
