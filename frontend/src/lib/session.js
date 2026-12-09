import { useEffect, useState } from "react";

const KEYS = {
  student: ["studentToken", "studentData"],
  faculty: ["facultyToken", "facultyData"],
  hod: ["hodToken", "hodData"],
};

export const ROLE_LABEL = { student: "Student", faculty: "Faculty", hod: "Head of Department" };
export const DASHBOARD_PATH = { student: "/dues", faculty: "/facultyapproval", hod: "/hodapproval" };

const read = (key) => {
  try {
    const v = localStorage.getItem(key);
    return v && v !== "undefined" ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};

export function getSession() {
  const role = localStorage.getItem("userType");
  if (!KEYS[role]) return null;
  const [tokenKey, dataKey] = KEYS[role];
  const token = localStorage.getItem(tokenKey);
  const user = read(dataKey);
  if (!token || !user) return null;
  return { role, token, user };
}

export function setSession(role, token, user) {
  clearSession(false);
  const [tokenKey, dataKey] = KEYS[role];
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(dataKey, JSON.stringify(user));
  localStorage.setItem("userType", role);
  window.dispatchEvent(new Event("authChange"));
}

export function updateSessionUser(user) {
  const s = getSession();
  if (!s) return;
  localStorage.setItem(KEYS[s.role][1], JSON.stringify(user));
  window.dispatchEvent(new Event("authChange"));
}

export function clearSession(emit = true) {
  Object.values(KEYS).flat().forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem("userType");
  localStorage.removeItem("token");
  if (emit) window.dispatchEvent(new Event("authChange"));
}

export function displayName(session) {
  if (!session) return "";
  const u = session.user;
  if (session.role === "hod") return u.fullName;
  if (session.role === "faculty") return `${u.firstName} ${u.lastName}`;
  return `${u.firstname} ${u.lastname}`;
}

export function useSession() {
  const [session, set] = useState(getSession);
  useEffect(() => {
    const sync = () => set(getSession());
    window.addEventListener("authChange", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("authChange", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return session;
}
