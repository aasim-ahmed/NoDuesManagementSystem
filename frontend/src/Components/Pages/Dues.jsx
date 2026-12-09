import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, XCircle, Send, Award, BookMarked, RefreshCw, Hourglass, AlertTriangle, Gauge, Layers, ListChecks, Building2, Mail, UserRound, Lightbulb, Check } from "lucide-react";
import { toast } from "react-toastify";
import AppPage from "../Layout/AppPage";
import { Button, Badge, StatusBadge, Modal, Textarea, PageHeader, StatCard, EmptyState, Progress, PageLoader } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession, updateSessionUser } from "../../lib/session";
import { ITEMS, formatDate } from "../../lib/constants";

function ClearanceBanner({ data, onRequest }) {
  const c = data.clearance;
  let tone, Icon, title, text, action;

  if (c?.status === "Approved") {
    tone = "border-brand-200 bg-brand-50"; Icon = Award;
    title = "You're cleared"; text = `Approved on ${formatDate(c.reviewedAt)}. Certificate ${c.certificateNo}.`;
    action = <Button variant="success" to={`/certificate/${c._id}`} icon={Award}>View certificate</Button>;
  } else if (c?.status === "Pending") {
    tone = "border-sky-200 bg-sky-50"; Icon = Hourglass;
    title = "Request under review"; text = `Submitted ${formatDate(c.createdAt)}. Your HOD will review it shortly.`;
  } else if (data.eligibleForClearance) {
    tone = "border-brand-200 bg-brand-50"; Icon = CheckCircle2;
    title = c?.status === "Rejected" ? "Ready to request again" : "All items approved";
    text = c?.status === "Rejected" ? `Previous request was rejected: “${c.hodRemark}”` : "You can now raise your dues clearance request.";
    action = <Button onClick={onRequest} icon={Send}>Request clearance</Button>;
  } else if (c?.status === "Rejected") {
    tone = "border-red-200 bg-red-50"; Icon = AlertTriangle;
    title = "Request rejected"; text = `HOD remark: “${c.hodRemark}”. Resolve pending items and request again.`;
  } else {
    tone = "border-ink-200 bg-white"; Icon = Clock;
    title = data.totals.subjects ? "Clearance in progress" : "Waiting for subjects";
    text = data.totals.subjects
      ? `${data.totals.approvedItems} of ${data.totals.totalItems} items approved. Once everything is approved you can request clearance.`
      : "No faculty has registered subjects for your semester and section yet.";
  }

  return (
    <div className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${tone}`}>
      <div className="flex items-start gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-soft ring-1 ring-ink-200/60"><Icon size={18} /></span>
        <div>
          <p className="font-medium text-ink-900">{title}</p>
          <p className="mt-0.5 text-sm text-ink-600">{text}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Journey({ data }) {
  const c = data.clearance;
  const steps = [
    { icon: Layers, label: "Subjects assigned", done: data.totals.subjects > 0 },
    { icon: ListChecks, label: "All items approved", done: data.eligibleForClearance || c?.status === "Approved" },
    { icon: Send, label: "Clearance requested", done: c?.status === "Pending" || c?.status === "Approved" },
    { icon: Award, label: "Certificate issued", done: c?.status === "Approved" },
  ];
  const current = steps.findIndex((st) => !st.done);
  return (
    <div className="card p-5">
      <p className="text-sm font-semibold text-ink-900">Your clearance journey</p>
      <ol className="mt-4 space-y-3.5">
        {steps.map((st, i) => {
          const state = st.done ? "done" : i === current ? "current" : "todo";
          return (
            <li key={st.label} className="flex items-center gap-3">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                state === "done" ? "bg-brand-600 text-white" : state === "current" ? "border-2 border-brand-500 bg-brand-50 text-brand-600" : "border border-ink-200 text-ink-400"}`}>
                {state === "done" ? <Check size={15} strokeWidth={3} /> : <st.icon size={15} />}
              </span>
              <span className={`text-sm ${state === "todo" ? "text-ink-400" : "text-ink-800"} ${state === "current" ? "font-medium" : ""}`}>{st.label}</span>
              {state === "current" && <span className="ml-auto text-[11px] font-medium uppercase tracking-wider text-ink-400">Now</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function HodCard({ hod, branch }) {
  return (
    <div className="card p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Building2 size={15} className="text-ink-400" />Your HOD</p>
      {hod ? (
        <div className="mt-3 space-y-1.5 text-sm">
          <p className="flex items-center gap-2 text-ink-800"><UserRound size={14} className="text-ink-400" />{hod.fullName}</p>
          <a href={`mailto:${hod.email}`} className="flex items-center gap-2 text-ink-500 hover:text-brand-600"><Mail size={14} className="text-ink-400" />{hod.email}</a>
        </div>
      ) : (
        <p className="mt-2 text-sm text-ink-500">No HOD has registered for {branch} yet. Clearance requests will be reviewed once they do.</p>
      )}
    </div>
  );
}

function Tips({ data }) {
  const tip = data.totals.rejectedItems > 0
    ? "Some items were rejected. Speak to the subject teacher, resubmit the work, and ask them to update the status."
    : data.totals.subjects === 0
      ? "Check that your semester and section on My profile are correct. Subjects appear once faculty add your class."
      : data.totals.pendingItems > 0
        ? "Pending items are waiting for your faculty. Make sure each piece of work has been handed in."
        : "Everything is approved. Request clearance whenever you're ready.";
  return (
    <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-5">
      <p className="flex items-center gap-2 text-sm font-semibold text-amber-900"><Lightbulb size={15} />Tip</p>
      <p className="mt-1.5 text-sm leading-relaxed text-amber-900/80">{tip}</p>
    </div>
  );
}

export default function StudentDashboard() {
  const session = useSession();
  const id = session?.user?._id;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [hod, setHod] = useState(undefined);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`Student/${id}/summary`);
      setData(data);
      updateSessionUser(data.student);
    } catch (err) {
      toast.error(errorMessage(err, "Could not load your dues"));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    load();
    api.get(`Student/${id}/hod`).then((r) => setHod(r.data)).catch(() => setHod(null));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setSending(true);
    try {
      await api.post("Clearance", { message });
      toast.success("Clearance request submitted");
      setOpen(false);
      setMessage("");
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (!data) return <AppPage>{loading ? <PageLoader label="Loading your dues…" /> : <EmptyState title="Couldn't load your dashboard" action={<Button onClick={load}>Retry</Button>} />}</AppPage>;
  const s = data.student;

  return (
    <AppPage>
      <PageHeader
        eyebrow={`${s.branch} · Semester ${s.semester} · Section ${s.section}`}
        title={`Hello, ${s.firstname}`}
        description={`Roll no. ${s.rollNumber}. Here's where your dues clearance stands.`}
        actions={<Button variant="secondary" icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>}
      />

      <div className="mt-8"><ClearanceBanner data={data} onRequest={() => setOpen(true)} /></div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-ink-500">Overall progress</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-100 text-ink-700"><Gauge size={16} /></span>
          </div>
          <p className="mt-3 font-display text-3xl font-semibold">{data.progress}%</p>
          <Progress value={data.progress} className="mt-3" />
        </div>
        <StatCard label="Approved" value={data.totals.approvedItems} hint={`of ${data.totals.totalItems} items`} icon={CheckCircle2} tone="brand" />
        <StatCard label="Pending" value={data.totals.pendingItems} hint="awaiting faculty" icon={Clock} tone="amber" />
        <StatCard label="Rejected" value={data.totals.rejectedItems} hint="needs resubmission" icon={XCircle} tone="red" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold">Subjects <span className="ml-1 text-sm font-normal text-ink-400">{data.subjects.length}</span></h2>
            <p className="text-sm text-ink-500">Status of each requirement, updated by your faculty.</p>
          </div>
        </div>
        {data.subjects.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {data.subjects.map((sub) => (
              <div key={sub.subject} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-600"><BookMarked size={18} /></span>
                    <div>
                      <p className="font-medium text-ink-900">{sub.subject}</p>
                      <p className="flex items-center gap-1 text-xs text-ink-500"><UserRound size={11} />{sub.faculty}</p>
                    </div>
                  </div>
                  <StatusBadge status={sub.status} />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={Math.round((Object.values(sub.items).filter((v) => v === "Approved").length / 3) * 100)} />
                  <span className="text-xs tabular-nums text-ink-500">{Object.values(sub.items).filter((v) => v === "Approved").length}/3</span>
                </div>
                <ul className="mt-4 divide-y divide-ink-100 rounded-xl border border-ink-100">
                  {ITEMS.map((it) => (
                    <li key={it.key} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="flex items-center gap-2.5 text-ink-700"><it.icon size={15} className="text-ink-400" />{it.label}</span>
                      <StatusBadge status={sub.items[it.key]} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="card"><EmptyState icon={BookMarked} title="No subjects yet" description="Subjects appear here once your faculty add your semester and section to their profile." action={<Button variant="secondary" to="/profile">Check my class details</Button>} /></div>
        )}
      </section>
      <aside className="space-y-4">
        <Journey data={data} />
        {hod !== undefined && <HodCard hod={hod} branch={s.branch} />}
        {data.clearance?.status !== "Approved" && <Tips data={data} />}
      </aside>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Request dues clearance"
        description="Your HOD will review the request and issue a digital certificate."
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit} loading={sending} icon={Send}>Submit request</Button></>}>
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-2.5 text-sm text-ink-600">
          <Badge tone="success">{data.totals.approvedItems}/{data.totals.totalItems}</Badge> items approved across {data.totals.subjects} subjects
        </div>
        <Textarea label="Note to HOD (optional)" name="message" maxLength={1000} placeholder="e.g. Required for semester registration"
          value={message} onChange={(e) => setMessage(e.target.value)} />
      </Modal>
    </AppPage>
  );
}
