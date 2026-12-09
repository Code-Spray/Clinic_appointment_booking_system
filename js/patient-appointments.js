// Patient "My Appointments" page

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

// one appointment box (the cancel button is only for upcoming ones)
function appointmentHtml(a, canCancel) {
  let cancelButton = "";
  if (canCancel) {
    cancelButton = '<button type="button" class="btn btn-outline" onclick="cancelAppointment(' + a.id + ')">Cancel</button>';
  }

  return '<div class="appt-item">' +
    '<div>' +
    '<h3>' + esc(a.doctorName) + ' <span class="status status-' + a.status + '">' + a.status + '</span></h3>' +
    '<p class="muted">' + esc(a.specialtyName) + '</p>' +
    '<p class="muted">' + formatDate(a.date) + ' · ' + formatTime(a.time) + ' · ' + a.fee + ' EGP</p>' +
    '</div>' +
    cancelButton +
    '</div>';
}

function showAppointments() {
  const mine = db.appointments.filter(function (a) {
    return a.patientId === me.id;
  });

  const upcoming = mine.filter(isUpcoming);
  upcoming.sort(compareDates);

  const past = mine.filter(function (a) {
    return !isUpcoming(a);
  });
  past.sort(compareDates);
  past.reverse(); // newest first

  let upcomingHtml = "";
  upcoming.forEach(function (a) {
    upcomingHtml += appointmentHtml(a, true);
  });
  if (upcomingHtml === "") upcomingHtml = '<p class="empty">No upcoming appointments.</p>';
  document.getElementById("upcomingList").innerHTML = upcomingHtml;

  let pastHtml = "";
  past.forEach(function (a) {
    pastHtml += appointmentHtml(a, false);
  });
  if (pastHtml === "") pastHtml = '<p class="empty">No past appointments.</p>';
  document.getElementById("pastList").innerHTML = pastHtml;
}

function cancelAppointment(id) {
  if (!confirm("Cancel this appointment?")) return;

  const found = db.appointments.filter(function (a) {
    return a.id === id && a.patientId === me.id;
  });
  if (found.length > 0) found[0].status = "cancelled";

  save();
  showAppointments();
}

if (me !== null && me.role === "patient") showAppointments();