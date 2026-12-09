import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BellOff, CheckCheck, Trash2, CheckCircle2, XCircle, Info, AlertTriangle, ChevronRight, MailOpen } from "lucide-react";
import { toast } from "react-toastify";
import AppPage from "../Layout/AppPage";
import { Button, PageHeader, EmptyState, PageLoader, Tabs } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { timeAgo } from "../../lib/constants";

const KIND = {
  success: { icon: CheckCircle2, cls: "bg-brand-50 text-brand-600" },
  danger: { icon: XCircle, cls: "bg-red-50 text-red-600" },
  warning: { icon: AlertTriangle, cls: "bg-amber-50 text-amber-600" },
  info: { icon: Info, cls: "bg-sky-50 text-sky-600" },
};
const ping = () => window.dispatchEvent(new Event("notificationsChange"));

export default function Notifications() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  const load = () => api.get("Notifications").then(({ data }) => setItems(data.items)).catch((err) => toast.error(errorMessage(err)));
  useEffect(() => { load(); }, []);

  const open = async (n) => {
    if (!n.read) {
      setItems((xs) => xs.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      await api.put(`Notifications/${n._id}/read`).catch(() => {});
      ping();
    }
    if (n.link) navigate(n.link);
  };
  const markAll = async () => {
    await api.put("Notifications/readAll");
    setItems((xs) => xs.map((x) => ({ ...x, read: true })));
    ping();
  };
  const remove = async (e, n) => {
    e.stopPropagation();
    setItems((xs) => xs.filter((x) => x._id !== n._id));
    await api.delete(`Notifications/${n._id}`).catch(() => {});
    ping();
  };

  if (!items) return <AppPage><PageLoader /></AppPage>;
  const unread = items.filter((n) => !n.read).length;
  const shown = filter === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <AppPage className="max-w-3xl">
      <PageHeader eyebrow="Inbox" title="Notifications" description="Approvals, rejections and clearance updates. Click a notification to open the related page."
        actions={<Button variant="secondary" icon={CheckCheck} disabled={!unread} onClick={markAll}>Mark all as read</Button>} />
      <div className="mt-6"><Tabs value={filter} onChange={setFilter} tabs={[{ value: "all", label: "All", count: items.length }, { value: "unread", label: "Unread", count: unread }]} /></div>
      <div className="card mt-4 overflow-hidden">
        {shown.length ? (
          <ul className="divide-y divide-ink-100">
            {shown.map((n) => {
              const k = KIND[n.kind] || KIND.info;
              return (
                <li key={n._id} onClick={() => open(n)} className={`group flex cursor-pointer gap-4 px-5 py-4 transition hover:bg-ink-50/70 ${n.read ? "" : "bg-ink-50/40"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${k.cls}`}><k.icon size={17} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm ${n.read ? "text-ink-700" : "font-semibold text-ink-900"}`}>{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                    </div>
                    <p className="mt-0.5 text-sm text-ink-500">{n.message}</p>
                    <p className="mt-1.5 text-xs text-ink-400">{timeAgo(n.createdAt)}</p>
                  </div>
                  {n.link && <ChevronRight size={16} className="self-center text-ink-300 transition group-hover:text-ink-600" />}
                  <button onClick={(e) => remove(e, n)} className="self-start rounded-lg p-1.5 text-ink-300 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100" aria-label="Delete notification">
                    <Trash2 size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={filter === "unread" ? MailOpen : BellOff} title={filter === "unread" ? "You're all caught up" : "No notifications yet"}
            description={filter === "unread" ? "Everything has been read." : "You'll be notified here when a submission is reviewed or a clearance request changes."} />
        )}
      </div>
    </AppPage>
  );
}
