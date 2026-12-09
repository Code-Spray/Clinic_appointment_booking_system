// Patient profile page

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

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function listToText(list) {
  let text = "";
  list.forEach(function (item, i) {
    if (i > 0) text += ", ";
    text += item;
  });
  return text;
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

function formatDate(dateStr) {
  return dayName(dateStr) + ", " + dateStr;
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

function isUpcoming(a) {
  const active = a.status === "pending" || a.status === "confirmed";
  return active && a.date >= today();
}

// oldest first
function compareDates(a, b) {
  const keyA = a.date + " " + a.time;
  const keyB = b.date + " " + b.time;
  if (keyA < keyB) return -1;
  if (keyA > keyB) return 1;
  return 0;
}

const nameIn = document.getElementById("name");
const emailIn = document.getElementById("email");
const phoneIn = document.getElementById("phone");
const addressIn = document.getElementById("address");

function showProfile() {
  nameIn.value = me.name;
  emailIn.value = me.email;
  phoneIn.value = me.phone;
  addressIn.value = me.address;
}

// blood type, allergies and medical history (read only)
function showMedicalInfo() {
  const info = me.patientInfo;

  let bloodType = info.bloodType;
  if (bloodType === "") bloodType = "Not set";

  let allergies = "None";
  if (info.allergies.length > 0) allergies = listToText(info.allergies);

  let history = "None";
  if (info.medicalHistory.length > 0) history = listToText(info.medicalHistory);

  document.getElementById("medicalInfo").innerHTML =
    '<p class="muted">Blood type: ' + esc(bloodType) + '</p>' +
    '<p class="muted">Allergies: ' + esc(allergies) + '</p>' +
    '<p class="muted">Medical history: ' + esc(history) + '</p>';
}

function showUpcoming() {
  const upcoming = db.appointments.filter(function (a) {
    return a.patientId === me.id && isUpcoming(a);
  });
  upcoming.sort(compareDates);

  if (upcoming.length === 0) {
    document.getElementById("upcomingList").innerHTML =
      '<p class="empty">No upcoming appointments. <a href="bookappointment.html">Book one</a></p>';
    return;
  }

  let html = "";
  upcoming.forEach(function (a) {
    html += '<div class="appt-item">' +
      '<div>' +
      '<h3>' + esc(a.doctorName) + ' <span class="status status-' + a.status + '">' + a.status + '</span></h3>' +
      '<p class="muted">' + esc(a.specialtyName) + '</p>' +
      '<p class="muted">' + formatDate(a.date) + ' · ' + formatTime(a.time) + ' · ' + a.fee + ' EGP</p>' +
      '</div>' +
      '<button type="button" class="btn btn-outline" onclick="cancelAppointment(' + a.id + ')">Cancel</button>' +
      '</div>';
  });
  document.getElementById("upcomingList").innerHTML = html;
}

function cancelAppointment(id) {
  if (!confirm("Cancel this appointment?")) return;

  const found = db.appointments.filter(function (a) {
    return a.id === id && a.patientId === me.id;
  });
  if (found.length > 0) found[0].status = "cancelled";

  save();
  showUpcoming();
}

function saveProfile(e) {
  e.preventDefault();

  const name = nameIn.value.trim();
  const phone = phoneIn.value.trim();
  const address = addressIn.value.trim();

  if (name.length < 3) {
    showMsg("Name must be at least 3 characters.", true);
    return;
  }
  if (phone.length !== 11 || isNaN(phone)) {
    showMsg("Phone must be 11 digits.", true);
    return;
  }

  me.name = name;
  me.phone = phone;
  me.address = address;

  // keep the copied name in this patient's appointments
  db.appointments.forEach(function (a) {
    if (a.patientId === me.id) a.patientName = name;
  });

  save();
  showMsg("Profile saved.", false);
}

function startProfile() {
  showProfile();
  showMedicalInfo();
  showUpcoming();
  document.getElementById("profileForm").onsubmit = saveProfile;
}

if (me !== null && me.role === "patient") startProfile();