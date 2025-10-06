// src/components/UploadImage.js
import React, { useState } from "react";
import axios from "axios";

const UploadImage = () => {
  const [image, setImage] = useState(null);
  const [responseText, setResponseText] = useState("");

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!image) {
      alert("Please select an image");
      return;
    }

    const formData = new FormData();
    formData.append("attendance_image", image);

    try {
      const response = await axios.post("http://localhost:5000/upload_image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResponseText(response.data.text || "Image processed successfully.");
    } catch (error) {
      console.error("Upload failed:", error);
      setResponseText("Error during upload.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Upload Attendance Image</h2>
      <input type="file" accept="image/*" onChange={handleImageChange} className="mb-2" />
      <br />
      <button onClick={handleUpload} className="bg-blue-500 text-white px-4 py-2 rounded">
        Upload & Process
      </button>

      {responseText && (
        <div className="mt-4">
          <h3 className="font-semibold">Response:</h3>
          <pre>{responseText}</pre>
        </div>
      )}
    </div>
  );
};

export default UploadImage;
