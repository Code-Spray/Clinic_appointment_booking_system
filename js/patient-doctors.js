// Patient doctors page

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

function listToText(list) {
  let text = "";
  list.forEach(function (item, i) {
    if (i > 0) text += ", ";
    text += item;
  });
  return text;
}

function initials(name) {
  const words = name.replace("Dr. ", "").split(" ");
  let result = words[0].charAt(0);
  if (words.length > 1) result += words[1].charAt(0);
  return result;
}

function showDoctors() {
  const doctors = db.users.filter(function (u) {
    return u.role === "doctor" && u.doctorInfo.isActive;
  });

  if (doctors.length === 0) {
    document.getElementById("doctorsGrid").innerHTML = '<p class="empty">No doctors available.</p>';
    return;
  }

  let html = "";
  doctors.forEach(function (d) {
    const info = d.doctorInfo;

    html += '<article class="card doctor-card">' +
      '<div class="avatar">' + esc(initials(d.name)) + '</div>' +
      '<h3>' + esc(d.name) + '</h3>' +
      '<p class="specialty">' + esc(info.specialtyName) + '</p>' +
      '<p class="muted">Rating ' + info.rating + ' (' + info.reviewsCount + ' reviews) · ' + info.experienceYears + ' years</p>' +
      '<p class="muted">' + info.consultationFee + ' EGP · ' + esc(info.clinicAddress) + '</p>' +
      '<p class="muted">Works: ' + esc(listToText(info.availableDays)) + '</p>' +
      '<a class="btn btn-primary" href="bookappointment.html?doctor=' + d.id + '">Book</a>' +
      '</article>';
  });

  document.getElementById("doctorsGrid").innerHTML = html;
}

if (me !== null && me.role === "patient") showDoctors();