import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./Components/Layout/Navbar.jsx";
import Footer from "./Components/Layout/Footer.jsx";
import PrivateRoute from "./Components/PrivateRoute.jsx";

import Home from "./Components/Pages/Home.jsx";
import About from "./Components/Pages/About.jsx";
import Services from "./Components/Pages/Services.jsx";
import NotFound from "./Components/Pages/NotFound.jsx";
import Login from "./Components/Auth/Login.jsx";
import Register from "./Components/Auth/Register.jsx";
import ForgotPassword from "./Components/Auth/ForgotPassword.jsx";
import CompleteFacultyProfile from "./Components/Auth/Faculty/completefacultyprofile.jsx";
import StudentDashboard from "./Components/Pages/Dues.jsx";
import FacultyApproval from "./Components/Pages/Facultyapproval.jsx";
import HodApproval from "./Components/Pages/HodApproval.jsx";
import Profile from "./Components/Pages/Profile.jsx";
import Settings from "./Components/Pages/Settings.jsx";
import Notifications from "./Components/Pages/Notifications.jsx";
import Certificate from "./Components/Pages/Certificate.jsx";

const ANY = ["student", "faculty", "hod"];
const guard = (el, roles = ANY) => <PrivateRoute allowedUserTypes={roles}>{el}</PrivateRoute>;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Chrome({ children }) {
  const { pathname } = useLocation();
  const bare = /^\/(login|register|forgot-password)/i.test(pathname) || /^\/(loginas|registeras)/i.test(pathname);
  return (
    <>
      <Navbar />
      {children}
      {!bare && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Chrome>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          {/* Legacy URLs */}
          <Route path="/loginasstudent" element={<Navigate to="/login?role=student" replace />} />
          <Route path="/loginasfaculty" element={<Navigate to="/login?role=faculty" replace />} />
          <Route path="/loginashod" element={<Navigate to="/login?role=hod" replace />} />
          <Route path="/registerasstudent" element={<Navigate to="/register?role=student" replace />} />
          <Route path="/registerasfaculty" element={<Navigate to="/register?role=faculty" replace />} />
          <Route path="/registerashod" element={<Navigate to="/register?role=hod" replace />} />

          <Route path="/dues" element={guard(<StudentDashboard />, ["student"])} />
          <Route path="/facultyapproval" element={guard(<FacultyApproval />, ["faculty"])} />
          <Route path="/completefacultyprofile" element={guard(<CompleteFacultyProfile />, ["faculty"])} />
          <Route path="/hodapproval" element={guard(<HodApproval />, ["hod"])} />
          <Route path="/certificate/:id" element={guard(<Certificate />, ["student", "hod"])} />
          <Route path="/profile" element={guard(<Profile />)} />
          <Route path="/settings" element={guard(<Settings />)} />
          <Route path="/notifications" element={guard(<Notifications />)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Chrome>
      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar newestOnTop closeButton={false} theme="light" />
    </BrowserRouter>
  );
}
