const ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID
const redirect = () => location.origin + '/'
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')
const read = () => JSON.parse(localStorage.getItem('sp') || 'null')
export async function login(){
  const v = b64(crypto.getRandomValues(new Uint8Array(48)))
  sessionStorage.setItem('v',v)
  const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))
  location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id:ID, response_type:'code', redirect_uri:redirect(), code_challenge_method:'S256', code_challenge:challenge, scope:'streaming user-read-email user-read-private user-modify-playback-state' })
}
async function exchange(params){
  const r = await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({client_id:ID,...params})})
  if(!r.ok){ localStorage.removeItem('sp'); return null }
  const j = await r.json()
  const t = { access:j.access_token, refresh:j.refresh_token || params.refresh_token, exp:Date.now()+(j.expires_in-60)*1000 }
  localStorage.setItem('sp',JSON.stringify(t)); return t.access
}
let pending
export function token(){
  return pending ||= (async()=>{
    const code = new URLSearchParams(location.search).get('code')
    if(code){ history.replaceState({},'','/'); return exchange({grant_type:'authorization_code',code,redirect_uri:redirect(),code_verifier:sessionStorage.getItem('v')}) }
    const t = read(); if(!t) return null
    return Date.now()<t.exp ? t.access : exchange({grant_type:'refresh_token',refresh_token:t.refresh})
  })().finally(()=>pending=null)
}
export async function api(path, opts={}){
  const t = await token(); if(!t) throw new Error('Connect with Spotify first.')
  const r = await fetch('https://api.spotify.com/v1'+path,{...opts,headers:{Authorization:'Bearer '+t}})
  if(!r.ok) throw new Error(r.status===403?'This account is not on the app’s allowed user list.':'Spotify error '+r.status)
  return r.status===200 && opts.method!=='PUT' ? r.json() : null
}
