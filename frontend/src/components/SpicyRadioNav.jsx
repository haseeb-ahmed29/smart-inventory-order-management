/*
From Uiverse.io by abdo_6865 - https://uiverse.io/abdo_6865/spicy-lion-6
MIT License, Copyright (c) abdo_6865 (Abdo)
*/

import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./SpicyRadioNav.css";

export default function SpicyRadioNav() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const prefix = user?.role === "admin" ? "/admin" : "/user";

  const options = [
    { id: "spicy-nav-dashboard", label: "Dashboard", value: "dashboard", path: `${prefix}/dashboard` },
    { id: "spicy-nav-profile", label: "Profile", value: "profile", path: `${prefix}/profile` },
    { id: "spicy-nav-settings", label: "Settings", value: "settings", path: `${prefix}/settings` },
  ];

  const currentValue = location.pathname.includes("/profile")
    ? "profile"
    : location.pathname.includes("/settings")
    ? "settings"
    : "dashboard";

  const handleChange = (opt) => {
    navigate(opt.path);
  };

  return (
    <div className="uiverse-spicy-radio" role="radiogroup" aria-label="Dashboard, Profile and Settings navigation">
      {options.map((opt) => (
        <label key={opt.id} htmlFor={opt.id}>
          {opt.label}
          <input
            type="radio"
            id={opt.id}
            name="uiverse-spicy-nav"
            value={opt.value}
            checked={currentValue === opt.value}
            onChange={() => handleChange(opt)}
          />
        </label>
      ))}
    </div>
  );
}
