// ---------- SUPABASE ----------
const SUPABASE_URL = "https://ddcukgxdrifhzwdwflxf.supabase.co";
const SUPABASE_KEY = "sb_publishable_L1ERxcgrvYnmrft45_S5Pw_PmNtDfcn";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// ---------- COUNTDOWN ----------
// Event: 8 October 2026, 18:00 (South Africa time, UTC+2)
const EVENT_DATE = new Date("2026-10-08T18:00:00+02:00");

function updateCountdown() {
  const now = new Date();
  let diff = EVENT_DATE - now;

  if (diff < 0) diff = 0;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent =
    String(days).padStart(2, "0");

  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


// ---------- PRE-SELECT FROM URL (?attending=yes) ----------
const params = new URLSearchParams(window.location.search);
const attendingParam = params.get("attending");

if (attendingParam === "yes" || attendingParam === "no") {
  const radio = document.querySelector(
    `input[name="attending"][value="${attendingParam}"]`
  );

  if (radio) {
    radio.checked = true;
  }
}


// ---------- RSVP FORM ----------
const form = document.getElementById("rsvpForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();

  const attendingValue =
    form.querySelector('input[name="attending"]:checked')?.value;

  if (!name || !attendingValue) {
    alert("Vul asseblief jou naam in en kies of jy gaan bywoon.");
    return;
  }

  // Convert "yes"/"no" to true/false
  const attending = attendingValue === "yes";


  // Save RSVP to Supabase
  const { error } = await supabaseClient
    .from("rsvp")
    .insert([
      {
        name: name,
        attending: attending
      }
    ]);


  // Check for database error
  if (error) {
    console.error("Supabase error:", error);

    alert(
      "Iets het verkeerd gegaan met jou RSVP. Probeer asseblief weer."
    );

    return;
  }


  // Success message
  const button = form.querySelector("button[type=submit]");
  const originalText = button.textContent;

  button.textContent =
    attending
      ? "Sien jou daar! 🍻"
      : "Jammer om dit te hoor 😢";

  button.disabled = true;


  // Clear form after successful RSVP
  form.reset();


  setTimeout(() => {
    button.textContent = originalText;
    button.disabled = false;
  }, 3000);
});
