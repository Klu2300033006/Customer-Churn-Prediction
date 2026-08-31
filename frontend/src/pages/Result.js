import { useNavigate, useLocation } from "react-router-dom";
import "./Result.css";

function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state;

  if (!data) {
    return <h2 className="no-result">No Results Found</h2>;
  }

  return (
    <div className="main-layout">
      <div className="result-container">

        
        <div className="result-header">
          <h1>AI Model Evaluation Results</h1>
          <p>Customer churn model performance overview</p>
        </div>

        
        <div className="metrics-grid">
          <Metric title="Accuracy" value={data.accuracy} />
          <Metric title="Precision" value={data.precision} />
          <Metric title="Recall" value={data.recall} />
          <Metric title="F1 Score" value={data.f1_score} />
          <Metric title="Average Prediction" value={data.average_prediction} />
        </div>

       
        <div className="graphs-section">
          <div className="graph-card">
            <h3>Model Performance Scores</h3>
            <img src={data.score_graph} alt="Scores" />
          </div>

          <div className="graph-card">
            <h3>ROC Curve</h3>
            <img src={data.roc_graph} alt="ROC Curve" />
          </div>

          <div className="graph-card">
            <h3>Feature Importance</h3>
            <img src={data.feature_graph} alt="Feature Importance" />
          </div>

          <div className="graph-card">
            <h3>Confusion Matrix</h3>
            {data.confusion_matrix ? (
              <div className="confusion-matrix">
                <div className="cm-row">
                  <div className="cm-cell tn">TN<br />{data.confusion_matrix.tn}</div>
                  <div className="cm-cell fp">FP<br />{data.confusion_matrix.fp}</div>
                </div>
                <div className="cm-row">
                  <div className="cm-cell fn">FN<br />{data.confusion_matrix.fn}</div>
                  <div className="cm-cell tp">TP<br />{data.confusion_matrix.tp}</div>
                </div>
              </div>
            ) : (
              <p>No Confusion Matrix Data</p>
            )}
          </div>
        </div>

        
        <div className="result-footer">
          <button onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}

function Metric({ title, value }) {
  return (
    <div className="metric-card">
      <h3>{title}</h3>
      <p>{value}%</p>
    </div>
  );
}

export default Result;