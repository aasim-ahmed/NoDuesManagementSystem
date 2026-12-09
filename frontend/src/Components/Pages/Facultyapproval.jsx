import { useEffect, useMemo, useState } from "react";
import { Check, X, Search, Users, CheckCircle2, Clock, XCircle, Settings2, CheckCheck, BookOpen, BookMarked, RotateCcw, SearchX, UserPlus } from "lucide-react";
import { toast } from "react-toastify";
import AppPage from "../Layout/AppPage";
import { Button, PageHeader, StatCard, EmptyState, PageLoader, Avatar, Modal, Tabs } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession } from "../../lib/session";
import { ITEMS, formatDate } from "../../lib/constants";

const classKey = (r) => `${r.subject}|${r.semester}|${String(r.section).toUpperCase()}`;

function ItemToggle({ value, onChange, busy, label }) {
  const btn = (target, Icon, active, activeCls) => (
    <button type="button" disabled={busy} onClick={() => onChange(value === target ? "Pending" : target)}
      title={value === target ? "Reset to pending" : target === "Approved" ? "Approve" : "Reject"}
      aria-label={value === target ? `Reset ${label} to pending` : `${target === "Approved" ? "Approve" : "Reject"} ${label}`}
      aria-pressed={value === target}
      className={`flex h-7 w-7 items-center justify-center rounded-md transition disabled:opacity-50 ${active ? activeCls : "text-ink-400 hover:bg-ink-100 hover:text-ink-700"}`}>
      <Icon size={14} strokeWidth={2.5} />
    </button>
  );
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-ink-200 bg-white p-0.5">
      {btn("Approved", Check, value === "Approved", "bg-brand-600 text-white")}
      {btn("Rejected", X, value === "Rejected", "bg-red-600 text-white")}
    </div>
  );
}

export default function FacultyApproval() {
  const session = useSession();
  const id = session?.user?._id;
  const [rows, setRows] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState({});
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`Faculty/${id}/students`)
      .then(({ data }) => {
        setRows(data.rows);
        const uniq = [];
        const seen = new Set();
        data.classes.forEach((c) => { const k = classKey(c); if (!seen.has(k)) { seen.add(k); uniq.push({ ...c, key: k }); } });
        setClasses(uniq);
        setActive((a) => a || uniq[0]?.key || "");
      })
      .catch((err) => toast.error(errorMessage(err, "Could not load students")))
      .finally(() => setLoading(false));
  }, [id]);

  const save = async (row, items) => {
    setBusy((b) => ({ ...b, [row.id]: true }));
    const prev = row.items;
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, items } : r)));
    try {
      await api.post("Student/updateStatus", { studentId: row.studentId, subject: row.subject, ...items });
    } catch (err) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, items: prev } : r)));
      toast.error(errorMessage(err, "Couldn't save the change"));
      throw err;
    } finally {
      setBusy((b) => ({ ...b, [row.id]: false }));
    }
  };

  const classRows = useMemo(() => rows.filter((r) => classKey(r) === active), [rows, active]);
  const rowState = (r) => {
    const v = Object.values(r.items);
    return v.every((x) => x === "Approved") ? "approved" : v.some((x) => x === "Rejected") ? "rejected" : "pending";
  };
  const visible = classRows.filter((r) => {
    const q = query.trim().toLowerCase();
    const matches = !q || r.studentName.toLowerCase().includes(q) || r.rollNumber.toLowerCase().includes(q);
    return matches && (filter === "all" || rowState(r) === filter);
  });

  const counts = useMemo(() => {
    const all = rows.flatMap((r) => Object.values(r.items));
    return {
      students: new Set(rows.map((r) => r.studentId)).size,
      approved: all.filter((v) => v === "Approved").length,
      pending: all.filter((v) => v === "Pending").length,
      rejected: all.filter((v) => v === "Rejected").length,
    };
  }, [rows]);

  const pendingInClass = classRows.filter((r) => Object.values(r.items).some((v) => v === "Pending"));
  const approveAll = async () => {
    setBulkLoading(true);
    let failed = 0;
    for (const r of pendingInClass) {
      const items = Object.fromEntries(Object.entries(r.items).map(([k, v]) => [k, v === "Pending" ? "Approved" : v]));
      try { await save(r, items); } catch { failed += 1; }
    }
    setBulkLoading(false);
    setConfirmBulk(false);
    if (!failed) toast.success(`Approved pending items for ${pendingInClass.length} students`);
  };

  if (loading) return <AppPage><PageLoader label="Loading your classes…" /></AppPage>;
  const current = classes.find((c) => c.key === active);

  return (
    <AppPage>
      <PageHeader eyebrow="Faculty dashboard" title="Student submissions"
        description="Pick a class, then approve or reject each student's assignment, lab manual and presentation. Changes save instantly."
        actions={<Button variant="secondary" icon={Settings2} to="/completefacultyprofile">Manage classes</Button>} />

      {!classes.length ? (
        <div className="card mt-8">
          <EmptyState icon={BookOpen} title="You haven't added any classes"
            description="Add the semester, section and subject you teach to see your students here."
            action={<Button to="/completefacultyprofile">Add classes</Button>} />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Students" value={counts.students} hint={`across ${classes.length} classes`} icon={Users} />
            <StatCard label="Approved items" value={counts.approved} icon={CheckCircle2} tone="brand" />
            <StatCard label="Pending items" value={counts.pending} icon={Clock} tone="amber" />
            <StatCard label="Rejected items" value={counts.rejected} icon={XCircle} tone="red" />
          </div>

          <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
            {classes.map((c) => (
              <button key={c.key} onClick={() => setActive(c.key)}
                className={`shrink-0 rounded-xl border px-4 py-2.5 text-left transition ${active === c.key ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"}`}>
                {(() => {
                  const rs = rows.filter((r) => classKey(r) === c.key);
                  const done = rs.filter((r) => Object.values(r.items).every((v) => v === "Approved")).length;
                  const on = active === c.key;
                  return (
                    <>
                      <p className="flex items-center gap-1.5 text-sm font-medium"><BookMarked size={14} className={on ? "text-brand-400" : "text-ink-400"} />{c.subject}</p>
                      <p className={`mt-0.5 text-xs ${on ? "text-ink-300" : "text-ink-500"}`}>Sem {c.semester} · Sec {String(c.section).toUpperCase()} · {done}/{rs.length} cleared</p>
                    </>
                  );
                })()}
              </button>
            ))}
          </div>

          <div className="card mt-4 overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-ink-100 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:w-72">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input className="input h-9 py-0 pl-9" placeholder="Search name or roll no." value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Tabs value={filter} onChange={setFilter} tabs={[
                  { value: "all", label: "All", count: classRows.length },
                  { value: "pending", label: "Pending", count: classRows.filter((r) => rowState(r) === "pending").length },
                  { value: "approved", label: "Cleared", count: classRows.filter((r) => rowState(r) === "approved").length },
                  { value: "rejected", label: "Rejected", count: classRows.filter((r) => rowState(r) === "rejected").length },
                ]} />
                <Button size="sm" variant="secondary" icon={CheckCheck} disabled={!pendingInClass.length} onClick={() => setConfirmBulk(true)}>Approve all pending</Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-ink-100 bg-ink-50/40 px-4 py-2.5 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1.5"><span className="flex h-5 w-5 items-center justify-center rounded bg-brand-600 text-white"><Check size={11} strokeWidth={3} /></span>Approved</span>
              <span className="inline-flex items-center gap-1.5"><span className="flex h-5 w-5 items-center justify-center rounded bg-red-600 text-white"><X size={11} strokeWidth={3} /></span>Rejected</span>
              <span className="inline-flex items-center gap-1.5"><RotateCcw size={12} />Click a highlighted button again to reset it to pending</span>
              <span className="ml-auto">Students are notified of every change</span>
            </div>
            {visible.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px]">
                  <thead className="bg-ink-50/70">
                    <tr>
                      <th className="table-head">Student</th>
                      {ITEMS.map((it) => <th key={it.key} className="table-head"><span className="inline-flex items-center gap-1.5"><it.icon size={13} />{it.label}</span></th>)}
                      <th className="table-head">Updated</th>
                      <th className="table-head text-right">Quick</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100">
                    {visible.map((r) => {
                      const allApproved = Object.values(r.items).every((v) => v === "Approved");
                      return (
                        <tr key={r.id} className="transition hover:bg-ink-50/50">
                          <td className="table-cell">
                            <div className="flex items-center gap-3">
                              <Avatar name={r.studentName} size={32} />
                              <div>
                                <p className="font-medium text-ink-900">{r.studentName}</p>
                                <p className="text-xs text-ink-500">{r.rollNumber}</p>
                              </div>
                            </div>
                          </td>
                          {ITEMS.map((it) => (
                            <td key={it.key} className="table-cell">
                              <ItemToggle value={r.items[it.key]} busy={busy[r.id]} label={`${it.label.toLowerCase()} for ${r.studentName}`}
                                onChange={(v) => save(r, { ...r.items, [it.key]: v }).catch(() => {})} />
                            </td>
                          ))}
                          <td className="table-cell text-xs text-ink-500">{formatDate(r.updatedAt)}</td>
                          <td className="table-cell text-right">
                            <Button size="xs" variant={allApproved ? "ghost" : "secondary"} disabled={busy[r.id]}
                              onClick={() => save(r, Object.fromEntries(ITEMS.map((i) => [i.key, allApproved ? "Pending" : "Approved"]))).catch(() => {})}>
                              {allApproved ? "Reset" : "Approve all"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={classRows.length ? SearchX : UserPlus} title={classRows.length ? "No matching students" : "No students in this class yet"}
                description={classRows.length ? "Try a different search or filter." : `Students registered in semester ${current?.semester}, section ${current?.section} will appear here.`} />
            )}
          </div>
        </>
      )}

      <Modal open={confirmBulk} onClose={() => setConfirmBulk(false)} size="sm" title="Approve all pending?"
        description={`Every pending item for ${pendingInClass.length} students in ${current?.subject} will be marked approved. Rejected items are left unchanged.`}
        footer={<><Button variant="secondary" onClick={() => setConfirmBulk(false)}>Cancel</Button><Button variant="success" loading={bulkLoading} onClick={approveAll}>Approve</Button></>} />
    </AppPage>
  );
}
