// Patient book appointment page

const db = JSON.parse(localStorage.getItem("data"));

function save() {
  localStorage.setItem("data", JSON.stringify(db));
}

function findUser(id) {
  const found = db.users.filter(function (u) {
    return u.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

const me = findUser(db.currentUser);

const specialtySel = document.getElementById("specialty");
const doctorSel = document.getElementById("doctor");
const dateIn = document.getElementById("date");
const timeSel = document.getElementById("time");
const notesIn = document.getElementById("notes");
const hint = document.getElementById("hint");

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function today() {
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

function listToText(list) {
  let text = "";
  list.forEach(function (item, i) {
    if (i > 0) text += ", ";
    text += item;
  });
  return text;
}

// "14:30" -> "2:30 PM"
function formatTime(t) {
  const parts = t.split(":");
  let hour = Number(parts[0]);
  const minutes = parts[1];
  let ampm = "AM";
  if (hour >= 12) ampm = "PM";
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return hour + ":" + minutes + " " + ampm;
}

function showMsg(text, isError) {
  const m = document.getElementById("message");
  m.textContent = text;
  if (isError) {
    m.className = "message error";
  } else {
    m.className = "message";
  }
}

// the page url may look like: bookappointment.html?doctor=5
function getPresetDoctorId() {
  const query = window.location.search;
  if (query.indexOf("?doctor=") !== 0) return 0;
  return Number(query.slice(8));
}

function getActiveDoctors() {
  return db.users.filter(function (u) {
    return u.role === "doctor" && u.doctorInfo.isActive;
  });
}

// the doctor chosen in the doctor select (or null)
function selectedDoctor() {
  const id = Number(doctorSel.value);
  const found = getActiveDoctors().filter(function (d) {
    return d.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

/* ---------- Fill the selects ---------- */

// only specialties that have at least one active doctor
function fillSpecialties() {
  const doctors = getActiveDoctors();
  let html = '<option value="">Select specialty</option>';

  db.specialties.forEach(function (s) {
    const withSpecialty = doctors.filter(function (d) {
      return d.doctorInfo.specialtyId === s.id;
    });
    if (withSpecialty.length > 0) {
      html += '<option value="' + s.id + '">' + esc(s.name) + '</option>';
    }
  });

  specialtySel.innerHTML = html;
}

function fillDoctors() {
  const specId = Number(specialtySel.value);
  const list = getActiveDoctors().filter(function (d) {
    return d.doctorInfo.specialtyId === specId;
  });

  let html = '<option value="">Select doctor</option>';
  list.forEach(function (d) {
    html += '<option value="' + d.id + '">' + esc(d.name) + '</option>';
  });

  doctorSel.innerHTML = html;
  doctorSel.disabled = specId === 0;
}

// only the times that are still free
function fillTimes() {
  const doctor = selectedDoctor();
  timeSel.innerHTML = '<option value="">Select time</option>';
  if (doctor === null || dateIn.value === "") return;

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isToday = dateIn.value === today();

  const bookedTimes = [];
  db.appointments.forEach(function (a) {
    if (a.doctorId === doctor.id && a.date === dateIn.value && a.status !== "cancelled") {
      bookedTimes.push(a.time);
    }
  });

  // time ranges the doctor blocked for this date (doctor dashboard > time slots)
  const blocked = (db.timeSlots || []).filter(function (s) {
    return s.doctorId === doctor.id && s.date === dateIn.value && !s.isAvailable;
  });

  let html = "";
  doctor.doctorInfo.availableTimes.forEach(function (t) {
    const parts = t.split(":");
    const minutes = Number(parts[0]) * 60 + Number(parts[1]);
    const passed = isToday && minutes <= nowMinutes;

    const isBlocked = blocked.some(function (s) {
      return t >= s.start && t < s.end;
    });

    if (bookedTimes.indexOf(t) === -1 && !passed && !isBlocked) {
      html += '<option value="' + t + '">' + formatTime(t) + '</option>';
    }
  });

  if (html === "") {
    timeSel.innerHTML = '<option value="">No free times on this day</option>';
    return;
  }
  timeSel.innerHTML = '<option value="">Select time</option>' + html;
}

/* ---------- Checks ---------- */

// clears the date if it's in the past or the doctor doesn't work that day
function checkDate() {
  if (dateIn.value === "") return true;

  if (dateIn.value < today()) {
    showMsg("You can't book a date in the past.", true);
    dateIn.value = "";
    return false;
  }

  const doctor = selectedDoctor();
  if (doctor !== null && doctor.doctorInfo.availableDays.indexOf(dayName(dateIn.value)) === -1) {
    showMsg(doctor.name + " is not available on " + dayName(dateIn.value) + ".", true);
    dateIn.value = "";
    return false;
  }

  showMsg("", false);
  return true;
}

/* ---------- Events ---------- */

function specialtyChanged() {
  fillDoctors();
  doctorChanged();
}

function doctorChanged() {
  const doctor = selectedDoctor();
  if (doctor !== null) {
    hint.textContent = doctor.name + " works on: " + listToText(doctor.doctorInfo.availableDays);
  } else {
    hint.textContent = "Choose a doctor to see their working days.";
  }
  checkDate();
  fillTimes();
}

function dateChanged() {
  checkDate();
  fillTimes();
}

function bookAppointment(e) {
  e.preventDefault();

  const doctor = selectedDoctor();
  const date = dateIn.value;
  const time = timeSel.value;

  if (doctor === null || date === "" || time === "") {
    showMsg("Please choose a specialty, doctor, date and time.", true);
    return;
  }

  if (date < today()) {
    showMsg("You can't book a date in the past.", true);
    return;
  }

  if (doctor.doctorInfo.availableDays.indexOf(dayName(date)) === -1) {
    showMsg(doctor.name + " is not available on " + dayName(date) + ".", true);
    return;
  }

  const taken = db.appointments.filter(function (a) {
    return a.doctorId === doctor.id && a.date === date && a.time === time && a.status !== "cancelled";
  });
  const blockedNow = (db.timeSlots || []).filter(function (s) {
    return s.doctorId === doctor.id && s.date === date && !s.isAvailable && time >= s.start && time < s.end;
  });
  if (blockedNow.length > 0) {
    showMsg("The doctor is not available at this time, please choose another one.", true);
    fillTimes();
    return;
  }

  if (taken.length > 0) {
    showMsg("This time was just booked, please choose another one.", true);
    fillTimes();
    return;
  }

  db.meta.lastAppointmentId = db.meta.lastAppointmentId + 1;
  db.appointments.push({
    id: db.meta.lastAppointmentId,
    patientId: me.id,
    patientName: me.name,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialtyName: doctor.doctorInfo.specialtyName,
    date: date,
    time: time,
    status: "pending",
    fee: doctor.doctorInfo.consultationFee,
    paymentMethod: "cash",
    notes: notesIn.value.trim(),
    createdAt: today()
  });

  save();
  window.location.href = "myappointments.html";
}

/* ---------- Start ---------- */

function startBooking() {
  dateIn.min = today();
  fillSpecialties();

  // coming from the doctors page
  const presetId = getPresetDoctorId();
  const preset = getActiveDoctors().filter(function (d) {
    return d.id === presetId;
  });
  if (preset.length > 0) {
    specialtySel.value = preset[0].doctorInfo.specialtyId;
    fillDoctors();
    doctorSel.value = preset[0].id;
  }
  doctorChanged();

  specialtySel.onchange = specialtyChanged;
  doctorSel.onchange = doctorChanged;
  dateIn.onchange = dateChanged;
  document.getElementById("bookingForm").onsubmit = bookAppointment;
}

if (me !== null && me.role === "patient") startBooking();