const modal = document.getElementById("appointmentModal");
const form = document.getElementById("appointmentForm");
const toast = document.getElementById("toast");
const sidebar = document.getElementById("sidebar");

const today = new Date();
const formattedDate = today.toLocaleDateString("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long"
});
document.getElementById("todayDate").textContent = formattedDate.toUpperCase();
document.getElementById("appointmentDate").textContent = formattedDate;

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

function showToast(title, message) {
  toast.querySelector("strong").textContent = title;
  toast.querySelector("p").textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3500);
}

document.getElementById("bookAppointmentBtn").addEventListener("click", openModal);
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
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
    <button class="more-button" aria-label="More options">•••</button>
  `;
  document.getElementById("appointmentList").prepend(row);

  const total = document.getElementById("totalAppointments");
  total.textContent = Number(total.textContent) + 1;
  closeModal();
  showToast("Appointment booked", `${patientName} is scheduled at ${hour}:${minuteText} ${period}.`);
});

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    sidebar.classList.remove("open");
  });
});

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

document.getElementById("logoutBtn").addEventListener("click", () => {
  showToast("Signed out", "This is a demo - no account session was created.");
});

document.getElementById("globalSearch").addEventListener("input", (event) => {
  const query = event.target.value.toLowerCase().trim();
  document.querySelectorAll(".appointment-row").forEach((row) => {
    row.style.display = row.textContent.toLowerCase().includes(query) ? "grid" : "none";
  });
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("globalSearch").focus();
  }
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});
