import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAuth } from '../api'

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = useState({ first_name:'', last_name:'', email:'', password:'', confirm:'' })
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (form.password !== form.confirm) return setErr('Passwords do not match')
    try {
      const d = await api('/auth/register', { method:'POST', body: JSON.stringify({ ...form, nickname: form.first_name }) })
      setAuth(d.token, d.user); nav('/')
    } catch (e) { setErr(e.message) }
  }
  const set = k => e => setForm({ ...form, [k]: e.target.value })
  return <div className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="brand">TASKMATE EDU</div><div className="auth-sub">Create your account</div>
    <div className="field"><label>First Name</label><input value={form.first_name} onChange={set('first_name')} required /></div>
    <div className="field"><label>Last Name</label><input value={form.last_name} onChange={set('last_name')} required /></div>
    <div className="field"><label>Email</label><input type="email" value={form.email} onChange={set('email')} required /></div>
    <div className="field"><label>Password</label><input type="password" value={form.password} onChange={set('password')} required /></div>
    <div className="field"><label>Re-Enter Password</label><input type="password" value={form.confirm} onChange={set('confirm')} required /></div>
    {err && <div className="error">{err}</div>}
    <button className="btn btn-primary" style={{width:'100%'}}>Register</button>
    <p className="muted" style={{marginTop:18}}>Already have an account? <Link className="link" to="/login">Sign in</Link></p>
  </form></div>
}
