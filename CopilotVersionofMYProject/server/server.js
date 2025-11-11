const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function readData(){
  try{const raw = fs.readFileSync(DATA_FILE,'utf8'); return JSON.parse(raw)}catch(e){return {students:[],appointments:[]}}}
function writeData(d){fs.writeFileSync(DATA_FILE, JSON.stringify(d,null,2),'utf8')}

// Health official preset password for demo
const PRESET_HEALTH_PASS = 'healthpass';

// Simple login (demo) — only checks role and preset
app.post('/api/login', (req,res) => {
  const {role,email,password} = req.body;
  if(role === 'health'){
    if(password !== PRESET_HEALTH_PASS) return res.status(401).json({error:'Invalid password'});
    return res.json({role:'health',email});
  }
  // Accept students without password in demo
  return res.json({role:'student',email});
});

// Students: create/get
app.get('/api/students/:email', (req,res)=>{
  const data = readData();
  const s = data.students.find(x=>x.email===req.params.email);
  if(!s) return res.status(404).json({error:'Not found'});
  res.json(s);
});
app.post('/api/students', (req,res)=>{
  const data = readData();
  const student = req.body;
  student.id = Date.now();
  data.students.push(student);
  writeData(data);
  res.json(student);
});

// Appointments
app.get('/api/appointments', (req,res)=>{
  const data = readData();
  res.json(data.appointments);
});
app.post('/api/appointments', (req,res)=>{
  const data = readData();
  const appt = req.body; appt.id = Date.now(); appt.status = 'pending'; appt.notes = appt.notes || '';
  data.appointments.push(appt);
  writeData(data);
  res.json(appt);
});
app.put('/api/appointments/:id', (req,res)=>{
  const id = Number(req.params.id);
  const data = readData();
  const idx = data.appointments.findIndex(a=>a.id===id);
  if(idx===-1) return res.status(404).json({error:'Not found'});
  const existing = data.appointments[idx];
  const changes = req.body;
  data.appointments[idx] = Object.assign({}, existing, changes);
  writeData(data);
  res.json(data.appointments[idx]);
});

// Report
app.get('/api/report', (req,res)=>{
  const data = readData();
  res.setHeader('Content-Type','application/json');
  res.setHeader('Content-Disposition','attachment; filename="shms-report.json"');
  res.send(JSON.stringify({generatedAt: new Date().toISOString(), data}, null, 2));
});

// Serve nothing else — this is an API-only dev server
app.listen(PORT, ()=>console.log('SHMS API running on port',PORT));
