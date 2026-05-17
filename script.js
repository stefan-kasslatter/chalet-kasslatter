const bookingEmail = "reception@chalet-kasslatter.com";
const cleaningFee = 95;

const form = document.querySelector("#bookingForm");
const checkIn = document.querySelector("#checkIn");
const checkOut = document.querySelector("#checkOut");
const guests = document.querySelector("#guests");
const season = document.querySelector("#season");
const estimateTotal = document.querySelector("#estimateTotal");
const summaryNights = document.querySelector("#summaryNights");
const summaryRate = document.querySelector("#summaryRate");
const summaryGuests = document.querySelector("#summaryGuests");

const money = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

checkIn.min = toDateValue(today);
checkOut.min = toDateValue(tomorrow);

function toDateValue(date) {
  return date.toISOString().split("T")[0];
}

function nightsBetween(start, end) {
  if (!start || !end) return 0;

  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const diff = endDate - startDate;

  return diff > 0 ? Math.round(diff / 86400000) : 0;
}

function updateEstimate() {
  const nights = nightsBetween(checkIn.value, checkOut.value);
  const nightlyRate = Number(season.value);
  const guestCount = Number(guests.value || 0);

  summaryGuests.textContent = guestCount ? String(guestCount) : "-";
  summaryRate.textContent = money.format(nightlyRate);
  summaryNights.textContent = nights ? String(nights) : "-";

  if (!nights) {
    estimateTotal.textContent = "Select dates";
    return;
  }

  const total = nights * nightlyRate + cleaningFee;
  estimateTotal.textContent = money.format(total);
}

function buildEmailBody() {
  const nights = nightsBetween(checkIn.value, checkOut.value);
  const nightlyRate = Number(season.value);
  const total = nights * nightlyRate + cleaningFee;
  const data = new FormData(form);

  return [
    "Hello Chalet Kasslatter,",
    "",
    "I would like to request a stay with the following details:",
    "",
    `Name: ${data.get("guestName")}`,
    `Email: ${data.get("guestEmail")}`,
    `Arrival: ${data.get("checkIn")}`,
    `Departure: ${data.get("checkOut")}`,
    `Nights: ${nights}`,
    `Guests: ${data.get("guests")}`,
    `Estimated total: ${money.format(total)}`,
    "",
    `Notes: ${data.get("notes") || "None"}`,
    "",
    "Thank you.",
  ].join("\n");
}

function handleSubmit(event) {
  event.preventDefault();

  const nights = nightsBetween(checkIn.value, checkOut.value);
  if (!nights) {
    checkOut.setCustomValidity("Please choose a departure date after arrival.");
    checkOut.reportValidity();
    return;
  }

  checkOut.setCustomValidity("");

  const subject = encodeURIComponent("Chalet Kasslatter booking request");
  const body = encodeURIComponent(buildEmailBody());
  window.location.href = `mailto:${bookingEmail}?subject=${subject}&body=${body}`;
}

[checkIn, checkOut, guests, season].forEach((field) => {
  field.addEventListener("input", updateEstimate);
  field.addEventListener("change", updateEstimate);
});

checkIn.addEventListener("change", () => {
  if (!checkIn.value) return;

  const arrival = new Date(`${checkIn.value}T12:00:00`);
  const minimumDeparture = new Date(arrival);
  minimumDeparture.setDate(arrival.getDate() + 1);
  checkOut.min = toDateValue(minimumDeparture);

  if (checkOut.value && nightsBetween(checkIn.value, checkOut.value) < 1) {
    checkOut.value = "";
  }

  updateEstimate();
});

form.addEventListener("submit", handleSubmit);
updateEstimate();
