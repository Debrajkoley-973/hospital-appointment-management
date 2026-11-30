const modal = document.getElementById("appointmentModal");
const form = document.getElementById("appointmentForm");
const doctorModal = document.getElementById("doctorModal");
const doctorForm = document.getElementById("doctorForm");
const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

const hospitals = [
  { id: "central-city", name: "Central City Hospital", location: "Downtown" },
  { id: "riverside", name: "Riverside Medical Center", location: "Riverside" },
  { id: "northstar", name: "Northstar Hospital", location: "North District" },
  { id: "lakeside", name: "Lakeside Community Hospital", location: "Lakeside" },
  { id: "greenfield-health", name: "Greenfield Health Centre", location: "Greenfield" },
  { id: "oakwood-health", name: "Oakwood Family Health Centre", location: "Oakwood" }
];
const careTypes = [
  { specialty: "General Medicine", label: "General illness or routine checkup" },
  { specialty: "Cardiology", label: "Heart or chest concerns" },
  { specialty: "Neurology", label: "Headaches or nerve concerns" },
  { specialty: "Dental Care", label: "Teeth or gum concerns" },
  { specialty: "Pediatrics", label: "A child's health" },
  { specialty: "Orthopedics", label: "Bone, joint, or muscle concerns" },
  { specialty: "Other", label: "Other concern" }
];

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

function openModal(doctorName, hospitalId, department, reason) {
  syncBookingOptions();
  if (doctorName) {
    const doctor = doctorsData.find(record => record.name === doctorName);
    if (doctor) {
      form.elements.hospital.value = hospitalId || doctor.hospitalIds[0] || "";
      syncBookingOptions();
      form.elements.department.value = department || doctor.specialty;
      syncBookingOptions();
      form.elements.doctor.value = doctor.name;
    }
  }
  if (reason) form.elements.reason.value = reason;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  const dateInput = form.elements.date;
  dateInput.min = dateInKolkata();
  if (!dateInput.value) dateInput.value = dateInKolkata();
  setTimeout(() => form.elements.patient.focus(), 100);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  form.reset();
  syncBookingOptions();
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

function getHospitalNames(doctor) {
  return doctor.hospitalIds
    .map(id => hospitals.find(hospital => hospital.id === id)?.name)
    .filter(Boolean);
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
      visit.textContent = `${appointment.visitType}${appointment.hospital ? ` · ${appointment.hospital}` : ""}`;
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
      visitType.textContent = `${appointment.visitType}${appointment.hospital ? ` · ${appointment.hospital}` : ""}`;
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

function createAppointmentRow(appointment) {
  const row = document.createElement("article");
  row.className = "appointment-row";
  row.dataset.status = appointment.status || "confirmed";
  row.dataset.appointmentId = appointment.id;

  const timeParts = (appointment.time || "12:00").split(":");
  const hour24 = Number(timeParts[0]);
  const period = appointment.period || (hour24 >= 12 ? "PM" : "AM");
  const hour12 = hour24 % 12 || 12;
  const time = document.createElement("time");
  const timeLabel = document.createElement("strong");
  timeLabel.textContent = `${String(hour12).padStart(2, "0")}:${timeParts[1] || "00"}`;
  const timePeriod = document.createElement("span");
  timePeriod.textContent = period;
  time.append(timeLabel, timePeriod);

  const initials = appointment.patient
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0] || "")
    .join("")
    .toUpperCase();
  const avatar = document.createElement("div");
  avatar.className = `patient-avatar ${appointment.avatar || "blue-avatar"}`;
  avatar.textContent = initials;

  const patientInfo = document.createElement("div");
  patientInfo.className = "patient-info";
  const patientName = document.createElement("strong");
  patientName.textContent = appointment.patient;
  const visit = document.createElement("span");
  visit.textContent = `${appointment.department || appointment.visitType}${appointment.hospital ? ` · ${appointment.hospital}` : ""}`;
  patientInfo.append(patientName, visit);

  const doctorInfo = document.createElement("div");
  doctorInfo.className = "doctor-info";
  const doctorName = document.createElement("span");
  doctorName.textContent = appointment.doctor;
  const department = document.createElement("small");
  department.textContent = appointment.department || "";
  doctorInfo.append(doctorName, department);

  const status = document.createElement("span");
  status.className = `status ${appointment.status || "confirmed"}`;
  status.textContent = statusNames[appointment.status] || "Confirmed";

  const actions = document.createElement("button");
  actions.className = "more-button";
  actions.type = "button";
  actions.setAttribute("aria-label", "Appointment actions");
  actions.setAttribute("aria-haspopup", "menu");
  actions.setAttribute("aria-expanded", "false");
  actions.textContent = "•••";

  row.append(time, avatar, patientInfo, doctorInfo, status, actions);
  return row;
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
  syncBookingOptions();
  form.elements.patient.value = patient.name;
  form.elements.phone.value = patient.phone;
  const doctor = doctorsData.find(record => record.specialty === patient.specialty);
  if (doctor) {
    form.elements.hospital.value = doctor.hospitalIds[0] || "";
    syncBookingOptions();
    form.elements.department.value = patient.specialty;
    syncBookingOptions();
    form.elements.doctor.value = doctor.name;
  }
  openModal();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const patientName = data.get("patient").trim();
  const time = data.get("time");
  const hospitalId = data.get("hospital");
  const hospital = hospitals.find(record => record.id === hospitalId);
  const department = data.get("department");
  const doctor = data.get("doctor");
  const selectedDoctor = doctorsData.find(record =>
    record.name === doctor &&
    record.specialty === department &&
    record.hospitalIds.includes(hospitalId)
  );
  if (!hospital || !selectedDoctor) {
    showToast("Choose an available doctor", "Select a hospital, department, and doctor before booking.");
    syncBookingOptions();
    return;
  }
  const hospitalName = hospital.name;
  const [hourText, minuteText] = time.split(":");
  const period = Number(hourText) >= 12 ? "PM" : "AM";
  const record = {
    id: `${patientName}|${data.get("date")}|${time}|${Date.now()}`,
    patient: patientName,
    visitType: data.get("reason").trim() || `${department} appointment`,
    department,
    doctor,
    hospital: hospitalName,
    status: "confirmed",
    date: data.get("date"),
    time: `${hourText}:${minuteText}`,
    period
  };
  appointmentRecords.push(record);
  const row = createAppointmentRow(record);
  const appointmentList = document.getElementById("appointmentList") || document.getElementById("appointmentPageList");
  if (appointmentList) appointmentList.prepend(row);
  appointmentStatuses.set(row.dataset.appointmentId, "confirmed");

  const total = document.getElementById("totalAppointments");
  if (total) total.textContent = initialAppointmentTotal + appointmentRecords.length - initialAppointmentRecordCount;
  closeModal();
  const hour12 = Number(hourText) % 12 || 12;
  showToast("Appointment booked", `${patientName} is scheduled at ${hour12}:${minuteText} ${period} at ${hospitalName}.`);
});

const mainContent = document.getElementById("mainContent");
const defaultDoctors = [
  { name: "Dr. Robert Fox", specialty: "Cardiology", appointments: "12", rating: "4.9", avatar: "coral", email: "", phone: "", hospitalIds: ["central-city", "northstar"] },
  { name: "Dr. Sarah Chen", specialty: "Neurology", appointments: "9", rating: "4.8", avatar: "mint", email: "", phone: "", hospitalIds: ["central-city", "riverside"] },
  { name: "Dr. Michael Ross", specialty: "General Medicine", appointments: "15", rating: "4.7", avatar: "lavender", email: "", phone: "", hospitalIds: ["riverside", "lakeside", "greenfield-health", "oakwood-health"] },
  { name: "Dr. Anna Clark", specialty: "Dental Care", appointments: "8", rating: "4.9", avatar: "blue-avatar", email: "", phone: "", hospitalIds: ["northstar", "lakeside"] },
  { name: "Dr. Grace Patel", specialty: "Pediatrics", appointments: "0", rating: "", avatar: "yellow", email: "", phone: "", hospitalIds: ["greenfield-health", "oakwood-health"] },
  { name: "Dr. David Kim", specialty: "Orthopedics", appointments: "0", rating: "", avatar: "mint", email: "", phone: "", hospitalIds: ["central-city", "riverside"] }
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
    const savedDoctors = parsed.map(doctor => {
      const defaultDoctor = defaultDoctors.find(record => record.name === doctor.name);
      const savedHospitalIds = Array.isArray(doctor.hospitalIds)
        ? doctor.hospitalIds.filter(id => hospitals.some(hospital => hospital.id === id))
        : [];
      const validHospitalIds = [...new Set([
        ...savedHospitalIds,
        ...(defaultDoctor?.hospitalIds || (Array.isArray(doctor.hospitalIds) ? [] : hospitals.map(hospital => hospital.id)))
      ])];
      return {
        ...doctor,
        email: doctor.email || "",
        phone: doctor.phone || "",
        hospitalIds: validHospitalIds.length ? validHospitalIds : defaultDoctor?.hospitalIds || hospitals.map(hospital => hospital.id)
      };
    });
    defaultDoctors.forEach(doctor => {
      if (!savedDoctors.some(savedDoctor => savedDoctor.name === doctor.name)) {
        savedDoctors.push(doctor);
      }
    });
    return savedDoctors;
  } catch (error) {
    showToast("Could not load doctors", error.message);
    return [...defaultDoctors];
  }
}

const doctorsData = readDoctors();
const doctorAvatarClasses = ["coral", "mint", "lavender", "blue-avatar", "yellow"];

function populateHospitalOptions(select, placeholder = "Select hospital") {
  select.replaceChildren(new Option(placeholder, ""));
  hospitals.forEach(hospital => {
    select.add(new Option(`${hospital.name} — ${hospital.location}`, hospital.id));
  });
}

function setSelectOptions(select, placeholder, options) {
  select.replaceChildren(new Option(placeholder, ""));
  options.forEach(value => select.add(new Option(value, value)));
  select.disabled = options.length === 0;
}

populateHospitalOptions(form.elements.hospital);
populateHospitalOptions(doctorForm.elements.hospital);

function syncBookingOptions() {
  const hospitalId = form.elements.hospital.value;
  const departmentSelect = form.elements.department;
  const doctorSelect = form.elements.doctor;
  const selectedDepartment = departmentSelect.value;
  const selectedDoctor = doctorSelect.value;
  const hospitalDoctors = doctorsData.filter(doctor => doctor.hospitalIds.includes(hospitalId));
  const departments = [...new Set(hospitalDoctors.map(doctor => doctor.specialty))];
  setSelectOptions(
    departmentSelect,
    hospitalId ? (departments.length ? "Select department" : "No departments available") : "Select hospital first",
    departments
  );
  if (departments.includes(selectedDepartment)) departmentSelect.value = selectedDepartment;

  const department = departmentSelect.value;
  const availableDoctors = hospitalDoctors
    .filter(doctor => department && doctor.specialty === department)
    .map(doctor => doctor.name);
  setSelectOptions(
    doctorSelect,
    !hospitalId ? "Select hospital first"
      : !department ? "Select department first"
        : availableDoctors.length ? "Select doctor" : "No doctors available",
    availableDoctors
  );
  if (availableDoctors.includes(selectedDoctor)) doctorSelect.value = selectedDoctor;
}

function syncPatientBookingOptions() {
  const locationSelect = document.getElementById("careHospital");
  if (!locationSelect) return;

  const departmentSelect = document.getElementById("careDepartment");
  const doctorSelect = document.getElementById("careDoctor");
  const locationId = locationSelect.value;
  const locationDoctors = doctorsData.filter(doctor => doctor.hospitalIds.includes(locationId));
  const availableSpecialties = new Set(locationDoctors.map(doctor => doctor.specialty));
  const currentDepartment = departmentSelect.value;
  const availableCareTypes = careTypes.filter(type => availableSpecialties.has(type.specialty));

  departmentSelect.replaceChildren(new Option(
    locationId
      ? availableCareTypes.length ? "Choose a type of care" : "No care types available"
      : "Choose a location first",
    ""
  ));
  availableCareTypes.forEach(type => departmentSelect.add(new Option(type.label, type.specialty)));
  departmentSelect.disabled = availableCareTypes.length === 0;
  if (availableCareTypes.some(type => type.specialty === currentDepartment)) {
    departmentSelect.value = currentDepartment;
  }

  const department = departmentSelect.value;
  const availableDoctors = locationDoctors
    .filter(doctor => department && doctor.specialty === department)
    .map(doctor => doctor.name);
  const currentDoctor = doctorSelect.value;
  setSelectOptions(
    doctorSelect,
    !locationId ? "Choose a location first"
      : !department ? "Choose a type of care first"
        : availableDoctors.length ? "Choose a doctor" : "No doctors available",
    availableDoctors
  );
  if (availableDoctors.includes(currentDoctor)) doctorSelect.value = currentDoctor;

  const doctor = doctorsData.find(record => record.name === doctorSelect.value);
  const location = hospitals.find(record => record.id === locationId);
  document.getElementById("careDoctorSummary").textContent = doctor && location
    ? `${doctor.name} · ${doctor.specialty} at ${location.name}.`
    : "Select a location and care type to see available doctors.";
  document.getElementById("patientBookingContinue").disabled = !doctor;
}

form.elements.hospital.addEventListener("change", syncBookingOptions);
form.elements.department.addEventListener("change", syncBookingOptions);
syncBookingOptions();

doctorForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(doctorForm);
  const name = data.get("name").trim();
  const specialty = data.get("specialty").trim();
  const hospitalId = data.get("hospital");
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
    avatar: doctorAvatarClasses[doctorsData.length % doctorAvatarClasses.length],
    hospitalIds: [hospitalId]
  };

  try {
    localStorage.setItem("medicare-doctors", JSON.stringify([...doctorsData, doctor]));
  } catch (error) {
    showToast("Could not save doctor", error.message || "Browser storage is unavailable.");
    return;
  }

  doctorsData.push(doctor);
  syncBookingOptions();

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
    department: row.querySelector(".doctor-info small")?.textContent.trim() || "",
    avatar: [...row.querySelector(".patient-avatar").classList].find(name => name !== "patient-avatar") || "blue-avatar",
    status: row.dataset.status || "confirmed",
    date: dateInKolkata(),
    time: row.querySelector("time strong")?.textContent.trim() || "",
    period: row.querySelector("time span")?.textContent.trim() || ""
  });
});

const initialAppointmentRecordCount = appointmentRecords.length;
const initialAppointmentTotal = Number(document.getElementById("totalAppointments").textContent);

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
        ${appointmentRecords.length
          ? appointmentRecords.map(appointment => createAppointmentRow(appointment).outerHTML).join("")
          : `<div class="empty-appointments">No appointments yet. Book a visit to get started.</div>`}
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
          <div class="directory-card-head"><div class="patient-avatar ${doctorAvatarClasses.includes(doctor.avatar) ? doctor.avatar : "blue-avatar"}">${escapeHtml(initials)}</div><div><strong>${escapeHtml(doctor.name)}</strong><small>${escapeHtml(doctor.specialty)}</small><small>Available at ${escapeHtml(getHospitalNames(doctor).join(", "))}</small></div></div>
          <div class="directory-meta"><div><span>Appointments today</span><strong>${escapeHtml(doctor.appointments || "0")}</strong></div><div><span>Patient rating</span><strong>${doctor.rating ? `★ ${escapeHtml(doctor.rating)}` : "New doctor"}</strong></div></div>
          <div class="card-actions"><button data-doctor="${escapeHtml(doctor.name)}">View schedule</button><button class="primary" data-book-doctor="${escapeHtml(doctor.name)}">Book visit</button></div>
        </article>`;
      }).join("")}
    </div>`;
}

function patientBookingView() {
  return `
    <div class="page-heading">
      <div>
        <p class="eyebrow">PATIENT APPOINTMENTS</p>
        <h1>Find care</h1>
      </div>
    </div>
    <section class="panel care-booking-panel">
      <div class="care-booking-intro">
        <span class="care-booking-icon" aria-hidden="true">+</span>
        <div>
          <h2>Find the right care for you</h2>
          <p>Choose a hospital or health centre, tell us what kind of care you need, and select an available doctor.</p>
        </div>
      </div>
      <div class="care-booking-layout">
        <form class="care-booking-form" id="patientBookingForm">
          <label>Hospital or health centre
            <select id="careHospital" required><option value="">Choose a care location</option></select>
          </label>
          <label>What do you need help with?
            <select id="careDepartment" required disabled><option value="">Choose a location first</option></select>
            <small>Choose the closest type of care. This is not a diagnosis.</small>
          </label>
          <label>Available doctor
            <select id="careDoctor" required disabled><option value="">Choose a care type first</option></select>
          </label>
          <div class="care-doctor-summary" id="careDoctorSummary" role="status" aria-live="polite">
            Select a location and care type to see available doctors.
          </div>
          <button class="primary-button care-continue-button" id="patientBookingContinue" type="button" disabled>
            Continue to appointment details
            <span aria-hidden="true">→</span>
          </button>
        </form>
        <aside class="care-booking-aside">
          <h3>Your booking steps</h3>
          <ol>
            <li><span>1</span><div><strong>Choose a location</strong><small>Hospitals and health centres</small></div></li>
            <li><span>2</span><div><strong>Pick a type of care</strong><small>We’ll filter the available doctors</small></div></li>
            <li><span>3</span><div><strong>Choose a doctor and time</strong><small>Add your details to confirm</small></div></li>
          </ol>
          <p class="care-urgent-note">If you may be having a medical emergency, contact your local emergency service now.</p>
        </aside>
      </div>
    </section>`;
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
  } else if (view === "find-care") {
    const locationSelect = document.getElementById("careHospital");
    const departmentSelect = document.getElementById("careDepartment");
    const doctorSelect = document.getElementById("careDoctor");
    populateHospitalOptions(locationSelect, "Choose a care location");
    syncPatientBookingOptions();
    locationSelect.addEventListener("change", syncPatientBookingOptions);
    departmentSelect.addEventListener("change", syncPatientBookingOptions);
    doctorSelect.addEventListener("change", syncPatientBookingOptions);
    document.getElementById("patientBookingContinue").addEventListener("click", () => {
      const location = hospitals.find(record => record.id === locationSelect.value);
      const doctor = doctorsData.find(record => record.name === doctorSelect.value);
      const careType = careTypes.find(type => type.specialty === departmentSelect.value);
      if (!location || !doctor || !careType || !doctor.hospitalIds.includes(location.id)) {
        showToast("Choose an available doctor", "Select a care location, type of care, and available doctor.");
        return;
      }
      openModal(doctor.name, location.id, careType.specialty, careType.label);
    });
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
    document.querySelectorAll("[data-book-doctor]").forEach(button => button.addEventListener("click", () => openModal(button.dataset.bookDoctor)));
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
  if (view === "find-care") mainContent.innerHTML = patientBookingView();
  if (view === "appointments") mainContent.innerHTML = appointmentsView();
  if (view === "patients") mainContent.innerHTML = patientsView();
  if (view === "doctors") mainContent.innerHTML = doctorsView();
  if (view === "messages") mainContent.innerHTML = messagesView();
  if (view === "settings") mainContent.innerHTML = settingsView();
  if (view === "dashboard") {
    const appointmentList = document.getElementById("appointmentList");
    appointmentRecords.forEach(appointment => {
      const alreadyRendered = Array.from(appointmentList.querySelectorAll(".appointment-row"))
        .some(row => appointmentId(row) === appointment.id);
      if (!alreadyRendered) appointmentList.prepend(createAppointmentRow(appointment));
    });
    document.getElementById("totalAppointments").textContent =
      initialAppointmentTotal + appointmentRecords.length - initialAppointmentRecordCount;
  }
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
