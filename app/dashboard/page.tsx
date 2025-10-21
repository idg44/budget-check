'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { PieChart, Pie, Cell } from 'recharts'

export default function DashboardPage(){
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [budget, setBudget] = useState<number>(0)
  const [expenses, setExpenses] = useState<any[]>([])
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')

  useEffect(()=>{ (async ()=>{
    const { data } = await supabase.auth.getUser()
    if(!data.user) { router.push('/'); return }
    setUser(data.user)
    fetchData(data.user.id)
  })() },[router])

  async function fetchData(uid?: string){
    const { data: b } = await supabase.from('budgets').select('*').eq('user_id', uid).order('created_at',{ascending:false}).limit(1)
    if(b && b.length) setBudget(Number(b[0].max_amount))
    const { data: ex } = await supabase.from('expenses').select('*').eq('user_id', uid).order('created_at',{ascending:false})
    setExpenses(ex || [])
  }

  async function addExpense(e: React.FormEvent){
    e.preventDefault()
    if(!amount||!category) return
    const { error } = await supabase.from('expenses').insert([{ amount: Number(amount), category, date: new Date(), user_id: user.id }])
    if(error) alert(error.message)
    else { setAmount(''); setCategory(''); fetchData(user.id) }
  }

  const total = expenses.reduce((s, x)=> s + Number(x.amount), 0)
  const remaining = budget - total
  const data = [{name:'Dépenses', value: total},{name:'Restant', value: Math.max(0, remaining)}]
  const COLORS = ['#ef4444','#10b981']

  return (
    <div style={{padding:24}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h1>Tableau de bord</h1><div>{user?.email}</div></header>
      <section style={{marginTop:16,display:'grid',gridTemplateColumns:'1fr 320px',gap:20}}>
        <div style={{background:'#fff',padding:16,borderRadius:10,boxShadow:'0 6px 18px rgba(0,0,0,0.04)'}}>
          <h2>Budget mensuel</h2>
          <div>Montant maximal: {budget} €</div>
          <div style={{marginTop:12,width:'100%',height:24,background:'#e6eef8',borderRadius:8,overflow:'hidden'}}>
            <div style={{width: `${budget? Math.min(100, Math.round((total/budget)*100)) : 0}%`, height:'100%', background:'#3b82f6', textAlign:'center', color:'#fff'}}>{budget? Math.round((total/budget)*100):0}% utilisé</div>
          </div>
          <div style={{marginTop:8}}>Solde restant: {remaining} €</div>

          <form onSubmit={addExpense} style={{display:'flex',gap:8,marginTop:12}}>
            <input placeholder="Montant" value={amount} onChange={e=>setAmount(e.target.value)} />
            <input placeholder="Catégorie" value={category} onChange={e=>setCategory(e.target.value)} />
            <button type="submit">Ajouter</button>
          </form>

          <h3 style={{marginTop:12}}>Historique</h3>
          <ul>{expenses.map(e=> <li key={e.id} style={{display:'flex',justifyContent:'space-between'}}>{e.category}<span>{e.amount} €</span></li>)}</ul>
        </div>

        <aside style={{background:'#fff',padding:16,borderRadius:10,boxShadow:'0 6px 18px rgba(0,0,0,0.04)'}}>
          <h3>Graphique</h3>
          <PieChart width={260} height={200}><Pie data={data} dataKey="value" cx="50%" cy="50%" outerRadius={60} label>
            {data.map((entry,idx)=>(<Cell key={idx} fill={COLORS[idx%COLORS.length]} />))}
          </Pie></PieChart>
          <div style={{marginTop:12}}><a href="/history">Voir l'historique</a></div>
        </aside>
      </section>
    </div>
  )
}
