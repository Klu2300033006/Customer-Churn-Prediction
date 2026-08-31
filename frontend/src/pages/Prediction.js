import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./Prediction.css";

function Prediction() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = (file) => {
    if (!file) return;
    setFile(file);
    setFileName(file.name);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFileUpload(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const openFileExplorer = () => {
    fileInputRef.current.click();
  };

  
  const handlePredict = async () => {
    if (!file) {
      alert("Please upload an Excel file first");
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:5000/train", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      
      const allHistory =
        JSON.parse(localStorage.getItem("predictionHistory")) || {};

      if (!allHistory[currentUser.email]) {
        allHistory[currentUser.email] = [];
      }

      const newPredictionHistory = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        fileName: fileName,
        totalRecords: "Uploaded Dataset",
        averagePrediction: data.average_prediction
      };

      allHistory[currentUser.email] = [
        newPredictionHistory,
        ...allHistory[currentUser.email]
      ];

      localStorage.setItem(
        "predictionHistory",
        JSON.stringify(allHistory)
      );

      
      navigate("/result", { state: data });

    } catch (error) {
      console.error(error);
      alert("Backend connection failed");
    }
  };

  return (
    <div className="prediction-page">
      <div className="prediction-card">

        <h1>AI Customer Churn Analysis</h1>

        <p className="prediction-subtext">
          Upload your customer dataset and our advanced AI engine will analyze
          behavioral trends and detect customers at high risk of churn.
        </p>

        <div className="upload-heading">
          Upload Your Excel Dataset
        </div>

        <div
          className={`upload-box ${dragActive ? "active" : ""}`}
          onClick={openFileExplorer}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            type="file"
            accept=".xlsx,.xls"
            ref={fileInputRef}
            onChange={(e) => handleFileUpload(e.target.files[0])}
            style={{ display: "none" }}
          />

          <div className="upload-content">
            <div className="upload-icon"></div>

            <div className="upload-text">
              {fileName
                ? `Uploaded: ${fileName}`
                : "Click Anywhere or Drag & Drop Excel File Here"}
            </div>

            <div className="upload-support">
              Supported formats: .xlsx, .xls
            </div>
          </div>
        </div>

        {file && (
          <button className="predict-btn" onClick={handlePredict}>
            Run AI Prediction
          </button>
        )}
      </div>
    </div>
  );
}

export default Prediction;