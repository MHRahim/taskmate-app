import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAuth } from '../api'

export default function Login() {
  const nav = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try { const d = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) }); setAuth(d.token, d.user); nav('/') }
    catch (e) { setErr(e.message || 'Incorrect Password or Email, please try again!') }
  }
  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="brand">TASKMATE EDU</div><div className="auth-sub">Welcome back!</div>
    <div className="field"><label>Email</label><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
    <div className="field"><label>Password</label><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
    {err && <div className="error">{err}</div>}
    <div className="row-between"><label><input type="checkbox" /> Remember me</label><span className="link">Forgot password?</span></div>
    <button className="btn btn-primary" style={{width:'100%'}}>Login</button>
    <p className="muted" style={{marginTop:18}}>Don't have an account? <Link className="link" to="/register">Sign up</Link></p>
  </form></div>
}
