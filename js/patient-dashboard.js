// Patient dashboard page

const db = JSON.parse(localStorage.getItem("data"));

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

function showDashboard() {
  const mine = db.appointments.filter(function (a) {
    return a.patientId === me.id;
  });

  const upcoming = mine.filter(isUpcoming);
  upcoming.sort(compareDates);

  const completed = mine.filter(function (a) {
    return a.status === "completed";
  });

  const pending = mine.filter(function (a) {
    return a.status === "pending";
  });

  // next appointment card
  if (upcoming.length > 0) {
    const next = upcoming[0];
    document.getElementById("nextDate").textContent = formatDate(next.date);
    document.getElementById("nextInfo").textContent = next.doctorName + " · " + formatTime(next.time);
  } else {
    document.getElementById("nextDate").textContent = "—";
    document.getElementById("nextInfo").textContent = "No upcoming appointments";
  }

  document.getElementById("completedCount").textContent = completed.length;
  document.getElementById("pendingCount").textContent = pending.length;

  // upcoming list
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
      '</div>';
  });
  document.getElementById("upcomingList").innerHTML = html;
}

if (me !== null && me.role === "patient") showDashboard();