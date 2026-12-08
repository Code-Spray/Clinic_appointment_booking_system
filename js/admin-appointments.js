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
  document.querySelectorAll(".error").forEach(function (span) {
    span.textContent = "";
  });
}

function setError(field, msg) {
  document.querySelector('[data-error="' + field + '"]').textContent = msg;
}

function findUser(id) {
  const found = db.users.filter(function (u) {
    return u.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

function findAppointment(id) {
  const found = db.appointments.filter(function (a) {
    return a.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

function todayStr() {
  const now = new Date();
  const month = ("0" + (now.getMonth() + 1)).slice(-2);
  const day = ("0" + now.getDate()).slice(-2);
  return now.getFullYear() + "-" + month + "-" + day;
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

  // copy the list, then sort it newest first
  const list = db.appointments.slice();
  list.sort(function (a, b) {
    const keyA = a.date + " " + a.time;
    const keyB = b.date + " " + b.time;
    if (keyA < keyB) return 1;
    if (keyA > keyB) return -1;
    return 0;
  });

  const shownList = list.filter(function (a) {
    const text = (a.patientName + " " + a.doctorName + " " + a.specialtyName).toLowerCase();
    if (status !== "all" && a.status !== status) return false;
    return text.indexOf(q) !== -1;
  });

  let html = "";
  shownList.forEach(function (a) {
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
  });

  document.getElementById("appointments-body").innerHTML = html;
  document.getElementById("count").textContent = shownList.length + " appointment(s)";

  const empty = document.getElementById("empty-msg");
  if (shownList.length > 0) {
    empty.classList.add("hidden");
  } else {
    empty.classList.remove("hidden");
  }
}

/* ---------- Form ---------- */

function fillSelects() {
  let patientsHtml = '<option value="">Select patient</option>';
  let doctorsHtml = '<option value="">Select doctor</option>';

  db.users.forEach(function (u) {
    if (u.role === "patient") {
      patientsHtml += '<option value="' + u.id + '">' + u.name + "</option>";
    }
    if (u.role === "doctor") {
      doctorsHtml += '<option value="' + u.id + '">' + u.name + " - " + u.doctorInfo.specialtyName + "</option>";
    }
  });

  document.getElementById("patientId").innerHTML = patientsHtml;
  document.getElementById("doctorId").innerHTML = doctorsHtml;
}

function fillTimes(doctorId, selected) {
  const doctor = findUser(Number(doctorId));
  let html = '<option value="">Select time</option>';

  if (doctor !== null) {
    doctor.doctorInfo.availableTimes.forEach(function (t) {
      if (t === selected) {
        html += '<option value="' + t + '" selected>' + t + "</option>";
      } else {
        html += '<option value="' + t + '">' + t + "</option>";
      }
    });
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
  fillTimes("", "");
  clearErrors();
  openForm();
}

function editAppointment(id) {
  const a = findAppointment(id);
  if (a === null) return;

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

  if (patient === null) {
    setError("patientId", "Select a patient.");
    ok = false;
  }

  if (doctor === null) {
    setError("doctorId", "Select a doctor.");
    ok = false;
  }

  if (d.date === "") {
    setError("date", "Date is required.");
    ok = false;
  } else if (editId === null && d.date < todayStr()) {
    setError("date", "Date can't be in the past.");
    ok = false;
  } else if (doctor !== null && doctor.doctorInfo.availableDays.indexOf(dayName(d.date)) === -1) {
    setError("date", "Doctor is not available on " + dayName(d.date) + ".");
    ok = false;
  }

  if (d.time === "") {
    setError("time", "Select a time.");
    ok = false;
  } else {
    const sameSlot = db.appointments.filter(function (a) {
      return a.doctorId === d.doctorId && a.date === d.date && a.time === d.time
        && a.status !== "cancelled" && a.id !== editId;
    });
    if (sameSlot.length > 0) {
      setError("time", "This slot is already booked.");
      ok = false;
    }
  }

  return ok;
}

/* ---------- Save / Status / Delete ---------- */

function saveAppointment(d) {
  const patient = findUser(d.patientId);
  const doctor = findUser(d.doctorId);

  if (editId !== null) {
    const a = findAppointment(editId);

    // change the fee only if the doctor changed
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

  const a = findAppointment(id);
  if (a !== null) a.status = newStatus;

  save();
  render();
  showToast("Status changed to " + newStatus + ".", "success");
}

function deleteAppointment(id) {
  if (!confirm("Delete this appointment?")) return;

  db.appointments = db.appointments.filter(function (a) {
    return a.id !== id;
  });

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