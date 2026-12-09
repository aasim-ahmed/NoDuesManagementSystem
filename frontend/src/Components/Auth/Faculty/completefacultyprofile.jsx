import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check, Plus, Trash2, BookOpen, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";
import AppPage from "../../Layout/AppPage";
import { Button, Input, Select, Textarea, PageHeader, Avatar, Progress, EmptyState, PageLoader } from "../../ui";
import api, { errorMessage } from "../../../lib/api";
import { useSession, updateSessionUser } from "../../../lib/session";
import { DEPARTMENTS, SECTIONS, SEMESTERS } from "../../../lib/constants";

const MAX_PHOTO = 2 * 1024 * 1024;

export default function CompleteFacultyProfile() {
  const session = useSession();
  const id = session?.user?._id;
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [draft, setDraft] = useState({ semester: "", section: "", subject: "" });
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`Faculty/getProfile/${id}`)
      .then(({ data }) => { setProfile(data); setClasses(data.teachingDetails || []); })
      .catch((err) => toast.error(errorMessage(err, "Could not load your profile")));
  }, [id]);

  const checklist = useMemo(() => {
    if (!profile) return [];
    return [
      { label: "Basic details", done: !!(profile.firstName && profile.lastName && profile.department) },
      { label: "Professional info", done: !!(profile.specialization && profile.contactNumber && profile.experience !== undefined && profile.experience !== "") },
      { label: "Profile photo", done: !!profile.photo },
      { label: "At least one class", done: classes.length > 0 },
    ];
  }, [profile, classes]);
  const pct = checklist.length ? Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100) : 0;

  const set = (k) => (e) => setProfile({ ...profile, [k]: e.target.value });

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > MAX_PHOTO) return toast.error("Photo must be under 2 MB");
    const reader = new FileReader();
    reader.onload = async () => {
      setUploading(true);
      try {
        const { data } = await api.put(`Faculty/updatePhoto/${id}`, { photo: reader.result });
        setProfile((p) => ({ ...p, photo: data.faculty.photo }));
        updateSessionUser(data.faculty);
        toast.success("Photo updated");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const addClass = async () => {
    if (!draft.semester || !draft.section || !draft.subject.trim()) return toast.warn("Fill semester, section and subject");
    setAdding(true);
    try {
      const { data } = await api.post(`Faculty/${id}/addTeachingDetail`, { ...draft, subject: draft.subject.trim() });
      setClasses(data.faculty.teachingDetails);
      updateSessionUser(data.faculty);
      setDraft({ semester: draft.semester, section: draft.section, subject: "" });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  const removeClass = async (detailId) => {
    try {
      const { data } = await api.delete(`Faculty/${id}/deleteTeachingDetail/${detailId}`);
      setClasses(data.faculty.teachingDetails);
      updateSessionUser(data.faculty);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { firstName, lastName, department, experience, specialization, contactNumber, address } = profile;
      const { data } = await api.put(`Faculty/update/${id}`, { firstName, lastName, department, experience, specialization, contactNumber, address });
      updateSessionUser(data);
      setProfile(data);
      toast.success("Profile saved");
      if (classes.length) navigate("/facultyapproval");
      else toast.info("Add at least one class to start reviewing students");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <AppPage><PageLoader /></AppPage>;
  const name = `${profile.firstName} ${profile.lastName}`;

  return (
    <AppPage>
      <PageHeader eyebrow="Faculty setup" title="Complete your profile"
        description="Add your details and the classes you teach. Students in those classes will appear on your dashboard."
        actions={<Button variant="secondary" to="/facultyapproval">Skip for now</Button>} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-6">
          <div className="card p-6 text-center">
            <div className="relative mx-auto w-fit">
              <Avatar name={name} src={profile.photo} size={96} />
              <label className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-brand-600 text-white transition hover:bg-brand-700">
                {uploading ? <span className="h-3 w-3 animate-pulse rounded-full bg-white" /> : <Camera size={15} />}
                <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
              </label>
            </div>
            <p className="mt-4 font-medium text-ink-900">{name}</p>
            <p className="text-sm text-ink-500">{profile.employeeId} · {profile.department}</p>
          </div>

          <div className="card p-6">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-medium text-ink-900">Profile completion</p>
              <p className="font-display text-lg font-semibold">{pct}%</p>
            </div>
            <Progress value={pct} className="mt-3" />
            <ul className="mt-5 space-y-3">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-sm">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full ${c.done ? "bg-brand-500 text-white" : "border border-ink-300"}`}>
                    {c.done && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className={c.done ? "text-ink-900" : "text-ink-500"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="card">
            <div className="border-b border-ink-100 px-6 py-4">
              <h2 className="text-[15px] font-semibold">Classes you teach</h2>
              <p className="text-sm text-ink-500">Each entry links you to every student in that semester and section.</p>
            </div>
            <div className="grid gap-3 p-6 sm:grid-cols-[110px_110px_1fr_auto] sm:items-end">
              <Select label="Semester" placeholder="—" options={SEMESTERS} value={draft.semester} onChange={(e) => setDraft({ ...draft, semester: e.target.value })} name="semester" />
              <Select label="Section" placeholder="—" options={SECTIONS} value={draft.section} onChange={(e) => setDraft({ ...draft, section: e.target.value })} name="section" />
              <Input label="Subject" placeholder="e.g. Data Structures" value={draft.subject} name="subject"
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addClass())} />
              <Button type="button" icon={Plus} onClick={addClass} loading={adding} className="h-[42px]">Add</Button>
            </div>
            {classes.length ? (
              <ul className="divide-y divide-ink-100 border-t border-ink-100">
                {classes.map((c) => (
                  <li key={c._id} className="flex items-center justify-between px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-100 text-ink-600"><BookOpen size={16} /></span>
                      <div>
                        <p className="text-sm font-medium text-ink-900">{c.subject}</p>
                        <p className="text-xs text-ink-500">Semester {c.semester} · Section {c.section}</p>
                      </div>
                    </div>
                    <button onClick={() => removeClass(c._id)} className="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Remove class">
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border-t border-ink-100"><EmptyState icon={BookOpen} title="No classes yet" description="Add the semester, section and subject you teach." /></div>
            )}
          </section>

          <form onSubmit={save} className="card">
            <div className="border-b border-ink-100 px-6 py-4">
              <h2 className="text-[15px] font-semibold">Professional details</h2>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <Input label="First name" name="firstName" value={profile.firstName || ""} onChange={set("firstName")} />
              <Input label="Last name" name="lastName" value={profile.lastName || ""} onChange={set("lastName")} />
              <Select label="Department" name="department" options={DEPARTMENTS.includes(profile.department) ? DEPARTMENTS : [profile.department, ...DEPARTMENTS]} value={profile.department || ""} onChange={set("department")} />
              <Input label="Email" name="email" value={profile.email} disabled />
              <Input label="Specialization" name="specialization" placeholder="e.g. Machine Learning" value={profile.specialization || ""} onChange={set("specialization")} />
              <Input label="Experience (years)" name="experience" type="number" min="0" value={profile.experience ?? ""} onChange={set("experience")} />
              <Input label="Contact number" name="contactNumber" inputMode="numeric" value={profile.contactNumber || ""} onChange={set("contactNumber")} className="sm:col-span-2" />
              <Textarea label="Address" name="address" value={profile.address || ""} onChange={set("address")} className="sm:col-span-2" />
            </div>
            <div className="flex justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-6 py-4">
              <Button type="submit" loading={saving} iconRight={ArrowRight}>Save and continue</Button>
            </div>
          </form>
        </div>
      </div>
    </AppPage>
  );
}
