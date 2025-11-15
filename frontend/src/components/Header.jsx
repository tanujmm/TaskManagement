import React from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="header">
      <h1>Task Manager Dashboard 📋</h1>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
};

export default Header;
