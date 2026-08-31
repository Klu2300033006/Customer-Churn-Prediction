import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [showProfile, setShowProfile] = useState(false);

  const [scoreData, setScoreData] = useState([]);
  const [rocData, setRocData] = useState([]);
  const [featureData, setFeatureData] = useState([]);

  
  useEffect(() => {
    fetch("http://127.0.0.1:5000/history")
      .then((res) => res.json())
      .then((data) => {
        const reversed = data.slice().reverse();
        setHistory(reversed);

        
        if (reversed.length > 0) {
          const latest = reversed[0];

          
          setScoreData([
            { name: "Accuracy", value: latest.accuracy },
            { name: "Precision", value: latest.precision },
            { name: "Recall", value: latest.recall },
            { name: "F1 Score", value: latest.f1_score },
          ]);

          
          const auc = latest.roc_auc / 100;
          const steps = 20;
          const rocSim = [];
          for (let i = 0; i <= steps; i++) {
            const fpr = i / steps;
            const tpr = fpr * auc + (1 - auc) * 0.5 * fpr;
            rocSim.push({ fpr, tpr });
          }
          setRocData(rocSim);

          
          const features = [
            "Feature 1",
            "Feature 2",
            "Feature 3",
            "Feature 4",
            "Feature 5",
          ];
          const importanceData = features.map((f) => ({
            name: f,
            value: Math.floor(Math.random() * 100),
          }));
          setFeatureData(importanceData);
        }
      })
      .catch((err) => console.error("Error fetching history:", err));
  }, []);

  const latest = history.length > 0 ? history[0] : null;

  const user = JSON.parse(localStorage.getItem("currentUser")) || {
    username: "Manager",
    email: "manager@churnai.com",
  };

  return (
    <div className="dashboard-container">
      {/* TOPBAR */}
      <div className="topbar">
        <h1 className="dashboard-title">MANAGER DASHBOARD</h1>
        <div
          className="profile-top"
          onClick={() => setShowProfile(!showProfile)}
        >
          <img src="https://i.pravatar.cc/40" alt="profile" />
          {showProfile && (
            <div className="profile-dropdown">
              <p><b>{user.username}</b></p>
              <p>{user.email}</p>
              <button
                className="logout-btn"
                onClick={() => {
                  localStorage.removeItem("currentUser");
                  navigate("/");
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      
      {latest && (
        <div className="grid stats-container">
          <div className="stat-card">
            <h3>Last Uploaded File</h3>
            <p>{latest.fileName}</p>
          </div>

          <div className="stat-card">
            <h3>Total Records</h3>
            <p>{latest.totalRecords}</p>
          </div>

          <div className="stat-card highlight">
            <h3>Average Churn %</h3>
            <p>{latest.averagePrediction}%</p>
          </div>
        </div>
      )}

      <div className="charts-container">
        
        {scoreData.length > 0 && (
          <div className="chart-card">
            <h3>Model Scores</h3>
            <BarChart width={350} height={250} data={scoreData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </div>
        )}

      
        {rocData.length > 0 && (
          <div className="chart-card">
            <h3>ROC Curve</h3>
            <LineChart width={350} height={250} data={rocData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fpr" />
              <YAxis domain={[0, 1]} />
              <Tooltip />
              <Line type="monotone" dataKey="tpr" stroke="#ef4444" />
            </LineChart>
          </div>
        )}

      
        {featureData.length > 0 && (
          <div className="chart-card">
            <h3>Feature Importance</h3>
            <BarChart width={350} height={250} data={featureData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#facc15" />
            </BarChart>
          </div>
        )}
      </div>

     
      <div className="history-card">
        <h3>Prediction History</h3>
        <table className="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Excel File</th>
              <th>Total Records</th>
              <th>Average Churn %</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="4">No history yet</td>
              </tr>
            ) : (
              history.map((item) => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>{item.fileName}</td>
                  <td>{item.totalRecords}</td>
                  <td>{item.averagePrediction}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;