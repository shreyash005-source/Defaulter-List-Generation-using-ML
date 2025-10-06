import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// All components are imported from the 'components' folder
import AdminDashboard from "./components/AdminDashboard";
import AdminManagement from "./components/AdminManagement";
import Login from "./components/Login";
import MarkAttendance from "./components/MarkAttendance";
import SessionDetails from "./components/SessionDetails";
import ViewAttendance from "./components/ViewAttendance";
import UploadCSV from "./components/UploadCSV"; // This import was missing

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/admin-management" element={<AdminManagement />} />
        <Route path="/session-details" element={<SessionDetails />} />
        <Route path="/mark-attendance" element={<MarkAttendance />} />
        <Route path="/view-attendance" element={<ViewAttendance />} />
        <Route path="/" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;