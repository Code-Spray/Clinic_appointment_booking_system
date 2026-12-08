let db = JSON.parse(localStorage.getItem("data"));
let editId = null;

function save() {
  localStorage.setItem("data", JSON.stringify(db));
}

function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show " + type;
  setTimeout(function () {
    t.classList.remove("show");
  }, 3000);
}

function clearErrors() {
  const spans = document.querySelectorAll(".error");
  for (let i = 0; i < spans.length; i++) {
    spans[i].textContent = "";
  }
}

function setError(field, msg) {
  document.querySelector('[data-error="' + field + '"]').textContent = msg;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function findUser(id) {
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id === id) return db.users[i];
  }
  return null;
}

// number of appointments for a patient (optionally only active ones)
function countAppointments(id, onlyActive) {
  let count = 0;
  for (let i = 0; i < db.appointments.length; i++) {
    const a = db.appointments[i];
    if (a.patientId !== id) continue;
    if (onlyActive && a.status !== "pending" && a.status !== "confirmed") continue;
    count++;
  }
  return count;
}

/* ---------- Show list ---------- */

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();
  let html = "";
  let shown = 0;

  for (let i = 0; i < db.users.length; i++) {
    const p = db.users[i];
    if (p.role !== "patient") continue;

    const text = (p.name + " " + p.email + " " + p.phone).toLowerCase();
    if (!text.includes(q)) continue;

    shown++;
    html += `
      <tr>
        <td>${p.name}</td>
        <td>${p.email}</td>
        <td>${p.phone}</td>
        <td>${p.gender}</td>
        <td>${p.patientInfo.bloodType}</td>
        <td>${countAppointments(p.id, false)}</td>
        <td class="actions">
          <button class="btn btn-small btn-secondary" onclick="editPatient(${p.id})">Edit</button>
          <button class="btn btn-small btn-danger" onclick="deletePatient(${p.id})">Delete</button>
        </td>
      </tr>`;
  }

  document.getElementById("patients-body").innerHTML = html;
  document.getElementById("count").textContent = shown + " patient(s)";
  document.getElementById("empty-msg").classList.toggle("hidden", shown > 0);
}

/* ---------- Form ---------- */

function openForm() {
  const section = document.getElementById("form-section");
  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("form-section").classList.add("hidden");
  document.getElementById("patient-form").reset();
  clearErrors();
}

function openAdd() {
  editId = null;
  document.getElementById("form-title").textContent = "Add Patient";
  document.getElementById("password").placeholder = "At least 6 characters";
  document.getElementById("patient-form").reset();
  clearErrors();
  openForm();
}

function editPatient(id) {
  const p = findUser(id);

  editId = id;
  document.getElementById("form-title").textContent = "Edit Patient";
  document.getElementById("password").placeholder = "Leave empty to keep current password";
  document.getElementById("name").value = p.name;
  document.getElementById("email").value = p.email;
  document.getElementById("phone").value = p.phone;
  document.getElementById("password").value = "";
  document.getElementById("gender").value = p.gender;
  document.getElementById("birthDate").value = p.birthDate;
  document.getElementById("address").value = p.address;
  document.getElementById("bloodType").value = p.patientInfo.bloodType;
  document.getElementById("allergies").value = p.patientInfo.allergies.join(", ");
  document.getElementById("medicalHistory").value = p.patientInfo.medicalHistory.join(", ");
  clearErrors();
  openForm();
}

function splitList(text) {
  const parts = text.split(",");
  const result = [];
  for (let i = 0; i < parts.length; i++) {
    const item = parts[i].trim();
    if (item !== "") result.push(item);
  }
  return result;
}

function readForm() {
  return {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim().toLowerCase(),
    phone: document.getElementById("phone").value.trim(),
    password: document.getElementById("password").value,
    gender: document.getElementById("gender").value,
    birthDate: document.getElementById("birthDate").value,
    address: document.getElementById("address").value.trim(),
    bloodType: document.getElementById("bloodType").value,
    allergies: splitList(document.getElementById("allergies").value),
    medicalHistory: splitList(document.getElementById("medicalHistory").value),
  };
}

/* ---------- Validation ---------- */

function validate(d) {
  clearErrors();
  let ok = true;

  if (d.name.length < 3) {
    setError("name", "Name must be at least 3 characters.");
    ok = false;
  }

  if (d.email.indexOf("@") === -1 || d.email.indexOf(".") === -1) {
    setError("email", "Enter a valid email.");
    ok = false;
  } else {
    for (let i = 0; i < db.users.length; i++) {
      if (db.users[i].email === d.email && db.users[i].id !== editId) {
        setError("email", "This email is already used.");
        ok = false;
      }
    }
  }

  if (d.phone.length !== 11) {
    setError("phone", "Phone must be 11 digits.");
    ok = false;
  }

  if ((editId === null || d.password !== "") && d.password.length < 6) {
    setError("password", "Password must be at least 6 characters.");
    ok = false;
  }

  if (d.gender === "") {
    setError("gender", "Select a gender.");
    ok = false;
  }

  if (d.birthDate === "") {
    setError("birthDate", "Birth date is required.");
    ok = false;
  } else if (d.birthDate > todayStr()) {
    setError("birthDate", "Birth date can't be in the future.");
    ok = false;
  }

  if (d.address === "") {
    setError("address", "Address is required.");
    ok = false;
  }

  if (d.bloodType === "") {
    setError("bloodType", "Select a blood type.");
    ok = false;
  }

  return ok;
}

/* ---------- Save / Delete ---------- */

function savePatient(d) {
  if (editId) {
    const p = findUser(editId);

    p.name = d.name;
    p.email = d.email;
    p.phone = d.phone;
    p.gender = d.gender;
    p.birthDate = d.birthDate;
    p.address = d.address;
    if (d.password !== "") p.password = d.password;
    p.patientInfo.bloodType = d.bloodType;
    p.patientInfo.allergies = d.allergies;
    p.patientInfo.medicalHistory = d.medicalHistory;

    showToast("Patient updated.", "success");
  } else {
    db.meta.lastUserId = db.meta.lastUserId + 1;
    db.users.push({
      id: db.meta.lastUserId,
      name: d.name,
      email: d.email,
      password: d.password,
      phone: d.phone,
      role: "patient",
      gender: d.gender,
      birthDate: d.birthDate,
      avatar: null,
      address: d.address,
      createdAt: todayStr(),
      patientInfo: {
        bloodType: d.bloodType,
        allergies: d.allergies,
        medicalHistory: d.medicalHistory,
      },
    });

    showToast("Patient added.", "success");
  }

  save();
}

function deletePatient(id) {
  if (countAppointments(id, true) > 0) {
    showToast("Can't delete: this patient has active appointments.", "error");
    return;
  }

  if (!confirm("Delete this patient?")) return;

  const newList = [];
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id !== id) newList.push(db.users[i]);
  }
  db.users = newList;

  save();
  render();
  showToast("Patient deleted.", "success");
}

/* ---------- Events ---------- */

document.getElementById("new-patient-btn").onclick = openAdd;
document.getElementById("cancel-btn").onclick = closeForm;
document.getElementById("search").oninput = render;

document.getElementById("patient-form").onsubmit = function (e) {
  e.preventDefault();
  const d = readForm();

  if (!validate(d)) return;

  savePatient(d);
  closeForm();
  render();
};

render();