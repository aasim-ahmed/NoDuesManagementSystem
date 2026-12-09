import { useCallback, useEffect, useMemo, useState } from "react";
import { Users, GraduationCap, Hourglass, Award, Search, Inbox, Check, X, Eye, RefreshCw, CircleCheck, CircleDashed, CircleAlert, CircleSlash, Mail, Phone, CalendarDays, Gauge, SearchX, UserPlus, MessageSquareQuote, Stamp } from "lucide-react";
import { toast } from "react-toastify";
import AppPage from "../Layout/AppPage";
import { Button, Badge, StatusBadge, PageHeader, StatCard, EmptyState, PageLoader, Avatar, Modal, Tabs, Textarea, Progress, Select } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession } from "../../lib/session";
import { ITEMS, SEMESTERS, formatDate, timeAgo } from "../../lib/constants";

const clearanceLabel = (st) =>
  st.clearance?.status === "Approved" ? "Cleared"
  : st.clearance?.status === "Pending" ? "Awaiting review"
  : st.summary.overall;

function StudentDetail({ student, onClose, onIssue, issuing }) {
  if (!student) return null;
  const { summary } = student;
  const canIssue = summary.eligibleForClearance && student.clearance?.status !== "Approved";
  return (
    <Modal open onClose={onClose} size="lg" title={`${student.firstname} ${student.lastname}`}
      description={`${student.rollNumber} · Semester ${student.semester} · Section ${student.section}`}
      footer={<>
        <Button variant="secondary" onClick={onClose}>Close</Button>
        {canIssue && <Button variant="success" icon={Award} loading={issuing} onClick={() => onIssue(student)}>Issue clearance</Button>}
      </>}>
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        {[[Mail, "Email", student.email], [Phone, "Phone", student.phonenumber], [CalendarDays, "Year", student.year], [Gauge, "Progress", `${summary.progress}%`]].map(([Icon, k, v]) => (
          <div key={k}><dt className="flex items-center gap-1.5 text-xs text-ink-500"><Icon size={12} />{k}</dt><dd className="mt-0.5 truncate font-medium text-ink-900">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 overflow-x-auto rounded-xl border border-ink-200">
        <table className="w-full min-w-[560px]">
          <thead className="bg-ink-50">
            <tr><th className="table-head">Subject</th>{ITEMS.map((i) => <th key={i.key} className="table-head"><span className="inline-flex items-center gap-1.5"><i.icon size={13} />{i.label}</span></th>)}</tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {summary.subjects.length ? summary.subjects.map((s) => (
              <tr key={s.subject}>
                <td className="table-cell"><p className="font-medium text-ink-900">{s.subject}</p><p className="text-xs text-ink-500">{s.faculty}</p></td>
                {ITEMS.map((i) => <td key={i.key} className="table-cell"><StatusBadge status={s.items[i.key]} /></td>)}
              </tr>
            )) : <tr><td colSpan={4} className="table-cell text-center text-ink-500">No subjects registered for this class.</td></tr>}
          </tbody>
        </table>
      </div>
      {student.clearance && (
        <div className="mt-4 rounded-xl bg-ink-50 p-4 text-sm">
          <div className="flex items-center gap-2"><span className="text-ink-500">Latest request:</span><StatusBadge status={student.clearance.status} /></div>
          {student.clearance.message && <p className="mt-2 text-ink-700">“{student.clearance.message}”</p>}
          {student.clearance.hodRemark && <p className="mt-1 text-ink-500">Your remark: {student.clearance.hodRemark}</p>}
        </div>
      )}
    </Modal>
  );
}

export default function HodApproval() {
  const session = useSession();
  const hod = session?.user;
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("requests");
  const [reqFilter, setReqFilter] = useState("Pending");
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState("");
  const [detail, setDetail] = useState(null);
  const [reject, setReject] = useState(null);
  const [remark, setRemark] = useState("");
  const [acting, setActing] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r, st] = await Promise.all([
        api.get(`Hod/${hod._id}/students`), api.get("Clearance/department"), api.get(`Hod/${hod._id}/stats`),
      ]);
      setStudents(s.data); setRequests(r.data); setStats(st.data);
    } catch (err) {
      toast.error(errorMessage(err, "Could not load department data"));
    } finally {
      setLoading(false);
    }
  }, [hod?._id]);

  useEffect(() => { if (hod?._id) load(); }, [hod?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const decide = async (req, decision, note = "") => {
    setActing(req._id + decision);
    try {
      await api.put(`Clearance/${req._id}/decision`, { decision, remark: note });
      toast.success(decision === "Approved" ? "Clearance approved — certificate issued" : "Request rejected");
      setReject(null); setRemark("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActing("");
    }
  };

  const issue = async (st) => {
    setActing("issue" + st._id);
    try {
      await api.post(`Clearance/issue/${st._id}`, {});
      toast.success("Clearance issued");
      setDetail(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActing("");
    }
  };

  const filteredReqs = requests.filter((r) => reqFilter === "all" || r.status === reqFilter);
  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) =>
      (!semester || String(s.semester) === String(semester)) &&
      (!q || `${s.firstname} ${s.lastname}`.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q)));
  }, [students, query, semester]);

  if (loading && !stats) return <AppPage><PageLoader label="Loading department…" /></AppPage>;

  return (
    <AppPage>
      <PageHeader eyebrow={`${hod.department} · Head of Department`} title="Department clearance"
        description="Review clearance requests, follow every student's progress, and issue certificates for your department."
        actions={<Button variant="secondary" icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>} />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Students" value={stats?.students ?? 0} icon={GraduationCap} />
        <StatCard label="Faculty" value={stats?.faculty ?? 0} icon={Users} />
        <StatCard label="Awaiting review" value={stats?.pending ?? 0} icon={Hourglass} tone="amber" />
        <StatCard label="Cleared" value={stats?.approved ?? 0} icon={Award} tone="brand" />
      </div>

      {students.length > 0 && (
        <div className="card mt-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink-900">Department readiness</p>
            <p className="text-xs text-ink-500">Based on faculty approvals across all subjects</p>
          </div>
          {(() => {
            const groups = [
              { key: "Ready", label: "Ready to clear", icon: CircleCheck, color: "bg-brand-500", text: "text-brand-700" },
              { key: "In Progress", label: "In progress", icon: CircleDashed, color: "bg-amber-400", text: "text-amber-700" },
              { key: "Has Rejections", label: "Has rejections", icon: CircleAlert, color: "bg-red-500", text: "text-red-600" },
              { key: "No Subjects", label: "No subjects", icon: CircleSlash, color: "bg-ink-300", text: "text-ink-500" },
            ].map((g) => ({ ...g, n: students.filter((s) => s.summary.overall === g.key).length }));
            return (
              <>
                <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-ink-100">
                  {groups.map((g) => g.n > 0 && <div key={g.key} className={g.color} style={{ width: `${(g.n / students.length) * 100}%` }} />)}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {groups.map((g) => (
                    <div key={g.key} className="flex items-center gap-2 text-sm">
                      <g.icon size={16} className={g.text} />
                      <span className="text-ink-600">{g.label}</span>
                      <span className="ml-auto font-semibold tabular-nums text-ink-900 sm:ml-1">{g.n}</span>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={view} onChange={setView} tabs={[
          { value: "requests", label: <span className="inline-flex items-center gap-1.5"><Inbox size={14} />Requests</span>, count: requests.filter((r) => r.status === "Pending").length },
          { value: "students", label: <span className="inline-flex items-center gap-1.5"><GraduationCap size={14} />All students</span>, count: students.length },
        ]} />
      </div>

      {view === "requests" ? (
        <div className="card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink-100 p-4">
            <p className="text-sm font-medium text-ink-900">Clearance requests</p>
            <Tabs value={reqFilter} onChange={setReqFilter} tabs={[
              { value: "Pending", label: "Pending" }, { value: "Approved", label: "Approved" },
              { value: "Rejected", label: "Rejected" }, { value: "all", label: "All" },
            ]} />
          </div>
          {filteredReqs.length ? (
            <ul className="divide-y divide-ink-100">
              {filteredReqs.map((r) => {
                const st = r.student || {};
                const full = students.find((s) => s._id === st._id);
                return (
                  <li key={r._id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <Avatar name={`${st.firstname} ${st.lastname}`} size={40} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-ink-900">{st.firstname} {st.lastname}</p>
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="text-xs text-ink-500">{st.rollNumber} · Sem {st.semester} · Sec {st.section} · requested {timeAgo(r.createdAt)}</p>
                        {r.message && <p className="mt-2 flex max-w-xl items-start gap-1.5 text-sm text-ink-600"><MessageSquareQuote size={14} className="mt-0.5 shrink-0 text-ink-400" />{r.message}</p>}
                        {r.status !== "Pending" && r.hodRemark && <p className="mt-1 text-xs text-ink-500">Remark: {r.hodRemark}</p>}
                        {r.certificateNo && <p className="mt-1 flex items-center gap-1 text-xs text-ink-500"><Stamp size={12} />Certificate {r.certificateNo} · {formatDate(r.reviewedAt)}</p>}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {full && <Button size="sm" variant="ghost" icon={Eye} onClick={() => setDetail(full)}>Details</Button>}
                      {r.status === "Pending" && <>
                        <Button size="sm" variant="danger" icon={X} onClick={() => { setReject(r); setRemark(""); }}>Reject</Button>
                        <Button size="sm" variant="success" icon={Check} loading={acting === r._id + "Approved"} onClick={() => decide(r, "Approved")}>Approve</Button>
                      </>}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={Inbox} title={reqFilter === "Pending" ? "You're all caught up" : "Nothing here"}
              description={reqFilter === "Pending" ? "New clearance requests from your department will show up here." : "No requests match this filter."} />
          )}
        </div>
      ) : (
        <div className="card mt-4 overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input className="input h-9 py-0 pl-9" placeholder="Search name or roll no." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <Select name="sem" className="sm:w-44 [&_select]:h-9 [&_select]:py-0" value={semester} onChange={(e) => setSemester(e.target.value)}
              options={[{ value: "", label: "All semesters" }, ...SEMESTERS.map((s) => ({ value: String(s), label: `Semester ${s}` }))]} />
          </div>
          {filteredStudents.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead className="bg-ink-50/70">
                  <tr>
                    <th className="table-head">Student</th><th className="table-head">Class</th>
                    <th className="table-head w-56">Progress</th><th className="table-head">Status</th><th className="table-head text-right"> </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filteredStudents.map((s) => (
                    <tr key={s._id} className="transition hover:bg-ink-50/50">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <Avatar name={`${s.firstname} ${s.lastname}`} size={32} />
                          <div><p className="font-medium text-ink-900">{s.firstname} {s.lastname}</p><p className="text-xs text-ink-500">{s.rollNumber}</p></div>
                        </div>
                      </td>
                      <td className="table-cell">Sem {s.semester} · {s.section}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-3"><Progress value={s.summary.progress} /><span className="w-9 text-right text-xs tabular-nums text-ink-500">{s.summary.progress}%</span></div>
                      </td>
                      <td className="table-cell"><StatusBadge status={clearanceLabel(s)} /></td>
                      <td className="table-cell text-right"><Button size="xs" variant="secondary" onClick={() => setDetail(s)}>View</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={students.length ? SearchX : UserPlus} title={students.length ? "No matching students" : "No students yet"}
              description={students.length ? "Try a different search or semester." : `Students who register under ${hod.department} will appear here.`} />
          )}
        </div>
      )}

      <StudentDetail student={detail} onClose={() => setDetail(null)} onIssue={issue} issuing={acting === "issue" + detail?._id} />

      <Modal open={!!reject} onClose={() => setReject(null)} size="sm" title="Reject clearance request"
        description="The student will see this remark on their dashboard."
        footer={<><Button variant="secondary" onClick={() => setReject(null)}>Cancel</Button>
          <Button variant="danger-solid" disabled={!remark.trim()} loading={acting === reject?._id + "Rejected"} onClick={() => decide(reject, "Rejected", remark)}>Reject request</Button></>}>
        <Textarea label="Remark" name="remark" autoFocus placeholder="e.g. Library book not returned" value={remark} onChange={(e) => setRemark(e.target.value)} />
        <div className="mt-3"><Badge tone="neutral" dot={false}>{reject?.student?.firstname} {reject?.student?.lastname} · {reject?.student?.rollNumber}</Badge></div>
      </Modal>
    </AppPage>
  );
}
