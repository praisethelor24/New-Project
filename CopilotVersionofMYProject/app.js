// Front-end logic for SHMS (improved UI + optional backend)
(function(){
  const PRESET_HEALTH_PASS = 'healthpass';
  // Toggle this to true to point the UI at the local backend server (see /server)
  const useBackend = false;
  const API_BASE = 'http://localhost:4000/api';

  // helpers
  const $ = sel => document.querySelector(sel);

  function showToast(msg, type='info', timeout=3500){
    let container = document.querySelector('.toast-container');
    if(!container){container = document.createElement('div');container.className='toast-container';document.body.appendChild(container)}
    const t = document.createElement('div'); t.className = 'toast ' + (type||''); t.textContent = msg; container.appendChild(t);
    setTimeout(()=>{t.style.opacity=0;t.style.transform='translateY(6px)';setTimeout(()=>t.remove(),300)}, timeout);
  }

  function setFieldError(el, msg){
    if(!el) return;
    el.classList.add('field-error');
    if(msg){
      let help = el.parentNode.querySelector('.field-help');
      if(!help){help = document.createElement('div');help.className='field-help';el.parentNode.appendChild(help)}
      help.textContent = msg;
    }
  }
  function clearFieldError(el){
    if(!el) return;
    el.classList.remove('field-error');
    const help = el.parentNode.querySelector('.field-help'); if(help) help.remove();
  }

  // storage helpers (fallback to localStorage when backend disabled)
  async function apiFetch(path, opts){
    if(!useBackend){
      // emulate basic endpoints locally
      return {local:true,path,opts};
    }
    const res = await fetch(API_BASE + path, opts);
    if(!res.ok) throw new Error('Network error: ' + res.status);
    return res.json();
  }

  function saveAppointments(list){localStorage.setItem('shms_appointments',JSON.stringify(list||[]))}
  function loadAppointments(){try{return JSON.parse(localStorage.getItem('shms_appointments')||'[]')}catch(e){return[]}}

  // LOGIN
  const loginForm = $('#loginForm');
  if(loginForm){
    loginForm.addEventListener('submit', async e=>{
      e.preventDefault();
      const role = document.querySelector('input[name="role"]:checked').value;
      const email = $('#email').value.trim();
      const pass = $('#password').value;
      clearFieldError($('#email')); clearFieldError($('#password'));
      if(!email){setFieldError($('#email'),'Email required'); return}
      if(!pass){setFieldError($('#password'),'Password required'); return}

      if(role === 'health'){
        if(pass !== PRESET_HEALTH_PASS){showToast('Invalid health official password','error');return}
        sessionStorage.setItem('shms_user', JSON.stringify({role:'health',email}));
        showToast('Signed in as Health Official','success');
        setTimeout(()=>location.href = 'health-dashboard.html',400);
        return;
      }

      // student login (demo)
      sessionStorage.setItem('shms_user', JSON.stringify({role:'student',email}));
      // ensure student record exists
      if(!localStorage.getItem('shms_students')){
        const demo = [{email, name:'Student User',id:Date.now(),prescriptions:[{id:1,text:'Paracetamol 500mg — 1 tab after meals'}]}];
        localStorage.setItem('shms_students', JSON.stringify(demo));
      }
      showToast('Signed in as Student','success');
      setTimeout(()=>location.href = 'student-dashboard.html',350);
    });
    return;
  }

  // STUDENT DASHBOARD
  if(location.pathname.endsWith('student-dashboard.html')){
    const user = JSON.parse(sessionStorage.getItem('shms_user')||'null');
    if(!user || user.role !== 'student'){location.href='index.html';}
    const students = JSON.parse(localStorage.getItem('shms_students')||'[]');
    const me = students.find(s=>s.email===user.email) || {email:user.email,name:'Student',prescriptions:[]};
    document.title = 'Student Dashboard';
    document.getElementById('studentName').textContent = me.name;
    document.getElementById('studentEmail').textContent = me.email;

    // prescriptions
    const presEl = document.getElementById('prescriptions');
    presEl.innerHTML = me.prescriptions && me.prescriptions.length ? me.prescriptions.map(p=>`<li>${p.text}</li>`).join('') : '<li class="small">No prescriptions</li>';

    // appointments
    const appts = loadAppointments().filter(a=>a.email === user.email);
    const apptTable = document.getElementById('appointmentsList');
    if(appts.length===0){apptTable.innerHTML = '<p class="small">No appointments yet.</p>'}
    else{apptTable.innerHTML = '<table class="table"><thead><tr><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>' + appts.map(a=>`<tr><td>${a.date}</td><td>${a.time}</td><td>${a.status}</td></tr>`).join('') + '</tbody></table>'}

    // booking
    document.getElementById('bookForm').addEventListener('submit', async e=>{
      e.preventDefault();
      clearFieldError($('#apptDate')); clearFieldError($('#apptTime'));
      const date = $('#apptDate').value; const time = $('#apptTime').value; const reason = $('#apptReason').value.trim();
      if(!date){setFieldError($('#apptDate'),'Choose a date'); return}
      if(!time){setFieldError($('#apptTime'),'Choose a time'); return}
      const list = loadAppointments();
      list.push({id:Date.now(),email:user.email,name:me.name,date,time,reason:reason || '',status:'pending',notes:''});
      saveAppointments(list);
      showToast('Appointment requested','success');
      setTimeout(()=>location.reload(),600);
    });

    document.getElementById('logoutBtn').addEventListener('click', ()=>{sessionStorage.removeItem('shms_user');location.href='index.html'});
    return;
  }

  // HEALTH DASHBOARD
  if(location.pathname.endsWith('health-dashboard.html')){
    const user = JSON.parse(sessionStorage.getItem('shms_user')||'null');
    if(!user || user.role !== 'health'){location.href='index.html';}
    document.title='Health Dashboard';
    const list = loadAppointments();
    const pending = list.filter(a=>a.status==='pending');
    const allTable = document.getElementById('allAppointments');
    allTable.innerHTML = pending.length===0 ? '<p class="small">No pending appointments</p>' : '<table class="table"><thead><tr><th>Student</th><th>Email</th><th>Date</th><th>Time</th><th>Actions</th></tr></thead><tbody>' + pending.map(a=>`<tr data-id="${a.id}"><td>${a.name}</td><td>${a.email}</td><td>${a.date}</td><td>${a.time}</td><td class="actions"><button class="btn primary" data-act="approve">Approve</button><button class="btn ghost" data-act="addnotes">Add Note</button></td></tr>`).join('') + '</tbody></table>';

    allTable.addEventListener('click', e=>{
      const btn = e.target.closest('button'); if(!btn) return; const tr = btn.closest('tr'); const id = Number(tr.dataset.id);
      if(btn.dataset.act==='approve'){
        const idx = list.findIndex(x=>x.id===id); if(idx>-1){list[idx].status='approved'; saveAppointments(list); showToast('Appointment approved','success'); setTimeout(()=>location.reload(),300)}
      }
      if(btn.dataset.act==='addnotes'){
        const note = prompt('Add note for student (will be stored with appointment)'); if(note==null) return; const idx = list.findIndex(x=>x.id===id); if(idx>-1){list[idx].notes = note; saveAppointments(list); showToast('Note saved','info'); setTimeout(()=>location.reload(),300)}
      }
    });

    document.getElementById('generate').addEventListener('click', ()=>{
      const data = {generatedAt: new Date().toISOString(),appointments:list};
      const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download = 'shms-report.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      showToast('Report generated','success');
    });

    document.getElementById('logoutBtn').addEventListener('click', ()=>{sessionStorage.removeItem('shms_user');location.href='index.html'});
    return;
  }
})();