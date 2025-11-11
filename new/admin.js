// Simulated data fetch (replace with actual API calls)
document.addEventListener("DOMContentLoaded", () => {
  loadStudents();
  loadAppointments();
  loadRecords();
  loadPrescriptions();
});

function loadStudents() {
  const studentList = document.getElementById("studentList");
  studentList.innerHTML = `
    <div><strong>Praise Johnson</strong> – STU2025001 – Biochemistry</div>
    <div><strong>Jane Doe</strong> – STU2025002 – Microbiology</div>
  `;
}

function loadAppointments() {
  const appointmentList = document.getElementById("appointmentList");
  appointmentList.innerHTML = `
    <div>🗓️ Praise Johnson – Headache – 2025-10-25 – <button>Approve</button></div>
    <div>🗓️ Jane Doe – Checkup – 2025-10-26 – <button>Approve</button></div>
  `;
}

function loadRecords() {
  const recordList = document.getElementById("recordList");
  recordList.innerHTML = `
    <div>Praise Johnson – Migraine – 2025-10-22</div>
  `;
}

function loadPrescriptions() {
  const prescriptionList = document.getElementById("prescriptionList");
  prescriptionList.innerHTML = `
    <div>Praise Johnson – Ibuprofen – 200mg – Twice daily</div>
  `;
}