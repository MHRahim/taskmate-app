import { useEffect, useState } from 'react'
import { api } from '../api'

function fmt(d){ if(!d) return ''; return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); }
function dueIn(d){ const n=Math.ceil((new Date(d)-new Date())/86400000); if(n<=0) return 'Overdue'; if(n===1) return 'Due in 1 day'; if(n<7) return `Due in ${n} days`; if(n<14) return 'Due in 1 week'; return `Due in ${Math.floor(n/7)} weeks`; }

export default function Assignments(){
  const [items,setItems]=useState([]); const [tab,setTab]=useState('all'); const [modal,setModal]=useState(null); const [view,setView]=useState(null);
  const load=async()=>{ const q=tab==='completed'?'?status=completed':''; setItems(await api(`/assignments${q}`)); };
  useEffect(()=>{ load(); },[tab]);
  const save=async(e)=>{ e.preventDefault(); const f=new FormData(e.target); const body={course:f.get('course'),title:f.get('title'),due_date:f.get('due_date'),notes:f.get('notes'),status:f.get('status')||'pending'};
    if(modal.id) await api(`/assignments/${modal.id}`,{method:'PUT',body:JSON.stringify(body)}); else await api('/assignments',{method:'POST',body:JSON.stringify(body)});
    setModal(null); load(); };
  const del=async(id)=>{ if(!confirm('Delete this assignment?')) return; await api(`/assignments/${id}`,{method:'DELETE'}); load(); };
  const markDone=async(a)=>{ await api(`/assignments/${a.id}`,{method:'PUT',body:JSON.stringify({...a,status:a.status==='completed'?'pending':'completed'})}); load(); };
  return <>
    <div className="page-head"><h2>Assignments</h2><button className="btn btn-primary" onClick={()=>setModal({status:'pending'})}>Create New Assignment</button></div>
    <div className="tabs">
      <button className={`tab ${tab==='all'?'active':''}`} onClick={()=>setTab('all')}>All</button>
      <button className={`tab ${tab==='completed'?'active':''}`} onClick={()=>setTab('completed')}>Completed</button>
    </div>
    <div className="assign-grid">
      {items.map(a=><div key={a.id} className="assign-card" onClick={()=>setView(a)} style={{cursor:'pointer'}}>
        <div className="actions"><button className="icon-btn" onClick={e=>{e.stopPropagation();markDone(a);}}>{a.status==='completed'?'Undo':'Done'}</button><button className="icon-btn" onClick={e=>{e.stopPropagation();setModal({...a,due_date:a.due_date?.slice(0,16)});}}>Edit</button></div>
        <div className="course">{a.course}</div><h4>{a.title}</h4><div className="due">{dueIn(a.due_date)}</div>
        {a.notes && <div className="muted" style={{marginTop:8,overflow:'hidden',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical'}}>{a.notes}</div>}
      </div>)}
    </div>
    {!items.length && <div className="empty">No assignments.</div>}
    {view && <div className="modal-bg" onClick={()=>setView(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
      <h3>{view.title} <button type="button" className="close" onClick={()=>setView(null)}>×</button></h3>
      <div className="muted" style={{marginBottom:6,fontWeight:600}}>{view.course}</div>
      <div className="muted" style={{marginBottom:14}}>Due: {fmt(view.due_date)} ({dueIn(view.due_date)})</div>
      <div style={{whiteSpace:'pre-wrap',lineHeight:1.7}}>{view.notes || <span className="muted">No notes.</span>}</div>
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={()=>setView(null)}>Close</button><button type="button" className="btn btn-soft" onClick={()=>{markDone(view);setView({...view,status:view.status==='completed'?'pending':'completed'});}}>Mark as {view.status==='completed'?'Pending':'Done'}</button><button type="button" className="btn btn-primary" onClick={()=>{setView(null);setModal({...view,due_date:view.due_date?.slice(0,16)});}}>Edit</button></div>
    </div></div>}
    {modal && <div className="modal-bg" onClick={()=>setModal(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={save}>
      <h3>{modal.id?'Edit Assignment':'Create New Assignment'} <button type="button" className="close" onClick={()=>setModal(null)}>×</button></h3>
      <div className="field"><label>Course / Mata Kuliah</label><input name="course" defaultValue={modal.course||''} required /></div>
      <div className="field"><label>Assignment Title</label><input name="title" defaultValue={modal.title||''} required /></div>
      <div className="field"><label>Due Date</label><input type="datetime-local" name="due_date" defaultValue={modal.due_date||''} required /></div>
      <div className="field"><label>Notes (Optional)</label><textarea name="notes" rows="3" defaultValue={modal.notes||''} /></div>
      <input type="hidden" name="status" value={modal.status||'pending'} />
      <div className="modal-actions">{modal.id && <button type="button" className="btn btn-danger" onClick={()=>{del(modal.id);setModal(null)}}>Delete</button>}<div style={{flex:1}}/><button type="button" className="btn btn-ghost" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary">{modal.id?'Save Changes':'Save Assignment'}</button></div>
    </form></div>}
  </>
}
