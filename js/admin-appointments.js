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

function findUser(id) {
  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].id === id) return db.users[i];
  }
  return null;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function dayName(dateStr) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const d = new Date(dateStr + "T00:00:00");
  return days[d.getDay()];
}

/* ---------- Show list ---------- */

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();
  const status = document.getElementById("status-filter").value;

  // newest first
  const list = db.appointments.slice().sort(function (a, b) {
    return (b.date + b.time).localeCompare(a.date + a.time);
  });

  let html = "";
  let shown = 0;

  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const text = (a.patientName + " " + a.doctorName + " " + a.specialtyName).toLowerCase();

    if (status !== "all" && a.status !== status) continue;
    if (!text.includes(q)) continue;

    shown++;

    // buttons depend on the current status
    let buttons = "";
    if (a.status === "pending") {
      buttons += `<button class="btn btn-small btn-secondary" onclick="setStatus(${a.id}, 'confirmed')">Confirm</button>`;
      buttons += `<button class="btn btn-small btn-secondary" onclick="setStatus(${a.id}, 'cancelled')">Cancel</button>`;
    }
    if (a.status === "confirmed") {
      buttons += `<button class="btn btn-small btn-secondary" onclick="setStatus(${a.id}, 'completed')">Complete</button>`;
      buttons += `<button class="btn btn-small btn-secondary" onclick="setStatus(${a.id}, 'cancelled')">Cancel</button>`;
    }

    html += `
      <tr>
        <td>${a.patientName}</td>
        <td>${a.doctorName}</td>
        <td>${a.specialtyName}</td>
        <td>${a.date}</td>
        <td>${a.time}</td>
        <td>${a.fee} EGP</td>
        <td>${a.paymentMethod}</td>
        <td>${a.status}</td>
        <td class="actions">
          ${buttons}
          <button class="btn btn-small btn-secondary" onclick="editAppointment(${a.id})">Edit</button>
          <button class="btn btn-small btn-danger" onclick="deleteAppointment(${a.id})">Delete</button>
        </td>
      </tr>`;
  }

  document.getElementById("appointments-body").innerHTML = html;
  document.getElementById("count").textContent = shown + " appointment(s)";
  document.getElementById("empty-msg").classList.toggle("hidden", shown > 0);
}

/* ---------- Form ---------- */

function fillSelects() {
  let patientsHtml = '<option value="">Select patient</option>';
  let doctorsHtml = '<option value="">Select doctor</option>';

  for (let i = 0; i < db.users.length; i++) {
    const u = db.users[i];
    if (u.role === "patient") {
      patientsHtml += `<option value="${u.id}">${u.name}</option>`;
    }
    if (u.role === "doctor") {
      doctorsHtml += `<option value="${u.id}">${u.name} - ${u.doctorInfo.specialtyName}</option>`;
    }
  }

  document.getElementById("patientId").innerHTML = patientsHtml;
  document.getElementById("doctorId").innerHTML = doctorsHtml;
}

function fillTimes(doctorId, selected) {
  const doctor = findUser(Number(doctorId));
  let html = '<option value="">Select time</option>';

  if (doctor) {
    for (let i = 0; i < doctor.doctorInfo.availableTimes.length; i++) {
      const t = doctor.doctorInfo.availableTimes[i];
      const isSelected = t === selected ? "selected" : "";
      html += `<option value="${t}" ${isSelected}>${t}</option>`;
    }
  }

  document.getElementById("time").innerHTML = html;
}

function openForm() {
  const section = document.getElementById("form-section");
  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("form-section").classList.add("hidden");
  document.getElementById("appointment-form").reset();
  clearErrors();
}

function openAdd() {
  editId = null;
  document.getElementById("form-title").textContent = "Add Appointment";
  document.getElementById("appointment-form").reset();
  fillSelects();
  fillTimes("");
  clearErrors();
  openForm();
}

function editAppointment(id) {
  let a = null;
  for (let i = 0; i < db.appointments.length; i++) {
    if (db.appointments[i].id === id) a = db.appointments[i];
  }

  editId = id;
  document.getElementById("form-title").textContent = "Edit Appointment";
  fillSelects();
  document.getElementById("patientId").value = a.patientId;
  document.getElementById("doctorId").value = a.doctorId;
  fillTimes(a.doctorId, a.time);
  document.getElementById("date").value = a.date;
  document.getElementById("paymentMethod").value = a.paymentMethod;
  document.getElementById("status").value = a.status;
  document.getElementById("notes").value = a.notes;
  clearErrors();
  openForm();
}

function readForm() {
  return {
    patientId: Number(document.getElementById("patientId").value),
    doctorId: Number(document.getElementById("doctorId").value),
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    paymentMethod: document.getElementById("paymentMethod").value,
    status: document.getElementById("status").value,
    notes: document.getElementById("notes").value.trim(),
  };
}

/* ---------- Validation ---------- */

function validate(d) {
  clearErrors();
  let ok = true;

  const patient = findUser(d.patientId);
  const doctor = findUser(d.doctorId);

  if (!patient) {
    setError("patientId", "Select a patient.");
    ok = false;
  }

  if (!doctor) {
    setError("doctorId", "Select a doctor.");
    ok = false;
  }

  if (d.date === "") {
    setError("date", "Date is required.");
    ok = false;
  } else if (!editId && d.date < todayStr()) {
    setError("date", "Date can't be in the past.");
    ok = false;
  } else if (doctor && !doctor.doctorInfo.availableDays.includes(dayName(d.date))) {
    setError("date", "Doctor is not available on " + dayName(d.date) + ".");
    ok = false;
  }

  if (d.time === "") {
    setError("time", "Select a time.");
    ok = false;
  } else {
    for (let i = 0; i < db.appointments.length; i++) {
      const a = db.appointments[i];
      const sameSlot = a.doctorId === d.doctorId && a.date === d.date && a.time === d.time;
      if (sameSlot && a.status !== "cancelled" && a.id !== editId) {
        setError("time", "This slot is already booked.");
        ok = false;
      }
    }
  }

  return ok;
}

/* ---------- Save / Status / Delete ---------- */

function saveAppointment(d) {
  const patient = findUser(d.patientId);
  const doctor = findUser(d.doctorId);

  if (editId) {
    let a = null;
    for (let i = 0; i < db.appointments.length; i++) {
      if (db.appointments[i].id === editId) a = db.appointments[i];
    }

    // keep the old fee if the doctor didn't change
    if (a.doctorId !== d.doctorId) {
      a.fee = doctor.doctorInfo.consultationFee;
    }

    a.patientId = d.patientId;
    a.patientName = patient.name;
    a.doctorId = d.doctorId;
    a.doctorName = doctor.name;
    a.specialtyName = doctor.doctorInfo.specialtyName;
    a.date = d.date;
    a.time = d.time;
    a.paymentMethod = d.paymentMethod;
    a.status = d.status;
    a.notes = d.notes;

    showToast("Appointment updated.", "success");
  } else {
    db.meta.lastAppointmentId = db.meta.lastAppointmentId + 1;
    db.appointments.push({
      id: db.meta.lastAppointmentId,
      patientId: d.patientId,
      patientName: patient.name,
      doctorId: d.doctorId,
      doctorName: doctor.name,
      specialtyName: doctor.doctorInfo.specialtyName,
      date: d.date,
      time: d.time,
      status: "pending",
      fee: doctor.doctorInfo.consultationFee,
      paymentMethod: d.paymentMethod,
      notes: d.notes,
      createdAt: todayStr(),
    });
    showToast("Appointment added.", "success");
  }

  save();
}

function setStatus(id, newStatus) {
  if (newStatus === "cancelled" && !confirm("Cancel this appointment?")) return;

  for (let i = 0; i < db.appointments.length; i++) {
    if (db.appointments[i].id === id) db.appointments[i].status = newStatus;
  }

  save();
  render();
  showToast("Status changed to " + newStatus + ".", "success");
}

function deleteAppointment(id) {
  if (!confirm("Delete this appointment?")) return;

  const newList = [];
  for (let i = 0; i < db.appointments.length; i++) {
    if (db.appointments[i].id !== id) newList.push(db.appointments[i]);
  }
  db.appointments = newList;

  save();
  render();
  showToast("Appointment deleted.", "success");
}

/* ---------- Events ---------- */

document.getElementById("new-appointment-btn").onclick = openAdd;
document.getElementById("cancel-btn").onclick = closeForm;
document.getElementById("search").oninput = render;
document.getElementById("status-filter").onchange = render;
document.getElementById("doctorId").onchange = function () {
  fillTimes(document.getElementById("doctorId").value, "");
};

document.getElementById("appointment-form").onsubmit = function (e) {
  e.preventDefault();
  const d = readForm();

  if (!validate(d)) return;

  saveAppointment(d);
  closeForm();
  render();
};

render();