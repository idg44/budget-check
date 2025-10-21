'use client'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ProfilePage(){
  const router = useRouter()
  useEffect(()=>{ (async ()=>{
    const { data } = await supabase.auth.getUser()
    if(!data.user) router.push('/')
  })() },[router])

  const handleLogout = async ()=>{ await supabase.auth.signOut(); router.push('/') }
  return (
    <div style={{padding:24}}>
      <h1>Profil</h1>
      <button onClick={handleLogout}>Se déconnecter</button>
      <p>Modifier email / mot de passe via Supabase Auth (dashboard) - ou à implémenter</p>
    </div>
  )
}
