import { useEffect, useRef, useState } from 'react'
import { api, token } from './spotify'
export default function Player({ track }){
  const [device,setDevice] = useState(null), [embed,setEmbed] = useState(false)
  const player = useRef()
  useEffect(()=>{
    let dead=false
    const start = async()=>{
      if(!(await token())) return setEmbed(true)
      if(dead) return
      const p = new window.Spotify.Player({name:'Study Beats',getOAuthToken:cb=>token().then(cb)})
      p.addListener('ready',({device_id})=>setDevice(device_id))
      for(const n of ['account_error','initialization_error','authentication_error']) p.addListener(n,()=>setEmbed(true))
      p.connect(); player.current=p
    }
    if(window.Spotify) start()
    else { window.onSpotifyWebPlaybackSDKReady=start; const s=document.createElement('script'); s.src='https://sdk.scdn.co/spotify-player.js'; document.body.append(s) }
    return ()=>{ dead=true; player.current?.pause(); player.current?.disconnect() }
  },[])
  useEffect(()=>{
    if(track && device && !embed) api('/me/player/play?device_id='+device,{method:'PUT',body:JSON.stringify({uris:[track.uri]})}).catch(()=>setEmbed(true))
  },[track,device,embed])
  if(!track) return null
  return <div className="fixed bottom-0 inset-x-0 p-3 bg-black">
    {embed || !device
      ? <iframe title="Spotify player" className="w-full" height="80" allow="autoplay; encrypted-media" src={'https://open.spotify.com/embed/track/'+track.id}/>
      : <div className="flex justify-between items-center gap-3"><span className="truncate">{track.name}</span><button className="btn" onClick={()=>player.current.togglePlay()}>Play / pause</button></div>}
  </div>
}
