const express = require('express');
const cors=require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// In-memory Database arrays (Resets when server restarts)
let employees = [];
let attendanceLogs = [];
let leaveRequests = [];

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- EMPLOYEE MANAGEMENT ---
app.post('/api/employees', (req, res) => {
    const { name, email, phone, department, designation } = req.body;
    if (!name || !email || !phone || !department || !designation) {
        return res.status(400).json({ error: "All fields are required" });
    }
    const newEmployee = { id: generateId(), name, email, phone, department, designation };
    employees.push(newEmployee);
    res.status(201).json(newEmployee);
});

// --- ATTENDANCE MANAGEMENT ---
app.post('/api/attendance', (req, res) => {
    const { employeeId, type, latitude, longitude } = req.body;
    if (!employeeId || !type || !latitude || !longitude) {
        return res.status(400).json({ error: "Missing required parameters" });
    }
    const log = { id: generateId(), employeeId, type, dateTime: new Date().toISOString(), latitude, longitude };
    attendanceLogs.push(log);
    res.status(201).json({ message: `${type} successful`, log });
});

app.get('/api/attendance/:employeeId', (req, res) => {
    const logs = attendanceLogs.filter(l => l.employeeId === req.params.employeeId);
    if (logs.length === 0) return res.json({ lastStatus: 'None' });
    const lastLog = logs[logs.length - 1];
    res.json({ lastStatus: lastLog.type, dateTime: lastLog.dateTime });
});

// --- LEAVE MANAGEMENT ---
app.post('/api/leaves', (req, res) => {
    const { employeeId, fromDate, toDate, reason } = req.body;
    if (!employeeId || !fromDate || !toDate || !reason) {
        return res.status(400).json({ error: "All leave fields are required" });
    }
    const newLeave = { id: generateId(), employeeId, fromDate, toDate, reason, status: 'Pending' };
    leaveRequests.push(newLeave);
    res.status(201).json(newLeave);
});

app.get('/api/leaves/:employeeId', (req, res) => {
    const userLeaves = leaveRequests.filter(l => l.employeeId === req.params.employeeId);
    res.json(userLeaves);
});

app.get('/api/leaves', (req, res) => {
    res.json(leaveRequests);
});

app.patch('/api/leaves/:id', (req, res) => {
    const { status } = req.body;
    const leave = leaveRequests.find(l => l.id === req.params.id);
    if (!leave) return res.status(404).json({ error: "Leave request not found" });
    leave.status = status;
    res.json({ message: `Leave ${status}`, leave });
});


const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running successfully on port ${PORT}`);
});