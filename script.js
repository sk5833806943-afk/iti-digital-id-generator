
const form = document.getElementById("studentForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function(event) {
  event.preventDefault();

  message.textContent = "Generating your Digital ID...";

  const formData = new FormData(form);
  const studentData = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/students", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(studentData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Registration failed");
    }

    const s = result.student;

    document.getElementById("cardName").textContent = s.name;
    document.getElementById("cardId").textContent = s.id;
    document.getElementById("cardRoll").textContent = s.rollNo;
    document.getElementById("cardTrade").textContent = s.trade;
    document.getElementById("cardSession").textContent = s.session;
    document.getElementById("cardInstitute").textContent = s.institute;

    document.getElementById("avatar").textContent =
      s.name.trim().split(/\s+/).slice(0, 2)
      .map(word => word[0].toUpperCase()).join("");

    document.getElementById("qrImage").src = result.qrCode;

    document.getElementById("result").classList.remove("hidden");

    message.textContent = result.message;
    document.getElementById("result").scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {
    message.textContent = error.message;
  }
});

async function verifyStudent() {
  const id = document.getElementById("verifyId").value.trim();
  const output = document.getElementById("verifyResult");

  if (!id) {
    output.textContent = "Please enter a Student ID.";
    return;
  }

  output.textContent = "Checking record...";

  try {
    const response = await fetch(
      "/api/verify/" + encodeURIComponent(id)
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message);
    }

    const s = result.student;

    output.innerHTML = `
      <div style="border:1px solid #b99a5a;padding:15px;border-radius:10px">
        <h3 style="color:#d8b66a">✓ RECORD FOUND</h3>
        <p><b>Student Name:</b> ${escapeHTML(s.name)}</p>
        <p><b>Student ID:</b> ${escapeHTML(s.id)}</p>
        <p><b>Roll Number:</b> ${escapeHTML(s.rollNo)}</p>
        <p><b>Trade:</b> ${escapeHTML(s.trade)}</p>
        <p><b>Institute:</b> ${escapeHTML(s.institute)}</p>
        <p><b>Session:</b> ${escapeHTML(s.session)}</p>
        <p style="color:#d8b66a">Demo record found. Not an official certificate verification.</p>
      </div>
    `;
  } catch (error) {
    output.textContent = error.message;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function printID() {
  window.print();
}
