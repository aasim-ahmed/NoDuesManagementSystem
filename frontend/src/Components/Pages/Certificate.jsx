import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Printer, ArrowLeft, ShieldCheck } from "lucide-react";
import AppPage from "../Layout/AppPage";
import { Button, PageLoader, EmptyState, LogoMark } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { useSession, DASHBOARD_PATH } from "../../lib/session";
import { formatDate, COLLEGE } from "../../lib/constants";

export default function Certificate() {
  const { id } = useParams();
  const { role } = useSession() || {};
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`Clearance/${id}`).then(({ data }) => setDoc(data)).catch((err) => setError(errorMessage(err)));
  }, [id]);

  if (error) return <AppPage><EmptyState title="Certificate unavailable" description={error} action={<Button to={DASHBOARD_PATH[role]}>Back to dashboard</Button>} /></AppPage>;
  if (!doc) return <AppPage><PageLoader /></AppPage>;
  if (doc.status !== "Approved") return <AppPage><EmptyState title="Not issued yet" description="This clearance request hasn't been approved." action={<Button to={DASHBOARD_PATH[role]}>Back to dashboard</Button>} /></AppPage>;
  const s = doc.student;

  return (
    <AppPage className="max-w-4xl">
      <div className="no-print mb-6 flex items-center justify-between">
        <Button variant="ghost" icon={ArrowLeft} to={DASHBOARD_PATH[role]}>Back</Button>
        <Button icon={Printer} onClick={() => window.print()}>Print / Save PDF</Button>
      </div>

      <article className="relative overflow-hidden rounded-2xl border border-ink-200 bg-white p-8 shadow-soft sm:p-14 print:border-0 print:shadow-none">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-50" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <LogoMark className="h-16 w-16" />
              <div>
                <p className="font-display text-lg font-semibold leading-tight text-ink-900 sm:text-xl">{COLLEGE.name}, {COLLEGE.city}</p>
                <p className="mt-1 text-xs text-ink-500">{COLLEGE.affiliation}</p>
                <p className="mt-0.5 text-xs text-ink-500">{COLLEGE.campusAddress}</p>
              </div>
            </div>
            <p className="text-right text-xs text-ink-500">Certificate No.<br /><span className="font-mono text-sm font-medium text-ink-900">{doc.certificateNo}</span></p>
          </div>

          <p className="eyebrow mt-14">Dues clearance certificate</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            This certifies that <span className="underline decoration-brand-400 decoration-2 underline-offset-8">{s.firstname} {s.lastname}</span> has no outstanding academic dues.
          </h1>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-ink-600">
            All assignments, lab manuals and presentations for Semester {doc.semester} have been reviewed and approved by the respective faculty,
            and clearance has been granted by the Head of Department, {s.branch}.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-ink-100 py-6 text-sm sm:grid-cols-4">
            {[["Roll number", s.rollNumber], ["Branch", s.branch], ["Semester / Section", `${doc.semester} / ${s.section}`], ["Issued on", formatDate(doc.reviewedAt, { day: "numeric", month: "long", year: "numeric" })]].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-ink-500">{k}</dt><dd className="mt-1 font-medium text-ink-900">{v}</dd></div>
            ))}
          </dl>

          <div className="mt-12 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-xl italic text-ink-800">{doc.reviewedBy?.fullName}</p>
              <div className="mt-1 h-px w-56 bg-ink-300" />
              <p className="mt-2 text-xs text-ink-500">Head of Department, {doc.reviewedBy?.department || s.branch}</p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 text-xs font-medium text-brand-700 ring-1 ring-brand-200">
              <ShieldCheck size={15} />Digitally issued via {COLLEGE.portalName}, {COLLEGE.shortName}
            </div>
          </div>
          {doc.hodRemark && <p className="mt-8 text-xs text-ink-500">Remark: {doc.hodRemark}</p>}
        </div>
      </article>
    </AppPage>
  );
}
