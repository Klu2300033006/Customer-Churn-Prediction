

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser"; // EmailJS import
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    // Email validation (Gmail only)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      alert("Please enter a valid Gmail address ❌");
      return;
    }

    // Password validation
    const passwordRegex = /^[A-Z](?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{5,}$/;
    if (!passwordRegex.test(password)) {
      alert(
        "Password must start with a capital letter, include a number, a special character, and be at least 6 characters long ❌"
      );
      return;
    }

    // Check if user exists
    let users = JSON.parse(localStorage.getItem("users")) || [];
    const exists = users.find((u) => u.email === email);
    if (exists) {
      alert("User already exists");
      return;
    }

    // Save user
    users.push({ username, email, password });
    localStorage.setItem("users", JSON.stringify(users));
    setIsRegister(false);

    try {
      // Send email via EmailJS
      await emailjs.send(
        "service_imdess8",    // ✅ Service ID
        "template_l3futlg",   // ✅ Template ID
        {
          to_name: username,
          to_email: email,
          message_html: `
            You have been registered successfully with Churn AI! 🎉
            Welcome aboard ${username}! Continue your journey and explore our Customer Churn Prediction System.
          `,
        },
        "Fgrf6-fvOaZwtIDKM"    
      );

      alert("Registration Successful ✅. Confirmation email sent!");
    } catch (err) {
      console.error("Email sending error:", err);
      alert("Registration Successful ✅, but email could not be sent ❌");
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      alert("Invalid Credentials ❌");
      return;
    }
    localStorage.setItem("currentUser", JSON.stringify(user));
    navigate("/dashboard");
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1>Churn AI</h1>
        <p>Customer Churn Prediction System</p>

        <form onSubmit={isRegister ? handleRegister : handleLogin}>
          {isRegister && (
            <input
              type="text"
              placeholder="Username"
              className="login-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            className="login-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="login-btn">{isRegister ? "Register" : "Login"}</button>
        </form>

        <p className="switch-text">
          {isRegister ? "Already have an account?" : "New user?"}
          <span onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? " Login" : " Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;