import { FileText, FlaskConical, Presentation } from "lucide-react";

export const COLLEGE = {
  name: "Prashanti Institute of Technology and Science",
  portalName: "Dues Clearance for Students",
  shortName: "PITS",
  group: "Prashanti Group of Institutions",
  city: "Ujjain",
  motto: "सा विद्या या विमुक्तये",
  affiliation: "Affiliated to RGPV, Bhopal · Approved by AICTE, New Delhi",
  campusAddress: "Gram Gangedi, Near Mahaveer Tapobhumi, Indore Road, Ujjain (M.P.) 456006",
  cityOffice: "9, Saket Nagar, Sanwer Road, Ujjain (M.P.) 456010",
  phone: "0734-2508215, 2508255",
  mobile: "+91 93010 99576",
  email: "prashanti.institute@gmail.com",
  website: "https://prashantiinstitute.com",
  programmes: ["B.Tech", "M.Tech", "MBA", "MCA", "BBA", "B.Com"],
};

// B.Tech branches offered at PITS (RGPV affiliated) plus the MCA department
export const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Artificial Intelligence & Data Science",
  "Electronics & Communication Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Master of Computer Applications",
];
export const YEARS = ["1st", "2nd", "3rd", "4th"];
export const SECTIONS = ["A", "B", "C", "D", "E"];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const ITEMS = [
  { key: "assignment", label: "Assignment", icon: FileText, hint: "Written assignments for the subject" },
  { key: "labManual", label: "Lab manual", icon: FlaskConical, hint: "Completed and signed practical record" },
  { key: "presentation", label: "Presentation", icon: Presentation, hint: "Seminar or class presentation" },
];

export const formatDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("en-IN", opts) : "—";

export const timeAgo = (d) => {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  const units = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [u, n] of units) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 ? "s" : ""} ago`; }
  return "";
};
