const modal = document.getElementById("appointmentModal");
const form = document.getElementById("appointmentForm");
const doctorModal = document.getElementById("doctorModal");
const doctorForm = document.getElementById("doctorForm");
const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

function dateInKolkata() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

const patientRecords = [
  { name: "Emma Wilson", initials: "EW", age: "38", specialty: "Cardiology", lastVisit: "28 Nov 2026", phone: "+1 555 014 018", status: "Active", avatar: "coral" },
  { name: "James Davis", initials: "JD", age: "45", specialty: "Neurology", lastVisit: "27 Nov 2026", phone: "+1 555 014 024", status: "Waiting", avatar: "mint" },
  { name: "Olivia Lee", initials: "OL", age: "32", specialty: "General Medicine", lastVisit: "24 Nov 2026", phone: "+1 555 014 031", status: "Active", avatar: "lavender" },
  { name: "William Brown", initials: "WB", age: "52", specialty: "Dental Care", lastVisit: "22 Nov 2026", phone: "+1 555 014 077", status: "Inactive", avatar: "blue-avatar" },
  { name: "Sophia Allen", initials: "SA", age: "29", specialty: "Neurology", lastVisit: "20 Nov 2026", phone: "+1 555 014 092", status: "Active", avatar: "yellow" }
];
const appointmentRecords = [];

const today = new Date();
const formattedDate = today.toLocaleDateString("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata"
});
document.getElementById("todayDate").textContent = formattedDate.toUpperCase();
document.getElementById("appointmentDate").textContent = formattedDate;

function updateGreeting() {
  const hour = Number(new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hourCycle: "h23"
  }).format(new Date()));
  const greeting = hour < 5 || hour >= 21
    ? "Good night"
    : hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const greetingTitle = document.getElementById("greetingTitle");
  if (greetingTitle) greetingTitle.textContent = greeting;
}

updateGreeting();
window.setInterval(updateGreeting, 60_000);

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  const dateInput = form.elements.date;
  dateInput.value = today.toISOString().slice(0, 10);
  setTimeout(() => form.elements.patient.focus(), 100);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  form.reset();
}

function openDoctorModal() {
  doctorForm.reset();
  doctorModal.classList.add("open");
  doctorModal.setAttribute("aria-hidden", "false");
  setTimeout(() => doctorForm.elements.name.focus(), 100);
}

function closeDoctorModal() {
  doctorModal.classList.remove("open");
  doctorModal.setAttribute("aria-hidden", "true");
  doctorForm.reset();
}

function closePatientProfile() {
  const patientProfileModal = document.getElementById("patientProfileModal");
  patientProfileModal.classList.remove("open");
  patientProfileModal.setAttribute("aria-hidden", "true");
}

function closeDoctorSchedule() {
  const doctorScheduleModal = document.getElementById("doctorScheduleModal");
  doctorScheduleModal.classList.remove("open");
  doctorScheduleModal.setAttribute("aria-hidden", "true");
}

function scheduleTimeInMinutes(appointment) {
  if (!appointment.time) return Number.MAX_SAFE_INTEGER;
  const [hours, minutes] = appointment.time.split(":").map(Number);
  const normalizedHours = (hours % 12) + (appointment.period === "PM" ? 12 : 0);
  return normalizedHours * 60 + minutes;
}

function openDoctorSchedule(doctorName) {
  const doctor = doctorsData.find(record => record.name === doctorName);
  if (!doctor) {
    showToast("Doctor not found", "This doctor is no longer in the directory.");
    return;
  }

  const modal = document.getElementById("doctorScheduleModal");
  const list = document.getElementById("doctorScheduleList");
  const records = appointmentRecords
    .filter(appointment => appointment.doctor === doctor.name)
    .sort((first, second) =>
      (first.date || "").localeCompare(second.date || "") ||
      scheduleTimeInMinutes(first) - scheduleTimeInMinutes(second)
    );

  document.getElementById("doctorScheduleTitle").textContent = `${doctor.name}'s schedule`;
  document.getElementById("doctorScheduleSubtitle").textContent = doctor.specialty;
  list.replaceChildren();

  if (!records.length) {
    const empty = document.createElement("div");
    empty.className = "schedule-empty";
    const title = document.createElement("strong");
    title.textContent = "No appointments scheduled";
    const description = document.createElement("p");
    description.textContent = "Appointments assigned to this doctor will appear here.";
    empty.append(title, description);
    list.append(empty);
  } else {
    records.forEach(appointment => {
      const row = document.createElement("article");
      row.className = "schedule-row";

      const date = document.createElement("div");
      date.className = "schedule-date";
      date.textContent = appointment.date
        ? new Date(`${appointment.date}T12:00:00`).toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
          weekday: "short",
          day: "numeric",
          month: "short"
        })
        : "Date not set";

      const details = document.createElement("div");
      details.className = "schedule-details";
      const patient = document.createElement("strong");
      patient.textContent = appointment.patient;
      const visit = document.createElement("span");
      visit.textContent = appointment.visitType;
      details.append(patient, visit);

      const time = document.createElement("time");
      time.textContent = appointment.time
        ? `${appointment.time}${appointment.period ? ` ${appointment.period}` : ""}`
        : "Time not set";

      const status = document.createElement("span");
      status.className = `status ${appointment.status}`;
      status.textContent = statusNames[appointment.status] || "Confirmed";
      row.append(date, details, time, status);
      list.append(row);
    });
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function openPatientProfile(patientName) {
  const patient = patientRecords.find(record => record.name === patientName);
  if (!patient) {
    showToast("Patient not found", "This patient is no longer in the directory.");
    return;
  }

  const modal = document.getElementById("patientProfileModal");
  const body = document.getElementById("patientProfileBody");
  const appointments = appointmentRecords.filter(appointment => appointment.patient === patient.name);

  body.replaceChildren();

  const identity = document.createElement("div");
  identity.className = "patient-profile-identity";
  identity.innerHTML = `<div class="patient-avatar ${patient.avatar}">${escapeHtml(patient.initials)}</div>`;
  const identityText = document.createElement("div");
  const name = document.createElement("h3");
  name.textContent = patient.name;
  const specialty = document.createElement("p");
  specialty.textContent = patient.specialty;
  identityText.append(name, specialty);
  identity.append(identityText);
  body.append(identity);

  const details = document.createElement("div");
  details.className = "patient-profile-details";
  [
    ["Age", `${patient.age} years`],
    ["Phone", patient.phone],
    ["Primary department", patient.specialty],
    ["Last visit", patient.lastVisit],
    ["Patient status", patient.status]
  ].forEach(([label, value]) => {
    const item = document.createElement("div");
    const term = document.createElement("span");
    term.textContent = label;
    const detail = document.createElement("strong");
    detail.textContent = value;
    item.append(term, detail);
    details.append(item);
  });
  body.append(details);

  const historyTitle = document.createElement("h3");
  historyTitle.className = "profile-history-title";
  historyTitle.textContent = "Appointments";
  body.append(historyTitle);

  if (appointments.length) {
    const history = document.createElement("div");
    history.className = "profile-appointment-history";
    appointments.forEach(appointment => {
      const item = document.createElement("div");
      item.className = "profile-history-item";
      const description = document.createElement("div");
      const visitType = document.createElement("strong");
      visitType.textContent = appointment.visitType;
      const doctor = document.createElement("span");
      doctor.textContent = appointment.doctor;
      description.append(visitType, doctor);
      const status = document.createElement("span");
      status.className = `status ${appointment.status}`;
      status.textContent = statusNames[appointment.status] || "Confirmed";
      item.append(description, status);
      history.append(item);
    });
    body.append(history);
  } else {
    const emptyHistory = document.createElement("p");
    emptyHistory.className = "profile-empty-history";
    emptyHistory.textContent = "No appointments are listed for this patient.";
    body.append(emptyHistory);
  }

  modal.dataset.patientName = patient.name;
  document.getElementById("patientProfileTitle").textContent = `${patient.name}'s profile`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function showToast(title, message) {
  toast.querySelector("strong").textContent = title;
  toast.querySelector("p").textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3500);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

document.getElementById("bookAppointmentBtn").addEventListener("click", openModal);
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.getElementById("doctorModalClose").addEventListener("click", closeDoctorModal);
document.getElementById("cancelDoctorModal").addEventListener("click", closeDoctorModal);
doctorModal.addEventListener("click", event => {
  if (event.target === doctorModal) closeDoctorModal();
});
document.getElementById("patientProfileClose").addEventListener("click", closePatientProfile);
document.getElementById("patientProfileDone").addEventListener("click", closePatientProfile);
document.getElementById("patientProfileModal").addEventListener("click", event => {
  if (event.target.id === "patientProfileModal") closePatientProfile();
});
document.getElementById("doctorScheduleClose").addEventListener("click", closeDoctorSchedule);
document.getElementById("doctorScheduleDone").addEventListener("click", closeDoctorSchedule);
document.getElementById("doctorScheduleModal").addEventListener("click", event => {
  if (event.target.id === "doctorScheduleModal") closeDoctorSchedule();
});
document.getElementById("patientProfileBook").addEventListener("click", () => {
  const patient = patientRecords.find(record =>
    record.name === document.getElementById("patientProfileModal").dataset.patientName
  );
  if (!patient) return;

  closePatientProfile();
  form.reset();
  form.elements.patient.value = patient.name;
  form.elements.phone.value = patient.phone;
  if ([...form.elements.department.options].some(option => option.value === patient.specialty)) {
    form.elements.department.value = patient.specialty;
  }
  const doctor = doctorsData.find(record => record.specialty === patient.specialty);
  if (doctor && [...form.elements.doctor.options].some(option => option.value === doctor.name)) {
    form.elements.doctor.value = doctor.name;
  }
  openModal();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const patientName = data.get("patient").trim();
  const time = data.get("time");
  const department = data.get("department");
  const doctor = data.get("doctor");
  const initials = patientName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const [hourText, minuteText] = time.split(":");
  let hour = Number(hourText);
  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;

  const row = document.createElement("article");
  row.className = "appointment-row";
  row.dataset.status = "confirmed";
  row.innerHTML = `
    <time><strong>${hour}:${minuteText}</strong><span>${period}</span></time>
    <div class="patient-avatar blue-avatar">${initials}</div>
    <div class="patient-info"><strong>${patientName}</strong><span>${department} appointment</span></div>
    <div class="doctor-info"><span>${doctor}</span><small>${department}</small></div>
    <span class="status confirmed">Confirmed</span>
    <button class="more-button" type="button" aria-label="Appointment actions" aria-haspopup="menu" aria-expanded="false">•••</button>
  `;
  row.dataset.appointmentId = `${patientName}|${hourText}:${minuteText}`;
  appointmentRecords.push({
    id: row.dataset.appointmentId,
    patient: patientName,
    visitType: `${department} appointment`,
    doctor,
    status: "confirmed",
    date: data.get("date"),
    time: `${hourText}:${minuteText}`,
    period
  });
  const appointmentList = document.getElementById("appointmentList") || document.getElementById("appointmentPageList");
  if (appointmentList) appointmentList.prepend(row);
  appointmentStatuses.set(row.dataset.appointmentId, "confirmed");

  const total = document.getElementById("totalAppointments");
  total.textContent = Number(total.textContent) + 1;
  closeModal();
  showToast("Appointment booked", `${patientName} is scheduled at ${hour}:${minuteText} ${period}.`);
});

const mainContent = document.getElementById("mainContent");
const defaultDoctors = [
  { name: "Dr. Robert Fox", specialty: "Cardiology", appointments: "12", rating: "4.9", avatar: "coral", email: "", phone: "" },
  { name: "Dr. Sarah Chen", specialty: "Neurology", appointments: "9", rating: "4.8", avatar: "mint", email: "", phone: "" },
  { name: "Dr. Michael Ross", specialty: "General Medicine", appointments: "15", rating: "4.7", avatar: "lavender", email: "", phone: "" },
  { name: "Dr. Anna Clark", specialty: "Dental Care", appointments: "8", rating: "4.9", avatar: "blue-avatar", email: "", phone: "" }
];

function readDoctors() {
  try {
    const saved = localStorage.getItem("medicare-doctors");
    if (!saved) return [...defaultDoctors];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.some(doctor =>
      typeof doctor.name !== "string" ||
      typeof doctor.specialty !== "string"
    )) {
      throw new Error("Saved doctor records have an invalid format.");
    }
    return parsed.map(doctor => ({ ...doctor, email: doctor.email || "", phone: doctor.phone || "" }));
  } catch (error) {
    showToast("Could not load doctors", error.message);
    return [...defaultDoctors];
  }
}

const doctorsData = readDoctors();
const doctorAvatarClasses = ["coral", "mint", "lavender", "blue-avatar", "yellow"];
doctorsData.forEach(doctor => {
  if (![...form.elements.doctor.options].some(option => option.value === doctor.name)) {
    form.elements.doctor.add(new Option(doctor.name, doctor.name));
  }
});

doctorForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(doctorForm);
  const name = data.get("name").trim();
  const specialty = data.get("specialty").trim();
  const email = data.get("email").trim().toLowerCase();
  const phone = data.get("phone").trim();

  if (doctorsData.some(doctor =>
    doctor.name.toLowerCase() === name.toLowerCase() ||
    (doctor.email && doctor.email.toLowerCase() === email)
  )) {
    showToast("Doctor already exists", "A doctor with this name or email is already in the directory.");
    return;
  }

  const doctor = {
    name,
    specialty,
    email,
    phone,
    appointments: "0",
    rating: "",
    avatar: doctorAvatarClasses[doctorsData.length % doctorAvatarClasses.length]
  };

  try {
    localStorage.setItem("medicare-doctors", JSON.stringify([...doctorsData, doctor]));
  } catch (error) {
    showToast("Could not save doctor", error.message || "Browser storage is unavailable.");
    return;
  }

  doctorsData.push(doctor);
  const appointmentDoctor = form.elements.doctor;
  if (![...appointmentDoctor.options].some(option => option.value === name)) {
    appointmentDoctor.add(new Option(name, name));
  }

  closeDoctorModal();
  renderView("doctors");
  showToast("Doctor added", `${name} is now in the doctor directory.`);
});

const appointmentStatuses = new Map();
const statusNames = {
  confirmed: "Confirmed",
  waiting: "Waiting",
  completed: "Completed",
  cancelled: "Cancelled"
};

function appointmentId(row) {
  if (row.dataset.appointmentId) return row.dataset.appointmentId;
  const patient = row.querySelector(".patient-info strong")?.textContent.trim() || "";
  const time = row.querySelector("time")?.textContent.replace(/\s+/g, " ").trim() || "";
  return `${patient}|${time}`;
}

function applyAppointmentStatus(row, status) {
  row.dataset.status = status;
  const badge = row.querySelector(".status");
  if (badge) {
    badge.className = `status ${status}`;
    badge.textContent = statusNames[status];
  }
}

mainContent.querySelectorAll(".appointment-row").forEach(row => {
  const id = appointmentId(row);
  row.dataset.appointmentId = id;
  appointmentStatuses.set(id, row.dataset.status || "confirmed");
  appointmentRecords.push({
    id,
    patient: row.querySelector(".patient-info strong")?.textContent.trim() || "",
    visitType: row.querySelector(".patient-info span")?.textContent.trim() || "Appointment",
    doctor: row.querySelector(".doctor-info span")?.textContent.trim() || "Doctor not specified",
    status: row.dataset.status || "confirmed",
    date: dateInKolkata(),
    time: row.querySelector("time strong")?.textContent.trim() || "",
    period: row.querySelector("time span")?.textContent.trim() || ""
  });
});

function closeAppointmentMenus() {
  mainContent.querySelectorAll(".appointment-menu").forEach(menu => menu.remove());
  mainContent.querySelectorAll(".more-button[aria-expanded='true']").forEach(button => button.setAttribute("aria-expanded", "false"));
}

function openAppointmentMenu(button) {
  const row = button.closest(".appointment-row");
  if (!row) return;

  const existing = row.querySelector(".appointment-menu");
  closeAppointmentMenus();
  if (existing) return;

  button.setAttribute("aria-expanded", "true");
  const menu = document.createElement("div");
  menu.className = "appointment-menu";
  menu.setAttribute("role", "menu");

  ["confirmed", "waiting", "completed", "cancelled"]
    .filter(status => status !== row.dataset.status)
    .forEach(status => {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "appointment-action";
      action.dataset.status = status;
      action.setAttribute("role", "menuitem");
      action.textContent = status === "confirmed" ? "Confirm appointment"
        : status === "waiting" ? "Mark as waiting"
          : status === "completed" ? "Mark as completed"
            : "Cancel appointment";
      menu.appendChild(action);
    });

  row.appendChild(menu);
  menu.querySelector("button")?.focus();
}

mainContent.addEventListener("click", event => {
  const menuButton = event.target.closest(".more-button");
  if (menuButton) {
    event.stopPropagation();
    openAppointmentMenu(menuButton);
    return;
  }

  const action = event.target.closest(".appointment-action");
  if (action) {
    const row = action.closest(".appointment-row");
    const status = action.dataset.status;
    if (!row || !statusNames[status]) return;

    const id = appointmentId(row);
    const patientName = row.querySelector(".patient-info strong")?.textContent.trim() || "Patient";
    appointmentStatuses.set(id, status);
    appointmentRecords.forEach(appointment => {
      if (appointment.id === id) appointment.status = status;
    });
    mainContent.querySelectorAll(".appointment-row").forEach(candidate => {
      if (appointmentId(candidate) === id) applyAppointmentStatus(candidate, status);
    });
    closeAppointmentMenus();

    const activeFilter = document.querySelector("#appointmentFilters .filter-button.active")?.dataset.filter;
    if (activeFilter && activeFilter !== "all") {
      mainContent.querySelectorAll(".appointment-row").forEach(candidate => {
        candidate.style.display = candidate.dataset.status === activeFilter ? "grid" : "none";
      });
    }

    showToast(`Appointment ${status}`, `${patientName}'s appointment is now ${statusNames[status].toLowerCase()}.`);
    return;
  }

  if (!event.target.closest(".appointment-menu")) closeAppointmentMenus();
});

document.addEventListener("click", event => {
  if (!event.target.closest(".appointment-row")) closeAppointmentMenus();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeAppointmentMenus();
});

const dashboardTemplate = mainContent.innerHTML;

function bindDashboardActions() {
  updateGreeting();
  const bookButton = document.getElementById("bookAppointmentBtn");
  if (bookButton) bookButton.addEventListener("click", openModal);

  bindOverviewPeriod();

  const viewAllButton = document.getElementById("viewAllBtn");
  if (viewAllButton) viewAllButton.addEventListener("click", () => {
    renderView("appointments");
  });

  const startVisitButton = document.getElementById("startVisitBtn");
  if (startVisitButton) startVisitButton.addEventListener("click", () => {
    showToast("Visit started", "James Davis has been moved to the active visit.");
  });

  document.getElementById("todayDate").textContent = formattedDate.toUpperCase();
  const appointmentDate = document.getElementById("appointmentDate");
  if (appointmentDate) appointmentDate.textContent = formattedDate;
}

const overviewPeriods = {
  today: { label: "Today", title: "Today's overview", total: 24, completed: 18, scheduled: 3, cancelled: 3 },
  week: { label: "This week", title: "This week's overview", total: 126, completed: 88, scheduled: 30, cancelled: 8 },
  month: { label: "This month", title: "This month's overview", total: 482, completed: 351, scheduled: 103, cancelled: 28 }
};
let selectedOverviewPeriod = "today";

function setOverviewPeriod(period) {
  const data = overviewPeriods[period];
  if (!data) return;
  selectedOverviewPeriod = period;

  document.getElementById("periodButton").innerHTML = `${data.label} <span>⌄</span>`;
  document.getElementById("overviewTitle").textContent = data.title;
  document.getElementById("overviewTotal").textContent = data.total;
  Object.entries(data).forEach(([key, value]) => {
    const count = document.querySelector(`[data-overview-count="${key}"]`);
    if (count) count.textContent = value;
  });

  const completedEnd = data.completed / data.total * 100;
  const scheduledEnd = completedEnd + data.scheduled / data.total * 100;
  document.getElementById("overviewDonut").style.background =
    `conic-gradient(#54bba0 0 ${completedEnd}%, #6688e8 ${completedEnd}% ${scheduledEnd}%, #aeb8ce ${scheduledEnd}% 100%)`;

  document.querySelectorAll("#periodMenu [data-period]").forEach(option => {
    option.setAttribute("aria-selected", String(option.dataset.period === period));
  });
}

function bindOverviewPeriod() {
  const button = document.getElementById("periodButton");
  const menu = document.getElementById("periodMenu");
  if (!button || !menu) return;
  setOverviewPeriod(selectedOverviewPeriod);

  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    menu.hidden = isOpen;
    if (!isOpen) menu.querySelector('[aria-selected="true"]')?.focus();
  });

  menu.querySelectorAll("[data-period]").forEach(option => {
    option.addEventListener("click", () => {
      setOverviewPeriod(option.dataset.period);
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
      button.focus();
    });
  });
}

function appointmentsView() {
  return `
    <div class="page-heading">
      <div><p class="eyebrow">SCHEDULE MANAGEMENT</p><h1>Appointments</h1></div>
      <button class="primary-button" id="appointmentPageBook"><span>+</span> Book Appointment</button>
    </div>
    <div class="view-toolbar">
      <div><h2>All appointments</h2><p>Manage visits scheduled for today</p></div>
      <div class="filter-group" id="appointmentFilters">
        <button class="filter-button active" data-filter="all">All</button>
        <button class="filter-button" data-filter="confirmed">Confirmed</button>
        <button class="filter-button" data-filter="waiting">Waiting</button>
        <button class="filter-button" data-filter="completed">Completed</button>
        <button class="filter-button" data-filter="cancelled">Cancelled</button>
      </div>
    </div>
    <section class="panel table-panel">
      <div class="appointment-list" id="appointmentPageList">
        ${document.querySelectorAll(".appointment-row").length ? Array.from(document.querySelectorAll(".appointment-row")).map((row) => row.outerHTML).join("") : `
          <article class="appointment-row" data-status="confirmed" data-search-item="Emma Wilson Dr. Robert Fox"><time><strong>09:00</strong><span>AM</span></time><div class="patient-avatar coral">EM</div><div class="patient-info"><strong>Emma Wilson</strong><span>General consultation</span></div><div class="doctor-info"><span>Dr. Robert Fox</span><small>Cardiology</small></div><span class="status confirmed">Confirmed</span><button class="more-button" type="button" aria-label="Appointment actions" aria-haspopup="menu" aria-expanded="false">•••</button></article>
          <article class="appointment-row" data-status="waiting" data-search-item="James Davis Dr. Sarah Chen"><time><strong>10:30</strong><span>AM</span></time><div class="patient-avatar mint">JD</div><div class="patient-info"><strong>James Davis</strong><span>Follow-up visit</span></div><div class="doctor-info"><span>Dr. Sarah Chen</span><small>Neurology</small></div><span class="status waiting">Waiting</span><button class="more-button" type="button" aria-label="Appointment actions" aria-haspopup="menu" aria-expanded="false">•••</button></article>
          <article class="appointment-row" data-status="confirmed" data-search-item="Olivia Lee Dr. Michael Ross"><time><strong>11:45</strong><span>AM</span></time><div class="patient-avatar lavender">OL</div><div class="patient-info"><strong>Olivia Lee</strong><span>Routine checkup</span></div><div class="doctor-info"><span>Dr. Michael Ross</span><small>General Medicine</small></div><span class="status confirmed">Confirmed</span><button class="more-button" type="button" aria-label="Appointment actions" aria-haspopup="menu" aria-expanded="false">•••</button></article>
        `}
      </div>
    </section>`;
}

function patientsView() {
  return `
    <div class="page-heading">
      <div><p class="eyebrow">PATIENT DIRECTORY</p><h1>Patients</h1></div>
      <button class="primary-button" id="addPatientBtn"><span>+</span> Add Patient</button>
    </div>
    <div class="view-toolbar"><div><h2>Registered patients</h2><p>${patientRecords.length} patients in the directory</p></div></div>
    <section class="panel table-panel">
      <table class="directory-table">
        <thead><tr><th>Patient</th><th>Age</th><th>Last visit</th><th>Phone</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${patientRecords.map(p => `<tr data-search-item="${escapeHtml(`${p.name} ${p.age} ${p.specialty} ${p.lastVisit} ${p.phone} ${p.status}`.toLowerCase())}"><td><div class="table-patient"><div class="patient-avatar ${p.avatar}">${p.initials}</div><div><strong>${p.name}</strong><small>${p.specialty}</small></div></div></td><td>${p.age}</td><td>${p.lastVisit}</td><td>${p.phone}</td><td><span class="status ${p.status === "Active" ? "confirmed" : p.status === "Waiting" ? "waiting" : "cancelled"}">${p.status}</span></td><td><button class="table-action" data-patient="${escapeHtml(p.name)}">View profile</button></td></tr>`).join("")}
        </tbody>
      </table>
    </section>`;
}

function doctorsView() {
  return `
    <div class="page-heading"><div><p class="eyebrow">MEDICAL STAFF</p><h1>Doctors</h1></div><button class="primary-button" id="addDoctorBtn"><span>+</span> Add Doctor</button></div>
    <div class="view-toolbar"><div><h2>Available doctors</h2><p>Specialists and schedules</p></div></div>
    <div class="directory-grid">
      ${doctorsData.map(doctor => {
        const initials = doctor.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
        return `
        <article class="directory-card" data-search-item="${escapeHtml(`${doctor.name} ${doctor.specialty} ${doctor.email || ""} ${doctor.phone || ""}`.toLowerCase())}">
          <div class="directory-card-head"><div class="patient-avatar ${doctorAvatarClasses.includes(doctor.avatar) ? doctor.avatar : "blue-avatar"}">${escapeHtml(initials)}</div><div><strong>${escapeHtml(doctor.name)}</strong><small>${escapeHtml(doctor.specialty)}</small></div></div>
          <div class="directory-meta"><div><span>Appointments today</span><strong>${escapeHtml(doctor.appointments || "0")}</strong></div><div><span>Patient rating</span><strong>${doctor.rating ? `★ ${escapeHtml(doctor.rating)}` : "New doctor"}</strong></div></div>
          <div class="card-actions"><button data-doctor="${escapeHtml(doctor.name)}">View schedule</button><button class="primary" data-book-doctor="${escapeHtml(doctor.name)}">Book visit</button></div>
        </article>`;
      }).join("")}
    </div>`;
}

function messagesView() {
  return `
    <div class="page-heading"><div><p class="eyebrow">COMMUNICATION</p><h1>Messages</h1></div></div>
    <section class="panel messages-layout">
      <aside class="conversation-list">
        <button class="conversation-item active" data-chat="Emma Wilson" data-search-item="Emma Wilson appointment confirmed"><div class="patient-avatar coral">EW</div><div><strong>Emma Wilson</strong><small>Appointment confirmed.</small></div></button>
        <button class="conversation-item" data-chat="James Davis" data-search-item="James Davis follow-up"><div class="patient-avatar mint">JD</div><div><strong>James Davis</strong><small>Thank you, doctor.</small></div></button>
        <button class="conversation-item" data-chat="Olivia Lee" data-search-item="Olivia Lee checkup"><div class="patient-avatar lavender">OL</div><div><strong>Olivia Lee</strong><small>Can I reschedule?</small></div></button>
      </aside>
      <div class="chat-panel">
        <header class="chat-header"><div class="patient-avatar coral" id="chatAvatar">EW</div><div><strong id="chatName">Emma Wilson</strong><small>Online</small></div></header>
        <div class="chat-messages" id="chatMessages"><div class="chat-bubble received">Hello Doctor, I wanted to confirm today's appointment.</div><div class="chat-bubble sent">Hello Emma. Your appointment is confirmed for 09:00 AM.</div><div class="chat-bubble received">Thank you! See you today.</div></div>
        <form class="chat-input" id="chatForm"><input id="chatInput" placeholder="Type a message..." autocomplete="off"><button type="submit">➤</button></form>
      </div>
    </section>`;
}

function settingsView() {
  return `
    <div class="page-heading"><div><p class="eyebrow">SYSTEM PREFERENCES</p><h1>Settings</h1></div></div>
    <div class="settings-grid">
      <section class="panel"><div class="panel-header compact"><h2>Notifications</h2></div><div class="setting-row"><div><strong>Email notifications</strong><span>Appointment and patient updates</span></div><button class="toggle on" aria-label="Toggle email notifications"></button></div><div class="setting-row"><div><strong>SMS reminders</strong><span>Send reminders to patients</span></div><button class="toggle on" aria-label="Toggle SMS reminders"></button></div><div class="setting-row"><div><strong>Desktop alerts</strong><span>Show incoming appointment alerts</span></div><button class="toggle" aria-label="Toggle desktop alerts"></button></div></section>
      <section class="panel"><div class="panel-header compact"><h2>Clinic preferences</h2></div><div class="setting-row"><div><strong>Dark interface</strong><span>Use the dark dashboard theme</span></div><button class="toggle on" aria-label="Toggle dark interface"></button></div><div class="setting-row"><div><strong>Automatic scheduling</strong><span>Suggest available appointment slots</span></div><button class="toggle" aria-label="Toggle automatic scheduling"></button></div><div class="setting-row"><div><strong>Online booking</strong><span>Allow patients to book remotely</span></div><button class="toggle on" aria-label="Toggle online booking"></button></div></section>
    </div>`;
}

function bindRenderedView(view) {
  if (view === "dashboard") {
    bindDashboardActions();
  } else if (view === "appointments") {
    document.getElementById("appointmentPageBook").addEventListener("click", openModal);
    document.querySelectorAll("#appointmentFilters .filter-button").forEach(button => {
      button.addEventListener("click", () => {
        document.querySelectorAll("#appointmentFilters .filter-button").forEach(b => b.classList.remove("active"));
        button.classList.add("active");
        const filter = button.dataset.filter;
        document.querySelectorAll("#appointmentPageList .appointment-row").forEach(row => {
          row.style.display = filter === "all" || row.dataset.status === filter ? "grid" : "none";
        });
      });
    });
  } else if (view === "patients") {
    document.getElementById("addPatientBtn").addEventListener("click", openModal);
    document.querySelectorAll("[data-patient]").forEach(button => button.addEventListener("click", () => {
      openPatientProfile(button.dataset.patient);
    }));
  } else if (view === "doctors") {
    document.getElementById("addDoctorBtn").addEventListener("click", openDoctorModal);
    document.querySelectorAll("[data-book-doctor]").forEach(button => button.addEventListener("click", () => openModal()));
    document.querySelectorAll("[data-doctor]").forEach(button => button.addEventListener("click", () => openDoctorSchedule(button.dataset.doctor)));
  } else if (view === "messages") {
    document.querySelectorAll(".conversation-item").forEach(item => item.addEventListener("click", () => {
      document.querySelectorAll(".conversation-item").forEach(c => c.classList.remove("active"));
      item.classList.add("active");
      document.getElementById("chatName").textContent = item.dataset.chat;
      document.getElementById("chatAvatar").textContent = item.querySelector(".patient-avatar").textContent;
    }));
    document.getElementById("chatForm").addEventListener("submit", event => {
      event.preventDefault();
      const input = document.getElementById("chatInput");
      if (!input.value.trim()) return;
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble sent";
      bubble.textContent = input.value.trim();
      document.getElementById("chatMessages").appendChild(bubble);
      input.value = "";
      bubble.scrollIntoView({ behavior: "smooth" });
    });
  } else if (view === "settings") {
    document.querySelectorAll(".toggle").forEach(toggle => toggle.addEventListener("click", () => toggle.classList.toggle("on")));
  }
}

function renderView(view) {
  document.querySelectorAll(".nav-item").forEach(nav => nav.classList.toggle("active", nav.dataset.view === view));
  if (view === "dashboard") mainContent.innerHTML = dashboardTemplate;
  if (view === "appointments") mainContent.innerHTML = appointmentsView();
  if (view === "patients") mainContent.innerHTML = patientsView();
  if (view === "doctors") mainContent.innerHTML = doctorsView();
  if (view === "messages") mainContent.innerHTML = messagesView();
  if (view === "settings") mainContent.innerHTML = settingsView();
  mainContent.querySelectorAll(".appointment-row").forEach(row => {
    const id = appointmentId(row);
    row.dataset.appointmentId = id;
    applyAppointmentStatus(row, appointmentStatuses.get(id) || row.dataset.status || "confirmed");
  });
  sidebar.classList.remove("open");
  bindRenderedView(view);
}

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => renderView(item.dataset.view));
});
bindOverviewPeriod();

document.getElementById("menuToggle").addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

document.getElementById("viewAllBtn").addEventListener("click", () => {
  document.querySelector('[data-view="appointments"]').click();
  showToast("Appointments", "Showing all appointments for today.");
});

document.getElementById("startVisitBtn").addEventListener("click", () => {
  showToast("Visit started", "James Davis has been moved to the active visit.");
});

document.getElementById("notificationBtn").addEventListener("click", () => {
  showToast("Notifications", "You have 3 new appointment updates.");
});

document.getElementById("profileBtn").addEventListener("click", () => renderView("settings"));

document.getElementById("logoutBtn").addEventListener("click", () => {
  showToast("Signed out", "This is a demo - no account session was created.");
});

document.getElementById("globalSearch").addEventListener("input", (event) => {
  const query = event.target.value.toLowerCase().trim();
  document.querySelectorAll("[data-search-item], .appointment-row").forEach((item) => {
    const searchable = item.dataset.searchItem || item.textContent;
    item.style.display = !query || searchable.toLowerCase().includes(query) ? "" : "none";
  });
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
  if (event.key === "Escape" && doctorModal.classList.contains("open")) closeDoctorModal();
  if (event.key === "Escape" && document.getElementById("patientProfileModal").classList.contains("open")) closePatientProfile();
  if (event.key === "Escape" && document.getElementById("doctorScheduleModal").classList.contains("open")) closeDoctorSchedule();
  const periodMenu = document.getElementById("periodMenu");
  if (event.key === "Escape" && periodMenu && !periodMenu.hidden) {
    periodMenu.hidden = true;
    document.getElementById("periodButton").setAttribute("aria-expanded", "false");
    document.getElementById("periodButton").focus();
  }
});

document.addEventListener("click", event => {
  if (event.target.closest(".period-control")) return;
  const periodMenu = document.getElementById("periodMenu");
  const periodButton = document.getElementById("periodButton");
  if (periodMenu && periodButton) {
    periodMenu.hidden = true;
    periodButton.setAttribute("aria-expanded", "false");
  }
});
