
const express = require("express");
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = path.join(__dirname, "students.json");

function readStudents() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]");
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    return [];
  }
}

function saveStudents(students) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}

// Student Registration
app.post("/api/students", async (req, res) => {
  try {
    const {
      name,
      fatherName,
      rollNo,
      trade,
      institute,
      session,
      phone
    } = req.body;

    if (!name || !fatherName || !rollNo || !trade || !institute || !session) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    const students = readStudents();

    const duplicate = students.find(
      s => s.rollNo.toLowerCase() === String(rollNo).trim().toLowerCase()
    );

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This Roll Number is already registered."
      });
    }

    const student = {
      id: "ITI-" + Date.now(),
      name: String(name).trim(),
      fatherName: String(fatherName).trim(),
      rollNo: String(rollNo).trim(),
      trade: String(trade).trim(),
      institute: String(institute).trim(),
      session: String(session).trim(),
      phone: String(phone || "").trim(),
      createdAt: new Date().toISOString()
    };

    students.push(student);
    saveStudents(students);

    const verifyUrl =
      `${req.protocol}://${req.get("host")}/verify.html?id=${student.id}`;

    const qrCode = await QRCode.toDataURL(verifyUrl);

    res.status(201).json({
      success: true,
      message: "Student registered successfully!",
      student,
      qrCode
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// Get all students (demo dashboard)
app.get("/api/students", (req, res) => {
  const students = readStudents();
  res.json({ success: true, students });
});

// Verify student by ID
app.get("/api/verify/:id", (req, res) => {
  const students = readStudents();

  const student = students.find(
    s => s.id === req.params.id
  );

  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student record not found."
    });
  }

  res.json({
    success: true,
    student
  });
});

// Verification page
app.get("/verify.html", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "verify.html"));
});

app.listen(PORT, () => {
  console.log(`ITI Digital ID server running on port ${PORT}`);
});
