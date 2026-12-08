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

function findSpecialty(id) {
  const found = db.specialties.filter(function (s) {
    return s.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

function countDoctors(specId) {
  const list = db.users.filter(function (u) {
    return u.role === "doctor" && u.doctorInfo.specialtyId === specId;
  });
  return list.length;
}

/* ---------- Show list ---------- */

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();

  const shownList = db.specialties.filter(function (s) {
    const text = (s.name + " " + s.nameAr + " " + s.description).toLowerCase();
    return text.indexOf(q) !== -1;
  });

  let html = "";
  shownList.forEach(function (s) {
    html += `
      <tr>
        <td>${s.name}</td>
        <td>${s.nameAr}</td>
        <td>${s.description}</td>
        <td>${countDoctors(s.id)}</td>
        <td class="actions">
          <button class="btn btn-small btn-secondary" onclick="editSpecialty(${s.id})">Edit</button>
          <button class="btn btn-small btn-danger" onclick="deleteSpecialty(${s.id})">Delete</button>
        </td>
      </tr>`;
  });

  document.getElementById("specialties-body").innerHTML = html;
  document.getElementById("count").textContent = shownList.length + " specialty(ies)";

  const empty = document.getElementById("empty-msg");
  if (shownList.length > 0) {
    empty.classList.add("hidden");
  } else {
    empty.classList.remove("hidden");
  }
}

/* ---------- Form ---------- */

function openForm() {
  const section = document.getElementById("form-section");
  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("form-section").classList.add("hidden");
  document.getElementById("specialty-form").reset();
  clearErrors();
}

function openAdd() {
  editId = null;
  document.getElementById("form-title").textContent = "Add Specialty";
  document.getElementById("specialty-form").reset();
  clearErrors();
  openForm();
}

function editSpecialty(id) {
  const s = findSpecialty(id);
  if (s === null) return;

  editId = id;
  document.getElementById("form-title").textContent = "Edit Specialty";
  document.getElementById("name").value = s.name;
  document.getElementById("nameAr").value = s.nameAr;
  document.getElementById("description").value = s.description;
  clearErrors();
  openForm();
}

function readForm() {
  return {
    name: document.getElementById("name").value.trim(),
    nameAr: document.getElementById("nameAr").value.trim(),
    description: document.getElementById("description").value.trim(),
  };
}

/* ---------- Validation ---------- */

function validate(d) {
  clearErrors();
  let ok = true;

  if (d.name.length < 2) {
    setError("name", "Name must be at least 2 characters.");
    ok = false;
  } else {
    const sameName = db.specialties.filter(function (s) {
      return s.name.toLowerCase() === d.name.toLowerCase() && s.id !== editId;
    });
    if (sameName.length > 0) {
      setError("name", "This specialty already exists.");
      ok = false;
    }
  }

  if (d.nameAr === "") {
    setError("nameAr", "Arabic name is required.");
    ok = false;
  }

  if (d.description.length < 10) {
    setError("description", "Description must be at least 10 characters.");
    ok = false;
  }

  return ok;
}

/* ---------- Save / Delete ---------- */

function saveSpecialty(d) {
  if (editId !== null) {
    const s = findSpecialty(editId);
    const oldName = s.name;

    s.name = d.name;
    s.nameAr = d.nameAr;
    s.description = d.description;

    // update the copied names in doctors and appointments
    db.users.forEach(function (u) {
      if (u.role === "doctor" && u.doctorInfo.specialtyId === editId) {
        u.doctorInfo.specialtyName = d.name;
      }
    });

    db.appointments.forEach(function (a) {
      if (a.specialtyName === oldName) {
        a.specialtyName = d.name;
      }
    });

    showToast("Specialty updated.", "success");
  } else {
    db.meta.lastSpecialtyId = db.meta.lastSpecialtyId + 1;
    db.specialties.push({
      id: db.meta.lastSpecialtyId,
      name: d.name,
      nameAr: d.nameAr,
      description: d.description,
    });
    showToast("Specialty added.", "success");
  }

  save();
}

function deleteSpecialty(id) {
  const count = countDoctors(id);
  if (count > 0) {
    showToast("Can't delete: " + count + " doctor(s) use this specialty.", "error");
    return;
  }

  if (!confirm("Delete this specialty?")) return;

  db.specialties = db.specialties.filter(function (s) {
    return s.id !== id;
  });

  save();
  render();
  showToast("Specialty deleted.", "success");
}

/* ---------- Events ---------- */

document.getElementById("new-specialty-btn").onclick = openAdd;
document.getElementById("cancel-btn").onclick = closeForm;
document.getElementById("search").oninput = render;

document.getElementById("specialty-form").onsubmit = function (e) {
  e.preventDefault();
  const d = readForm();

  if (!validate(d)) return;

  saveSpecialty(d);
  closeForm();
  render();
};

render();