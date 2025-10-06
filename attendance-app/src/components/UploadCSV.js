// src/components/UploadCSV.js

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function UploadCSV() {
  const [file, setFile] = useState(null);
  // --- 1. Add state to hold the selected division ---
  const [division, setDivision] = useState('A'); 
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = () => {
    if (!file) {
        alert("Please select a file first.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    // --- 2. Add the selected division to the form data ---
    formData.append("division", division);

    fetch("http://127.0.0.1:5000/upload_csv", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || "Student list uploaded successfully!");
        // We'll keep the admin on the same page to upload another division's file
        // navigate("/dashboard"); 
      })
      .catch(error => {
        console.error("Upload failed:", error);
        alert("Upload failed. Please check the server.");
      });
  };

  return (
    <div>
      {/* --- 3. Add the division dropdown to the form --- */}
      <label htmlFor="division-select">Select Division for this CSV:</label>
      <select id="division-select" value={division} onChange={(e) => setDivision(e.target.value)}>
          <option value="A">Division A</option>
          <option value="B">Division B</option>
          <option value="C">Division C</option>
      </select>
      <hr/>
      
      <input type="file" accept=".csv" onChange={handleFileChange} />
      <button onClick={handleUpload}>Upload</button>
    </div>
  );
}

export default UploadCSV;