import { useEffect, useState } from 'react'
import { api } from '../api'

const DAYS=['Senin','Selasa','Rabu','Kamis','Jumat'];
const empty={course:'',day:'Senin',time_start:'09:00',time_end:'10:30',room:'',lecturer:''};

export default function Schedule(){
  const [items,setItems]=useState([]); const [modal,setModal]=useState(null);
  const load=async()=>setItems(await api('/schedules'));
  useEffect(()=>{ load(); },[]);
  const save=async(e)=>{ e.preventDefault(); const f=new FormData(e.target); const body=Object.fromEntries(['course','day','time_start','time_end','room','lecturer'].map(k=>[k,f.get(k)]));
    if(modal.id) await api(`/schedules/${modal.id}`,{method:'PUT',body:JSON.stringify(body)}); else await api('/schedules',{method:'POST',body:JSON.stringify(body)});
    setModal(null); load(); };
  const del=async(id)=>{ if(!confirm('Delete this schedule?')) return; await api(`/schedules/${id}`,{method:'DELETE'}); load(); };
  return <>
    <div className="page-head"><h2>Schedule</h2><button className="btn btn-primary" onClick={()=>setModal({...empty})}>Create New Schedule</button></div>
    <div className="schedule-grid">
      {DAYS.map(day=><div key={day} className="day-col"><h4>{day}</h4>
        {items.filter(i=>i.day===day).map(i=><div key={i.id} className="class-card">
          <div className="time-range">{i.time_start?.slice(0,5)} - {i.time_end?.slice(0,5)}</div>
          <h5>{i.course}</h5><p>{i.room}</p><p>{i.lecturer}</p>
          <div className="card-actions"><button className="icon-btn" onClick={()=>setModal({...i,time_start:i.time_start?.slice(0,5),time_end:i.time_end?.slice(0,5)})}>Edit</button><button className="icon-btn del" onClick={()=>del(i.id)}>Delete</button></div>
        </div>)}
      </div>)}
    </div>
    {modal && <div className="modal-bg" onClick={()=>setModal(null)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={save}>
      <h3>{modal.id?'Edit Schedule':'Add New Schedule'} <button type="button" className="close" onClick={()=>setModal(null)}>×</button></h3>
      <div className="field"><label>Course / Mata Kuliah</label><input name="course" defaultValue={modal.course} required /></div>
      <div className="two-col">
        <div className="field"><label>Day / Hari</label><select name="day" defaultValue={modal.day}>{DAYS.map(d=><option key={d}>{d}</option>)}</select></div>
        <div className="field"><label>Room / Ruangan</label><input name="room" defaultValue={modal.room} /></div>
      </div>
      <div className="two-col">
        <div className="field"><label>Time Start</label><input type="time" name="time_start" defaultValue={modal.time_start} required /></div>
        <div className="field"><label>Time End</label><input type="time" name="time_end" defaultValue={modal.time_end} required /></div>
      </div>
      <div className="field"><label>Nama Dosen</label><input name="lecturer" defaultValue={modal.lecturer} /></div>
      <div className="modal-actions">{modal.id && <button type="button" className="btn btn-danger" onClick={()=>{del(modal.id);setModal(null)}}>Delete</button>}<div style={{flex:1}}/><button type="button" className="btn btn-ghost" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-primary">{modal.id?'Save Changes':'Save Schedule'}</button></div>
    </form></div>}
  </>
}
