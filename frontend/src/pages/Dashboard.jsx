import { useEffect, useState } from 'react'
import { api, getUser, setAuth } from '../api'

function fmtDate(d){ if(!d) return ''; const dt=new Date(d); return dt.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); }
function daysUntil(d){ if(!d) return null; const now=new Date(); now.setHours(0,0,0,0); const t=new Date(d); t.setHours(0,0,0,0); return Math.ceil((t-now)/86400000); }
function dueLabel(d){ const n=daysUntil(d); if(n===null) return ''; if(n<=0) return 'Overdue'; if(n<=2) return `In ${n} Days`; if(n<=7) return 'In 5 Days'; if(n<=14) return 'Next Week'; return fmtDate(d); }

export default function Dashboard(){
  const [data,setData]=useState(null); const [err,setErr]=useState('');
  const [todoModal,setTodoModal]=useState(null); const [profile,setProfile]=useState(null);
  const load=async()=>{ try{ setData(await api('/dashboard')); }catch(e){ setErr(e.message); } };
  useEffect(()=>{ load(); },[]);
  if(err) return <div className="error">{err}</div>;
  if(!data) return <div className="muted">Loading...</div>;
  const u=data.user; const examDays=daysUntil(u.exam_start_date);
  const saveTodo=async(e)=>{ e.preventDefault(); const f=new FormData(e.target); const body={task_name:f.get('task_name'),category:f.get('category'),due_date:f.get('due_date')};
    if(todoModal.id) await api(`/todos/${todoModal.id}`,{method:'PUT',body:JSON.stringify(body)}); else await api('/todos',{method:'POST',body:JSON.stringify(body)});
    setTodoModal(null); load(); };
  const delTodo=async(id)=>{ if(!confirm('Delete this todo?')) return; await api(`/todos/${id}`,{method:'DELETE'}); load(); };
  const toggle=async(id)=>{ await api(`/todos/${id}/toggle`,{method:'PATCH'}); load(); };
  const saveProfile=async(e)=>{ e.preventDefault(); const f=new FormData(e.target); const body={first_name:f.get('first_name'),last_name:f.get('last_name'),nickname:f.get('nickname'),prodi:f.get('prodi'),exam_start_date:f.get('exam_start_date'),email:u.email};
    const updated=await api('/auth/me',{method:'PUT',body:JSON.stringify(body)}); setAuth(localStorage.getItem('token'),updated); setProfile(null); load(); };

  return <>
    <div className="topbar">
      <div className="hello"><h1>Hey, <span>{u.nickname||u.first_name}</span> ✨</h1></div>
      <div className="search"><input placeholder="Search classes, notes, files..." /></div>
      <div className="user-pill" onClick={()=>setProfile(u)} style={{cursor:'pointer'}}><div className="avatar">{(u.first_name?.[0]||'')+(u.last_name?.[0]||'')}</div>{u.first_name} {u.last_name}</div>
    </div>
    <div className="grid-dashboard">
      <div className="stack">
        <div className="card card-pad">
          <div className="card-head"><h3>To-Do List ✅</h3><button className="btn btn-soft" onClick={()=>setTodoModal({})}>Add New+</button></div>
          {data.todos.map(t=><div key={t.id} className={`todo-item ${t.is_completed?'done':''}`}>
            <div className={`check ${t.is_completed?'done':''}`} onClick={()=>toggle(t.id)}>{t.is_completed?'✓':''}</div>
            <span style={{flex:1}}>{t.task_name}</span>
            <button className="icon-btn" onClick={()=>setTodoModal(t)}>Edit</button>
            <button className="icon-btn del" onClick={()=>delTodo(t.id)}>Del</button>
          </div>)}
          {!data.todos.length && <div className="empty">No todos yet.</div>}
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Today's Schedule 📅</h3><span className="muted">View Week</span></div>
          {data.schedules.slice(0,3).map(s=><div key={s.id} className="schedule-item">
            <div style={{display:'flex',gap:14}}><div className="time">{s.time_start?.slice(0,5)} AM</div><div><div style={{fontWeight:600}}>{s.course}</div><div className="muted">{s.room}</div></div></div>
          </div>)}
          {!data.schedules.length && <div className="empty">No schedule.</div>}
        </div>
        <div className="card card-pad">
          <div className="card-head"><h3>Group Projects</h3><span className="muted">See All</span></div>
          <div className="projects-grid">
            {data.projects.slice(0,6).map(p=><div key={p.id} className="project-mini">
              <h4>{p.title}</h4><div className="meta">📅 {fmtDate(p.due_date)} {p.description}</div>
              <div className="member-names">{p.members?.map(m=>m.nickname).join(' ')}</div>
              <div className="muted" style={{marginTop:6,fontSize:12}}>{p.lecturer}</div>
            </div>)}
          </div>
        </div>
      </div>
      <div className="stack">
        <div className="card countdown"><div className="muted" style={{fontWeight:700}}>COUNTDOWN EXAM</div><div className="days">{examDays!=null?`${examDays} Days`:'-'}</div><div className="fire">🔥</div></div>
        <div className="card card-pad">
          <div className="card-head"><h3>Due Soon 📝</h3><span className="muted">See All</span></div>
          {data.assignments.map(a=><div key={a.id} className="due-item"><div><div style={{fontWeight:600}}>{a.course}</div><div className="muted">{a.title}</div></div><div style={{textAlign:'right'}}><span className="badge">Groups</span><div className="muted" style={{marginTop:4}}>{dueLabel(a.due_date)}</div></div></div>)}
          {!data.assignments.length && <div className="empty">No upcoming assignments.</div>}
        </div>
      </div>
    </div>

    {todoModal && <div className="modal-bg" onClick={()=>setTodoModal(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={saveTodo}>
      <h3>{todoModal.id?'Edit To-Do':'Add New To-Do'} <button type="button" className="close" onClick={()=>setTodoModal(null)}>×</button></h3>
      <div className="field"><label>Task Name</label><input name="task_name" defaultValue={todoModal.task_name||''} required /></div>
      <div className="field"><label>Due Date</label><input type="date" name="due_date" defaultValue={todoModal.due_date?.slice(0,10)||''} /></div>
      <div className="field"><label>Category</label><select name="category" defaultValue={todoModal.category||'Personal'}><option>Personal</option><option>Groups</option></select></div>
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={()=>setTodoModal(null)}>Cancel</button><button className="btn btn-primary">{todoModal.id?'Save Changes':'Add Task'}</button></div>
    </form></div>}

    {profile && <div className="modal-bg" onClick={()=>setProfile(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={saveProfile}>
      <h3>Edit Profile <button type="button" className="close" onClick={()=>setProfile(null)}>×</button></h3>
      <div className="two-col">
        <div className="field"><label>First Name</label><input name="first_name" defaultValue={u.first_name||''} /></div>
        <div className="field"><label>Last Name</label><input name="last_name" defaultValue={u.last_name||''} /></div>
      </div>
      <div className="field"><label>Nickname</label><input name="nickname" defaultValue={u.nickname||''} /></div>
      <div className="field"><label>University Email</label><input value={u.email} disabled /></div>
      <div className="two-col">
        <div className="field"><label>Program Studi</label><input name="prodi" defaultValue={u.prodi||''} /></div>
        <div className="field"><label>Exam Start Date</label><input type="date" name="exam_start_date" defaultValue={u.exam_start_date?.slice(0,10)||''} /></div>
      </div>
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={()=>setProfile(null)}>Cancel</button><button className="btn btn-primary">Save Changes</button></div>
    </form></div>}
  </>
}
