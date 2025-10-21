'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [message, setMessage] = useState('')

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setMessage('')
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/dashboard')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else setMessage('Vérifie ton email / Check your email to confirm.')
    }
  }

  const handleReset = async () => {
    if (!email) { setError('Entrez votre email / Enter your email'); return }
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) setError(error.message)
    else setMessage('Lien de réinitialisation envoyé / Reset link sent.')
  }

  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#f3f4f6'}}>
      <div style={{width:380,background:'#fff',padding:24,borderRadius:12,boxShadow:'0 6px 18px rgba(0,0,0,0.06)'}}>
        <h1 style={{fontSize:20,fontWeight:700,textAlign:'center',marginBottom:12}}>BudgetChek</h1>
        <form onSubmit={handleAuth} style={{display:'flex',flexDirection:'column',gap:10}}>
          <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" placeholder="Mot de passe / Password" value={password} onChange={e=>setPassword(e.target.value)} />
          {error && <div style={{color:'red'}}>{error}</div>}
          {message && <div style={{color:'green'}}>{message}</div>}
          <button type="submit" style={{background:'#2563eb',color:'#fff',padding:8,borderRadius:8}}> {isLogin ? 'Se connecter / Sign in' : 'S'inscrire / Sign up'}</button>
        </form>
        <div style={{marginTop:10,display:'flex',justifyContent:'space-between'}}>
          <button onClick={()=>setIsLogin(!isLogin)} style={{background:'none',border:'none',color:'#2563eb'}}>{isLogin ? "Créer un compte" : 'Déjà un compte ?'}</button>
          <button onClick={handleReset} style={{background:'none',border:'none',color:'#666'}}>Mot de passe oublié</button>
        </div>
      </div>
    </div>
  )
}
