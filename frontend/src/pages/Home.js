import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">

      {/* Top Right Login Button */}
      <div className="top-right">
        <button className="login-btn" onClick={() => navigate("/login")}>
          Login
        </button>
      </div>

      {/* Hero Section */}
      <div className="hero-section">
        <h1>
          Smart Customer Churn <span>Prediction System</span>
        </h1>
        <p>
          Predict customer churn using advanced Machine Learning models.
          Identify high-risk customers early and take action before it’s too late.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            onClick={() => navigate("/prediction")}
          >
            Run Prediction
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/dashboard")}
          >
            View Dashboard
          </button>
        </div>
      </div>

      {/* About Section */}
      <div className="about-section">
        <h2>Everything Your Business Needs</h2>
        <p className="about-subtext">
          Our AI-powered churn prediction system helps you understand,
          prevent, and reduce customer loss effectively.
        </p>

        <div className="about-cards">

          {/* Instant Risk Detection */}
          <div className="about-card">
            <div className="icon">
              <svg width="40" height="40" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <h3>Instant Risk Detection</h3>
            <p>
              Upload customer data and instantly identify high-risk customers
              using advanced machine learning classification models.
            </p>
          </div>

          {/* Smart Insights */}
          <div className="about-card">
            <div className="icon">
              <svg width="40" height="40" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M12 2a7 7 0 0 0-4 12c.5.5 1 1.5 1 2h6c0-.5.5-1.5 1-2a7 7 0 0 0-4-12z" />
              </svg>
            </div>
            <h3>Smart Insights</h3>
            <p>
              Understand churn reasons through behavioral patterns,
              predictive analytics, and data-driven intelligence.
            </p>
          </div>

          {/* Proactive Retention */}
          <div className="about-card">
            <div className="icon">
              <svg width="40" height="40" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 2l7 4v6c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-4z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <h3>Proactive Retention</h3>
            <p>
              Take data-driven action to retain customers before
              they decide to leave your business ecosystem.
            </p>
          </div>

        </div>
      </div>

      {/* Prediction Pipeline Section */}
      <div className="pipeline-section">
        <h2>Customer Churn Prediction Pipeline</h2>
        <p className="pipeline-subtext">
          A complete machine learning workflow powering accurate churn predictions.
        </p>

        <div className="pipeline-steps">

          <div className="step">
            <div className="step-number">1</div>
            <h3>Data Collection</h3>
            <p>Collect customer usage, billing, and engagement data.</p>
          </div>

          <div className="step">
            <div className="step-number">2</div>
            <h3>Data Preprocessing</h3>
            <p>Clean, transform, and prepare the dataset for modeling.</p>
          </div>

          <div className="step">
            <div className="step-number">3</div>
            <h3>Model Training</h3>
            <p>Train ML algorithms to detect churn patterns.</p>
          </div>

          <div className="step">
            <div className="step-number">4</div>
            <h3>Prediction & Results</h3>
            <p>Generate churn predictions with probability scores.</p>
          </div>

          <div className="step">
            <div className="step-number">5</div>
            <h3>Business Action</h3>
            <p>Use insights to improve retention strategies.</p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Home;