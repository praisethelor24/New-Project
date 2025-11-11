// Checkbox behavior: only one can be checked
const adminCheck = document.getElementById("adminCheck");
const studentCheck = document.getElementById("studentCheck");

adminCheck.addEventListener("change", () => {
  if (adminCheck.checked) studentCheck.checked = false;
});

studentCheck.addEventListener("change", () => {
  if (studentCheck.checked) adminCheck.checked = false;
});

// Password show/hide
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");


togglePassword.addEventListener("click", () => {
  const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
  passwordInput.setAttribute("type", type);
});

// Form validation
const form = document.getElementById("loginForm");
form.addEventListener("submit", function(e) {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!adminCheck.checked && !studentCheck.checked) {
    alert("Please select either Admin or Student.");
    return;
  }

  if (email === "" || password === "") {
    alert("Please fill in both fields.");
    return;
  }

  const role = adminCheck.checked ? "Admin" : "Student";
  alert(`Login successful as ${role}!`);
  form.reset();
  adminCheck.checked = false;
  studentCheck.checked = false;
});