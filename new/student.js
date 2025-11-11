// Simulated student profile
const mockProfile = {
  fullName: "Praise Johnson",
  bloodGroup: "O+",
  allergies: ["Penicillin", "Dust"],
  existingConditions: ["Asthma"],
  prescriptions: [
    { medication: "Ibuprofen", dosage: "200mg", frequency: "Twice daily" },
    { medication: "Cetirizine", dosage: "10mg", frequency: "Once daily" }
  ],
  medicalRecords: [
    { visitDate: "2025-10-10", diagnosis: "Migraine", notes: "Prescribed rest and hydration" },
    { visitDate: "2025-09-15", diagnosis: "Allergy flare-up", notes: "Antihistamines recommended" }
  ],
  appointments: [
    { reason: "Headache", date: "2025-10-25", status: "pending" }
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
  loadAppointments();
  loadRecords();
  loadPrescriptions();
});

function loadProfile() {
  const container = document.getElementById("healthProfile");
  container.innerHTML = `
    <p><strong>Name:</strong> ${mockProfile.fullName}</p>
    <p><strong>Blood Group:</strong> ${mockProfile.bloodGroup}</p>
    <p><strong>Allergies:</strong> ${mockProfile.allergies.join(", ")}</p>
    <p><strong>Conditions:</strong> ${mockProfile.existingConditions.join(", ")}</p>
  `;
}

function loadAppointments() {
  const container = document.getElementById("appointmentList");
  container.innerHTML = mockProfile.appointments.map(a => `
    <div>${a.reason} – ${a.date} – ${a.status}</div>
  `).join("");
}

function loadRecords() {
  const container = document.getElementById("recordList");
  container.innerHTML = mockProfile.medicalRecords.map(r => `
    <div>${r.visitDate} – ${r.diagnosis} – ${r.notes}</div>
  `).join("");
}

function loadPrescriptions() {
  const container = document.getElementById("prescriptionList");
  container.innerHTML = mockProfile.prescriptions.map(p => `
    <div>${p.medication} – ${p.dosage} – ${p.frequency}</div>
  `).join("");
}

document.getElementById("appointmentForm")?.addEventListener("submit", function (e) {
  e.preventDefault();
  const reason = document.getElementById("reason").value;
  const date = document.getElementById("date").value;

  mockProfile.appointments.push({ reason, date, status: "pending" });
  alert("Appointment requested!");
  loadAppointments();

  // Reset form
  //this refers to the form element
  this.reset();
});