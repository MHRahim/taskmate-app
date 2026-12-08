import { useEffect, useState } from 'react'
import { api } from '../api'

function fmt(d){ if(!d) return ''; return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}); }
const STATUSES=[['todo','TO DO'],['in_progress','IN PROGRESS'],['completed','COMPLETED']];

function MemberPicker({ users, selected, onChange }) {
  const [q, setQ] = useState('');
  const selectedUsers = users.filter(u => selected.includes(u.id));
  const available = users.filter(u =>
    !selected.includes(u.id) &&
    `${u.nickname} ${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(q.toLowerCase())
  );
  const add = (id) => { onChange([...selected, id]); setQ(''); };
  const remove = (id) => onChange(selected.filter(x => x !== id));

  return (
    <div className="field">
      <label>Team Members</label>
      <div style={{border:'1px solid var(--border)', borderRadius:10, padding:10}}>
        <div style={{display:'flex', flexWrap:'wrap', gap:8, marginBottom: selectedUsers.length ? 8 : 0}}>
          {selectedUsers.map(u => (
            <span key={u.id} style={{display:'inline-flex', alignItems:'center', gap:6, background:'#eef2ff', color:'#3b4a8f', padding:'4px 10px', borderRadius:999, fontSize:13}}>
              {u.nickname} ({u.first_name} {u.last_name})
              <button type="button" onClick={() => remove(u.id)} style={{border:'none', background:'none', cursor:'pointer', color:'#3b4a8f', fontSize:14, lineHeight:1, padding:0}}>×</button>
            </span>
          ))}
        </div>
        <input
          type="text"
          placeholder="Cari anggota (nama / email)..."
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{width:'100%', border:'1px solid var(--border)', borderRadius:8, padding:'10px 12px', outline:'none'}}
        />
        {q && (
          <div style={{marginTop:8, maxHeight:160, overflow:'auto', border:'1px solid var(--border)', borderRadius:8}}>
            {available.length ? available.map(u => (
              <button
                type="button"
                key={u.id}
                onClick={() => add(u.id)}
                style={{display:'block', width:'100%', textAlign:'left', padding:'10px 12px', border:'none', background:'white', cursor:'pointer', borderBottom:'1px solid #f0f0f0'}}
              >
                <div style={{fontSize:14, color:'var(--text)'}}>{u.nickname} ({u.first_name} {u.last_name})</div>
                <div style={{fontSize:12, color:'var(--muted)'}}>{u.email}</div>
              </button>
            )) : <div style={{padding:'10px 12px', fontSize:13, color:'var(--muted)'}}>Tidak ada user ditemukan</div>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Projects(){
  const [items,setItems]=useState([]); const [users,setUsers]=useState([]);
  const [modal,setModal]=useState(null); const [taskModal,setTaskModal]=useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const load=async()=>{ const [p,u]=await Promise.all([api('/projects'), api('/projects/users/all')]); setItems(p); setUsers(u); };
  useEffect(()=>{ load(); },[]);

  const openNew = () => { setSelectedMembers([]); setModal({ member_ids: [] }); };
  const openEdit = (p) => {
    const ids = p.members?.map(m=>m.id) || [];
    setSelectedMembers(ids);
    setModal({ ...p, member_ids: ids, due_date: p.due_date?.slice(0,10) });
  };

  const saveProject=async(e)=>{ e.preventDefault(); const f=new FormData(e.target);
    const body={title:f.get('title'),description:f.get('description'),due_date:f.get('due_date'),lecturer:f.get('lecturer'),member_ids:selectedMembers};
    if(modal.id) await api(`/projects/${modal.id}`,{method:'PUT',body:JSON.stringify(body)}); else await api('/projects',{method:'POST',body:JSON.stringify(body)});
    setModal(null); load(); };
  const delProject=async(id)=>{ if(!confirm('Delete this project?')) return; await api(`/projects/${id}`,{method:'DELETE'}); load(); };

  const saveTask=async(e)=>{ e.preventDefault(); const f=new FormData(e.target); const body={task_title:f.get('task_title'),status:f.get('status'),assignee_id:f.get('assignee_id')||null};
    const p=taskModal.project; if(taskModal.id) await api(`/projects/${p.id}/tasks/${taskModal.id}`,{method:'PUT',body:JSON.stringify(body)});
    else await api(`/projects/${p.id}/tasks`,{method:'POST',body:JSON.stringify(body)});
    setTaskModal(null); load(); };
  const delTask=async(p,tid)=>{ if(!confirm('Delete task?')) return; await api(`/projects/${p.id}/tasks/${tid}`,{method:'DELETE'}); load(); };
  const moveTask=async(p,t,status)=>{ await api(`/projects/${p.id}/tasks/${t.id}`,{method:'PUT',body:JSON.stringify({...t,status})}); load(); };

  return <>
    <div className="page-head"><div><h2>Active Team Projects</h2><div className="muted">Coordinate tasks and collaborate beautifully with your classmates.</div></div><button className="btn btn-primary" onClick={openNew}>New Group</button></div>
    <div className="project-list">
      {items.map(p=><div key={p.id} className="project-card">
        <div className="project-card-head">
          <div><h3>{p.title}</h3><div className="muted">{p.description}</div><div className="member-names" style={{marginTop:8}}>{p.members?.map(m=>m.nickname).join(' ')}</div></div>
          <div style={{textAlign:'right'}}><div className="muted">Due {fmt(p.due_date)}</div><div style={{display:'flex',gap:8,marginTop:8,justifyContent:'flex-end'}}>
            <button className="icon-btn" onClick={()=>setTaskModal({project:p,status:'todo'})}>+ Task</button>
            <button className="icon-btn" onClick={()=>openEdit(p)}>Edit</button>
            <button className="icon-btn del" onClick={()=>delProject(p.id)}>Delete</button>
          </div></div>
        </div>
        <div className="kanban">
          {STATUSES.map(([key,label])=><div key={key} className="kanban-col"><h5>{label}</h5>
            {p.tasks?.filter(t=>t.status===key).map(t=><div key={t.id} className="task-chip">
              <div><div>{key==='completed'?'✅ ':''}{t.task_title}</div><small>{t.assignee_nickname||''}</small></div>
              <div className="chip-actions">
                {key!=='todo' && <button onClick={()=>moveTask(p,t,key==='completed'?'in_progress':'todo')}>←</button>}
                {key!=='completed' && <button onClick={()=>moveTask(p,t,key==='todo'?'in_progress':'completed')}>→</button>}
                <button onClick={()=>setTaskModal({...t,project:p})}>e</button>
                <button className="del" onClick={()=>delTask(p,t.id)}>x</button>
              </div>
            </div>)}
            {!p.tasks?.filter(t=>t.status===key).length && <div className="empty" style={{padding:'6px 0'}}>No items</div>}
          </div>)}
        </div>
      </div>)}
    </div>

    {modal && <div className="modal-bg" onClick={()=>setModal(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={saveProject}>
      <h3>{modal.id?'Edit Project':'New Group Project'} <button type="button" className="close" onClick={()=>setModal(null)}>×</button></h3>
      <div className="field"><label>Course / Project Name</label><input name="title" defaultValue={modal.title||''} required /></div>
      <div className="field"><label>Project Description</label><textarea name="description" rows="2" defaultValue={modal.description||''} /></div>
      <div className="two-col">
        <div className="field"><label>Due Date</label><input type="date" name="due_date" defaultValue={modal.due_date||''} /></div>
        <div className="field"><label>Lecturer / Dosen</label><input name="lecturer" defaultValue={modal.lecturer||''} /></div>
      </div>
      <MemberPicker users={users} selected={selectedMembers} onChange={setSelectedMembers} />
      <div className="modal-actions">{modal.id && <button type="button" className="btn btn-danger" onClick={()=>{delProject(modal.id);setModal(null)}}>Delete</button>}<div style={{flex:1}}/><button type="button" className="btn btn-ghost" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary">{modal.id?'Save Changes':'Create Project'}</button></div>
    </form></div>}

    {taskModal && <div className="modal-bg" onClick={()=>setTaskModal(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={saveTask}>
      <h3>{taskModal.id?'Edit Task':'Add Task'} <button type="button" className="close" onClick={()=>setTaskModal(null)}>×</button></h3>
      <div className="field"><label>Task Title</label><input name="task_title" defaultValue={taskModal.task_title||''} required /></div>
      <div className="two-col">
        <div className="field"><label>Status</label><select name="status" defaultValue={taskModal.status||'todo'}><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="completed">Completed</option></select></div>
        <div className="field"><label>Assignee</label><select name="assignee_id" defaultValue={taskModal.assignee_id||''}><option value="">Unassigned</option>{(taskModal.project?.members||users).map(u=><option key={u.id} value={u.id}>{u.nickname||u.first_name}</option>)}</select></div>
      </div>
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={()=>setTaskModal(null)}>Cancel</button><button className="btn btn-primary">Save</button></div>
    </form></div>}
  </>
}
