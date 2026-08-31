import { NavLink } from "react-router-dom";
import { useState } from "react";
import "./Navbar.css";

function Navbar() {

  /* ✅ CLOSED BY DEFAULT */
  const [open, setOpen] = useState(false);

  return (
    <div className={`sidebar ${open ? "open" : "closed"}`}>

      {/* TOGGLE BUTTON */}
      <button
        className="toggle-btn"
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>

      <h2 className="logo">{open ? "Churn AI" : "AI"}</h2>

      <nav className="nav-links">

        <NavLink to="/" className="nav-item">
          <span className="icon"></span>
          {open && <span>Login</span>}
        </NavLink>

        <NavLink to="/dashboard" className="nav-item">
          <span className="icon"></span>
          {open && <span>Dashboard</span>}
        </NavLink>

        <NavLink to="/prediction" className="nav-item">
          <span className="icon"></span>
          {open && <span>Prediction</span>}
        </NavLink>

      </nav>

    </div>
  );
}

export default Navbar;