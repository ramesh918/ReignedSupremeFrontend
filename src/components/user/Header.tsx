import React, { useState } from "react";
import { AppBar, Box, Toolbar } from "@mui/material";
import Logo from "../../assets/images/A.P.J_Abdul_Kalam.jpg";
import ReactDOM from "react-dom";
import SignupModal from "./Signup";
import SignInModal from "./Login";
import { useSelector, useDispatch } from "react-redux";
import { setUserToken } from "../../store/authSlice";
import "./Header.css";
import { ActivePage, setActivePage } from "../../store/activePageSlice";
import DeleteConfirmation from "../alerts/DeleteConfirmation";
import { useNavigate, NavLink } from "react-router-dom";
import FailureModel from "../alerts/Failure";
import SuccessModel from "../alerts/Success";

interface AuthState {
  token: string | null;
}

const Header: React.FC = () => {
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignoutOpen, setIsSignoutOpen] = useState(false);

  const [isFailure, setIsFailure] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const activePage = useSelector<{ activePage: ActivePage }, ActivePage["activePage"]>(
    (state) => state.activePage.activePage
  );

  const isAuthenticated = useSelector<{ auth: AuthState }, AuthState["token"]>(
    (state) => state.auth.token
  );

  const handleNavLinkClick = (link: string) => {
    dispatch(setActivePage({ activePage: link }));
  };

  const handleSignUp = () => setIsSignUpOpen(true);
  const handleCloseSignUp = () => setIsSignUpOpen(false);

  const handleSignIn = () => setIsSignInOpen((s: boolean) => !s);
  const handleCloseSignIn = () => setIsSignInOpen(false);

  const handleSignOutOpen = () => setIsSignoutOpen(true);
  const handleCloseSignout = () => setIsSignoutOpen(false);

  const handleSignout = () => {
    dispatch(setUserToken({ token: null }));
    navigate("/");
    dispatch(setActivePage({ activePage: "none" }));
    setIsSignoutOpen(false);
  };

  const handleSuccess = (status: boolean, message: string) => {
    setIsSuccessful(status);
    setSuccessMessage(message);
  };

  const handleSuccessClose = () => {
    setIsSuccessful(false);
    setSuccessMessage("");
  };

  const handleFailure = (status: boolean, message: string) => {
    setIsFailure(status);
    setErrorMessage(message);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: "#0d0835",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 2px 24px rgba(0,0,0,0.5)",
      }}
    >
      <Toolbar sx={{ minHeight: "64px !important", px: { xs: 2, md: 3 } }}>
        {/* Brand */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mr: 3 }}>
          <img
            src={Logo}
            alt="Logo"
            style={{
              height: 38,
              width: 38,
              borderRadius: "50%",
              border: "2px solid rgba(74, 222, 128, 0.35)",
              objectFit: "cover",
            }}
          />
          <span
            style={{
              color: "#4ade80",
              fontWeight: 700,
              fontSize: "17px",
              letterSpacing: "0.4px",
              whiteSpace: "nowrap",
            }}
          >
            Reigned Supreme
          </span>
        </Box>

        {/* Spacer */}
        <Box sx={{ flex: 1 }} />

        {/* Authenticated nav */}
        {isAuthenticated && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <NavLink
              to="/"
              className={`nav-link ${activePage === "/" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/")}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/choices"
              className={`nav-link ${activePage === "/choices" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/choices")}
            >
              Choices
            </NavLink>
            <NavLink
              to="/goals/choose"
              className={`nav-link ${activePage === "/goals/choose" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/goals/choose")}
            >
              Goals
            </NavLink>
            <NavLink
              to="/monthlyGoals/choose"
              className={`nav-link ${activePage === "/monthlyGoals/choose" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/monthlyGoals/choose")}
            >
              Monthly
            </NavLink>
            <NavLink
              to="/weeklyGoals/choose"
              className={`nav-link ${activePage === "/weeklyGoals/choose" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/weeklyGoals/choose")}
            >
              Weekly
            </NavLink>
            <NavLink
              to="/habits/choose"
              className={`nav-link ${activePage === "/habits/choose" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/habits/choose")}
            >
              Habits
            </NavLink>
            <NavLink
              to="/observations"
              className={`nav-link ${activePage === "/observations" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/observations")}
            >
              Observations
            </NavLink>
            <NavLink
              to="/expenses"
              className={`nav-link ${activePage === "/expenses" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/expenses")}
            >
              Expenses
            </NavLink>
            <NavLink
              to="/budget"
              className={`nav-link ${activePage === "/budget" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/budget")}
            >
              Budget
            </NavLink>
            <NavLink
              to="/patterns"
              className={`nav-link ${activePage === "/patterns" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/patterns")}
            >
              Patterns
            </NavLink>
            <NavLink
              to="/journal"
              className={`nav-link ${activePage === "/journal" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/journal")}
            >
              Journal
            </NavLink>
            <NavLink
              to="/network"
              className={`nav-link ${activePage === "/network" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/network")}
            >
              Network
            </NavLink>
            <NavLink
              to="/learning"
              className={`nav-link ${activePage === "/learning" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/learning")}
            >
              Learning
            </NavLink>
            <NavLink
              to="/threats"
              className={`nav-link ${activePage === "/threats" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/threats")}
            >
              Threats
            </NavLink>
            <NavLink
              to="/ideas"
              className={`nav-link ${activePage === "/ideas" ? "active" : ""}`}
              onClick={() => handleNavLinkClick("/ideas")}
            >
              Ideas
            </NavLink>
            <div className="nav-divider" />
            <button className="signout-btn" onClick={handleSignOutOpen}>
              Sign Out
            </button>
          </Box>
        )}

        {/* Unauthenticated nav */}
        {!isAuthenticated && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <button className="auth-btn" onClick={handleSignUp}>
              Sign Up
            </button>
            <button className="auth-btn" onClick={handleSignIn}>
              Sign In
            </button>
          </Box>
        )}
      </Toolbar>

      {isSignUpOpen &&
        ReactDOM.createPortal(
          <SignupModal
            isSignUpOpen={isSignUpOpen}
            closePopup={handleCloseSignUp}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {isSignInOpen &&
        ReactDOM.createPortal(
          <SignInModal
            isSignInOpen={isSignInOpen}
            closePopup={handleCloseSignIn}
            onSuccess={handleSuccess}
            onFailure={handleFailure}
          />,
          document.getElementById("modal") as HTMLElement
        )}

      {isSignoutOpen &&
        ReactDOM.createPortal(
          <DeleteConfirmation
            message="Are you sure you want to Sign Out?"
            onCancel={handleCloseSignout}
            onConfirm={handleSignout}
          />,
          document.getElementById("alert") as HTMLElement
        )}

      {isSuccessful &&
        ReactDOM.createPortal(
          <SuccessModel
            message={successMessage}
            isOpen={isSuccessful}
            onClose={handleSuccessClose}
          />,
          document.getElementById("success-alert") as HTMLElement
        )}

      {isFailure &&
        ReactDOM.createPortal(
          <FailureModel
            message={errorMessage}
            openModel={isFailure}
            onClose={() => setIsFailure((s: boolean) => !s)}
          />,
          document.getElementById("failure-alert") as HTMLElement
        )}
    </AppBar>
  );
};

export default Header;
