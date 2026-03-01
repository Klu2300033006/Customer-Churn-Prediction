from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_curve, auc, confusion_matrix
)
from sklearn.preprocessing import LabelEncoder
from dotenv import load_dotenv
from pymongo import MongoClient

# ------------------------------
# Load environment variables
# ------------------------------
load_dotenv()  # loads .env file in same folder
MONGO_URI = os.getenv("MONGO_URI")

# ------------------------------
# Connect to MongoDB
# ------------------------------
try:
    client = MongoClient(MONGO_URI)
    db = client["customer_churn_db"]
    history_collection = db["prediction_history"]
    client.admin.command("ping")  # test connection
    print("✅ MongoDB Connected Successfully")
except Exception as e:
    print("❌ MongoDB Connection Failed:", e)

# ------------------------------
# Flask App
# ------------------------------
app = Flask(__name__)
CORS(app)

GRAPH_FOLDER = "graphs"
os.makedirs(GRAPH_FOLDER, exist_ok=True)

# ------------------------------
# Serve Graph Images
# ------------------------------
@app.route("/graphs/<filename>")
def get_graph(filename):
    return send_from_directory(GRAPH_FOLDER, filename)

# ------------------------------
# Train Model Endpoint
# ------------------------------
@app.route("/train", methods=["POST"])
def train_model():
    file = request.files["file"]
    try:
        # Read CSV or Excel
        if file.filename.endswith(".csv"):
            df = pd.read_csv(file)
        else:
            df = pd.read_excel(file)

        df = df.dropna(axis=1, how="all")
        df = df.dropna()

        # ------------------------------
        # AUTO TARGET COLUMN DETECTION
        # ------------------------------
        churn_col = None
        for col in df.columns:
            if col.lower() == "churn":
                churn_col = col
                break
        if churn_col is None:
            for col in df.columns:
                if df[col].nunique() == 2:
                    churn_col = col
                    break
        if churn_col is None:
            churn_col = df.columns[-1]

        # Convert target to numeric
        if df[churn_col].dtype == object:
            df[churn_col] = df[churn_col].astype(str).str.lower().map({
                "yes": 1, "no": 0,
                "true": 1, "false": 0,
                "1": 1, "0": 0
            })
        if df[churn_col].nunique() != 2:
            le_target = LabelEncoder()
            df[churn_col] = le_target.fit_transform(df[churn_col])

        # Encode categorical features
        for col in df.columns:
            if df[col].dtype == object and col != churn_col:
                le = LabelEncoder()
                df[col] = le.fit_transform(df[col].astype(str))
        df = df.fillna(0)

        X = df.drop(churn_col, axis=1)
        y = df[churn_col]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        # ------------------------------
        # Logistic Regression Model
        # ------------------------------
        lr_model = LogisticRegression(max_iter=5000, solver="liblinear")
        lr_model.fit(X_train, y_train)
        y_pred = lr_model.predict(X_test)
        y_prob = lr_model.predict_proba(X_test)[:, 1]
        average_prediction = y_pred.mean() * 100

        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, zero_division=0)
        recall = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)

        # ------------------------------
        # Confusion Matrix
        # ------------------------------
        tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()

        # ------------------------------
        # Score Graph
        # ------------------------------
        plt.figure()
        plt.bar(["Accuracy", "Precision", "Recall", "F1"], [accuracy, precision, recall, f1])
        plt.ylim(0, 1)
        plt.title("Model Performance Scores")
        score_path = os.path.join(GRAPH_FOLDER, "scores.png")
        plt.savefig(score_path)
        plt.close()

        # ------------------------------
        # ROC Curve
        # ------------------------------
        fpr, tpr, _ = roc_curve(y_test, y_prob)
        roc_auc = auc(fpr, tpr)

        plt.figure()
        plt.plot(fpr, tpr)
        plt.plot([0, 1], [0, 1])
        plt.xlabel("False Positive Rate")
        plt.ylabel("True Positive Rate")
        plt.title(f"ROC Curve (AUC = {roc_auc:.2f})")
        roc_path = os.path.join(GRAPH_FOLDER, "roc.png")
        plt.savefig(roc_path)
        plt.close()

        # ------------------------------
        # Feature Importance
        # ------------------------------
        rf_model = RandomForestClassifier()
        rf_model.fit(X_train, y_train)
        importances = rf_model.feature_importances_
        sorted_idx = importances.argsort()[::-1]

        plt.figure()
        plt.bar(X.columns[sorted_idx], importances[sorted_idx])
        plt.xticks(rotation=90)
        plt.title("Feature Importance")
        fi_path = os.path.join(GRAPH_FOLDER, "feature_importance.png")
        plt.savefig(fi_path)
        plt.close()

        # ------------------------------
        # Save prediction history to MongoDB
        # ------------------------------
        history_collection.insert_one({
            "date": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S"),
            "fileName": file.filename,
            "totalRecords": len(df),
            "averagePrediction": round(average_prediction, 2),
            "accuracy": round(accuracy * 100, 2),
            "precision": round(precision * 100, 2),
            "recall": round(recall * 100, 2),
            "f1_score": round(f1 * 100, 2),
            "roc_auc": round(roc_auc * 100, 2),
            "confusion_matrix": {
                "tn": int(tn),
                "fp": int(fp),
                "fn": int(fn),
                "tp": int(tp)
            }
        })

        return jsonify({
            "target_column_used": churn_col,
            "accuracy": round(accuracy * 100, 2),
            "precision": round(precision * 100, 2),
            "recall": round(recall * 100, 2),
            "f1_score": round(f1 * 100, 2),
            "roc_auc": round(roc_auc * 100, 2),
            "average_prediction": round(average_prediction, 2),
            "score_graph": f"http://127.0.0.1:5000/graphs/scores.png",
            "roc_graph": f"http://127.0.0.1:5000/graphs/roc.png",
            "feature_graph": f"http://127.0.0.1:5000/graphs/feature_importance.png",
            "confusion_matrix": {
                "tn": int(tn),
                "fp": int(fp),
                "fn": int(fn),
                "tp": int(tp)
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ------------------------------
# History Route
# ------------------------------
@app.route("/history", methods=["GET"])
def get_history():
    try:
        history = list(history_collection.find({}, {"_id": 0}))
        return jsonify(history)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ------------------------------
# Main
# ------------------------------
if __name__ == "__main__":
    app.run(debug=True)