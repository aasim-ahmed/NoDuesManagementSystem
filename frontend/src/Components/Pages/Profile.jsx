import { useEffect, useState } from "react";
import { Pencil, IdCard, Mail, Phone, Building2, CalendarDays, Layers, Hash, Cake, BadgeCheck, Sparkles, Briefcase, MapPin, BookMarked, KeyRound, Bell, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import AppPage from "../Layout/AppPage";
import { Button, Input, Select, PageHeader, Avatar, Badge, PageLoader } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession, updateSessionUser, displayName, ROLE_LABEL } from "../../lib/session";
import { YEARS, SECTIONS, SEMESTERS, formatDate } from "../../lib/constants";

const ENDPOINT = {
  student: { get: (id) => `Student/profile/${id}`, put: (id) => `Student/update/${id}` },
  faculty: { get: (id) => `Faculty/getProfile/${id}`, put: (id) => `Faculty/update/${id}` },
  hod: { get: (id) => `Hod/profile/${id}`, put: (id) => `Hod/update/${id}` },
};

function Row({ icon: Icon, label, value }) {
  return (
    <div className="grid grid-cols-3 gap-4 px-6 py-4 text-sm">
      <dt className="flex items-center gap-2.5 text-ink-500"><Icon size={15} className="shrink-0 text-ink-400" />{label}</dt>
      <dd className="col-span-2 font-medium text-ink-900">{value || "—"}</dd>
    </div>
  );
}

export default function Profile() {
  const session = useSession();
  const { role, user } = session || { user: {} };
  const [data, setData] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(ENDPOINT[role].get(user._id)).then(({ data }) => { setData(data); updateSessionUser(data); })
      .catch((err) => toast.error(errorMessage(err)));
  }, [role, user._id]);

  const startEdit = () => {
    if (role === "student") setForm({ firstname: data.firstname, lastname: data.lastname, phonenumber: data.phonenumber, year: data.year, semester: String(data.semester), section: data.section });
    if (role === "hod") setForm({ fullName: data.fullName, phonenumber: data.phonenumber });
    setEdit(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data: updated } = await api.put(ENDPOINT[role].put(user._id), form);
      setData(updated); updateSessionUser(updated); setEdit(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!data) return <AppPage><PageLoader /></AppPage>;
  const name = displayName({ role, user: data });

  const rows = role === "student" ? [
    [IdCard, "Roll number", data.rollNumber], [Mail, "Email", data.email], [Phone, "Phone", data.phonenumber], [Building2, "Branch", data.branch],
    [CalendarDays, "Year", data.year], [Layers, "Semester", data.semester], [Hash, "Section", data.section], [Cake, "Date of birth", formatDate(data.dob)],
  ] : role === "faculty" ? [
    [BadgeCheck, "Employee ID", data.employeeId], [Mail, "Email", data.email], [Building2, "Department", data.department], [Sparkles, "Specialization", data.specialization],
    [Briefcase, "Experience", data.experience !== undefined && data.experience !== null ? `${data.experience} years` : ""], [Phone, "Contact", data.contactNumber], [MapPin, "Address", data.address],
    [BookMarked, "Classes", (data.teachingDetails || []).map((t) => `${t.subject} (S${t.semester}-${t.section})`).join(", ")],
  ] : [
    [BadgeCheck, "Employee ID", data.employeeId], [Mail, "Email", data.email], [Building2, "Department", data.department], [Phone, "Phone", data.phonenumber],
  ];

  return (
    <AppPage className="max-w-4xl">
      <PageHeader eyebrow="Account" title="My profile" description={role === "student" ? "Your personal and academic details. Keep your semester and section up to date so the right subjects appear." : "Your personal and professional details."} />
      <div className="mt-8 card overflow-hidden">
        <div className="flex flex-col gap-5 border-b border-ink-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={name} src={data.photo} size={64} />
            <div>
              <p className="text-lg font-semibold text-ink-900">{name}</p>
              <div className="mt-1 flex items-center gap-2"><Badge tone="dark" dot={false}>{ROLE_LABEL[role]}</Badge><span className="text-xs text-ink-500">Joined {formatDate(data.createdAt, { month: "short", year: "numeric" })}</span></div>
            </div>
          </div>
          {!edit && (role === "faculty"
            ? <Button variant="secondary" icon={Pencil} to="/completefacultyprofile">Edit profile</Button>
            : <Button variant="secondary" icon={Pencil} onClick={startEdit}>Edit profile</Button>)}
        </div>

        {edit ? (
          <form onSubmit={save}>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              {role === "student" ? <>
                <Input label="First name" name="firstname" value={form.firstname} onChange={set("firstname")} />
                <Input label="Last name" name="lastname" value={form.lastname} onChange={set("lastname")} />
                <Input label="Phone" name="phonenumber" inputMode="numeric" maxLength={10} value={form.phonenumber} onChange={set("phonenumber")} />
                <Select label="Year" name="year" options={YEARS} value={form.year} onChange={set("year")} />
                <Select label="Semester" name="semester" options={SEMESTERS.map(String)} value={form.semester} onChange={set("semester")} hint="Changing semester changes the subjects you're tracked on." />
                <Select label="Section" name="section" options={SECTIONS} value={form.section} onChange={set("section")} />
              </> : <>
                <Input label="Full name" name="fullName" value={form.fullName} onChange={set("fullName")} />
                <Input label="Phone" name="phonenumber" inputMode="numeric" maxLength={10} value={form.phonenumber} onChange={set("phonenumber")} />
              </>}
            </div>
            <div className="flex justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-6 py-4">
              <Button variant="secondary" type="button" onClick={() => setEdit(false)}>Cancel</Button>
              <Button type="submit" loading={saving}>Save changes</Button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-ink-100">{rows.map(([i, l, v]) => <Row key={l} icon={i} label={l} value={v} />)}</dl>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[[KeyRound, "Password & security", "Change your password or delete your account", "/settings"], [Bell, "Notifications", "Approvals, rejections and clearance updates", "/notifications"]].map(([Icon, t, d, to]) => (
          <Link key={to} to={to} className="card group flex items-center gap-4 p-5 transition hover:border-ink-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-700"><Icon size={18} /></span>
            <div className="flex-1"><p className="text-sm font-medium text-ink-900">{t}</p><p className="text-xs text-ink-500">{d}</p></div>
            <ChevronRight size={16} className="text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-ink-600" />
          </Link>
        ))}
      </div>
    </AppPage>
  );
}
