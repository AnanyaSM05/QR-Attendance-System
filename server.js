const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// --- Your existing session logic ---
let students = ["Student A", "Student B", "Student C", "Student D", "Student E"];
let index = 0;
let interval = null;
let teacherConnected = false;
let sessionData = [];

function startSession() {
  if (interval) return;
  interval = setInterval(() => {
    if (index < students.length) {
      const student = { name: students[index], joinedAt: new Date() };
      io.emit("student:joined", student);
      sessionData.push(student);
      index++;
    } else stopSession();
  }, 2000);
}

function resetSession() {
  index = 0;
  sessionData = [];
}

function stopSession() {
  if (interval) {
    clearInterval(interval);
    interval = null;
  }
}

// --- Socket.io ---
io.on("connection", (socket) => {
  if (!teacherConnected) {
    console.log("Teacher connected:", socket.id);
    teacherConnected = true;
  }

  socket.on("start:session", startSession);
  socket.on("stop:session", stopSession);
  socket.on("reset:session", resetSession);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    teacherConnected = false;
  });
});

// --- Routes ---
app.get("/", (req, res) => res.send("Backend running!"));
app.get("/api/session", (req, res) => res.json({ totalStudents: sessionData.length, students: sessionData }));
app.post("/api/session/reset", (req, res) => {
  sessionData = [];
  index = 0;
  res.json({ message: "Session data reset successfully!" });
});

// --- New join route for QR scanning ---
app.get("/join", (req, res) => {
  const sessionId = req.query.sessionId;
  console.log("Student tried to join session:", sessionId);

  // Optional: you could auto-add student here
  const newStudent = { name: `Student-${Date.now()}`, joinedAt: new Date() };
  io.emit("student:joined", newStudent);
  sessionData.push(newStudent);

  res.send(`You joined session: ${sessionId}`);
});

// --- START SERVER WITH SAFE PORT RETRY ---
let port = process.env.PORT || 4000;

function findFreePort(port, maxPort = port + 10) {
  const net = require("net");
  return new Promise((resolve, reject) => {
    const tester = net.createServer()
      .once("error", (err) => {
        if (err.code === "EADDRINUSE") {
          if (port < maxPort) resolve(findFreePort(port + 1, maxPort));
          else reject(new Error("No free ports found"));
        } else reject(err);
      })
      .once("listening", () => {
        tester.close(() => resolve(port));
      })
      .listen(port);
  });
}

findFreePort(port)
  .then((freePort) => {
    server.listen(freePort, "0.0.0.0", () => {
  console.log(`Server started on port ${freePort}`);
});

  })
  .catch((err) => console.error(err));


 










