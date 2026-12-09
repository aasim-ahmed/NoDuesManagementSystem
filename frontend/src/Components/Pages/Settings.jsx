import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { KeyRound, LogOut, Trash2, Check } from "lucide-react";
import AppPage from "../Layout/AppPage";
import { Button, Input, PasswordInput, PageHeader, Modal } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession, clearSession, ROLE_LABEL } from "../../lib/session";

const BASE = { student: "Student", faculty: "Faculty", hod: "Hod" };

export default function Settings() {
  const { role, user } = useSession() || { user: {} };
  const navigate = useNavigate();
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pw.newPassword.length < 8) return setPwError("New password must be at least 8 characters");
    if (pw.newPassword !== pw.confirm) return setPwError("Passwords do not match");
    setSaving(true);
    try {
      await api.put(`${BASE[role]}/changePassword/${user._id}`, { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success("Password updated");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete(`${BASE[role]}/delete/${user._id}`);
      clearSession();
      toast.success("Your account has been deleted");
      navigate("/");
    } catch (err) {
      toast.error(errorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <AppPage className="max-w-4xl">
      <PageHeader eyebrow="Account" title="Settings" description="Manage your password, session and account." />

      <section className="mt-8 grid gap-6 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><KeyRound size={16} className="text-ink-400" />Password</h2>
          <p className="mt-1 text-sm text-ink-500">You'll stay signed in on this device after changing it.</p>
          <ul className="mt-4 space-y-1.5 text-xs text-ink-500">
            {["At least 8 characters", "Mix letters and numbers", "Don't reuse another site's password"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check size={12} className="text-brand-600" />{t}</li>
            ))}
          </ul>
        </div>
        <form onSubmit={changePassword} className="card">
          <div className="space-y-4 p-6">
            <PasswordInput label="Current password" name="currentPassword" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordInput label="New password" name="newPassword" autoComplete="new-password" required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
              <PasswordInput label="Confirm new password" name="confirm" autoComplete="new-password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
            {pwError && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{pwError}</p>}
          </div>
          <div className="flex justify-end border-t border-ink-100 bg-ink-50/60 px-6 py-4">
            <Button type="submit" loading={saving}>Update password</Button>
          </div>
        </form>
      </section>

      <div className="my-10 h-px bg-ink-200/70" />

      <section className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><LogOut size={16} className="text-ink-400" />Session</h2>
          <p className="mt-1 text-sm text-ink-500">Sign out when you're on a shared or public computer.</p>
        </div>
        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p className="font-medium text-ink-900">Signed in as {ROLE_LABEL[role]}</p>
            <p className="text-ink-500">{user.email}</p>
          </div>
          <Button variant="secondary" icon={LogOut} onClick={() => { clearSession(); navigate("/"); }}>Sign out</Button>
        </div>
      </section>

      <div className="my-10 h-px bg-ink-200/70" />

      <section className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-red-600"><Trash2 size={16} />Delete account</h2>
          <p className="mt-1 text-sm text-ink-500">Permanently remove your account and its data.</p>
        </div>
        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-600">This can't be undone. {role === "student" ? "Your submissions and clearance history will be deleted." : "You'll lose access immediately."}</p>
          <Button variant="danger" icon={Trash2} onClick={() => setDel(true)}>Delete account</Button>
        </div>
      </section>

      <Modal open={del} onClose={() => setDel(false)} size="sm" title="Delete your account?"
        description="This permanently deletes your account. Type DELETE to confirm."
        footer={<><Button variant="secondary" onClick={() => setDel(false)}>Cancel</Button><Button variant="danger-solid" disabled={confirmText !== "DELETE"} loading={deleting} onClick={deleteAccount}>Delete permanently</Button></>}>
        <Input name="confirmDelete" placeholder="DELETE" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
      </Modal>
    </AppPage>
  );
}
