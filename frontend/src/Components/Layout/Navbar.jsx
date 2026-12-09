import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LayoutDashboard, LogOut, Menu, Settings, User, X } from "lucide-react";
import { Logo, Avatar, Button } from "../ui";
import { useSession, clearSession, displayName, ROLE_LABEL, DASHBOARD_PATH } from "../../lib/session";
import api from "../../lib/api";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/services", label: "How it works" },
  { to: "/about", label: "About" },
];

function useUnread(session) {
  const [unread, setUnread] = useState(0);
  const { pathname } = useLocation();
  useEffect(() => {
    if (!session) { setUnread(0); return undefined; }
    let alive = true;
    const load = () => api.get("Notifications/unread").then((r) => alive && setUnread(r.data.unread)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    window.addEventListener("notificationsChange", load);
    return () => { alive = false; clearInterval(t); window.removeEventListener("notificationsChange", load); };
  }, [session?.token, pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return unread;
}

export default function Navbar() {
  const session = useSession();
  const unread = useUnread(session);
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setMobile(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = () => { clearSession(); navigate("/"); };
  const name = displayName(session);
  const photo = session?.user?.photo;

  const linkCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm transition ${isActive ? "text-brand-600 font-semibold bg-brand-50" : "text-ink-600 hover:text-brand-600"}`;

  const accountLinks = session ? [
    { to: DASHBOARD_PATH[session.role], label: "Dashboard", icon: LayoutDashboard },
    { to: "/profile", label: "My profile", icon: User },
    { to: "/notifications", label: "Notifications", icon: Bell, badge: unread },
    { to: "/settings", label: "Settings", icon: Settings },
  ] : [];

  return (
    <header className={`no-print fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${scrolled || mobile ? "border-ink-200/70 bg-white/85 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
      <div className="container-page flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center md:flex">
            {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>)}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {session ? (
            <>
              <Button to={DASHBOARD_PATH[session.role]} variant="ghost" size="sm" icon={LayoutDashboard}>Dashboard</Button>
              <Link to="/notifications" className="relative rounded-lg p-2 text-ink-500 transition hover:bg-ink-100 hover:text-brand-600" aria-label="Notifications">
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-ink-100">
                  <Avatar name={name} src={photo} size={30} />
                  <ChevronDown size={14} className={`text-ink-400 transition ${menu ? "rotate-180" : ""}`} />
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-ink-200 bg-white shadow-lift animate-fade-in">
                    <div className="border-b border-ink-100 px-4 py-3">
                      <p className="truncate text-sm font-medium text-ink-900">{name}</p>
                      <p className="truncate text-xs text-ink-500">{ROLE_LABEL[session.role]} · {session.user.email}</p>
                    </div>
                    <div className="p-1.5">
                      {accountLinks.map(({ to, label, icon: Icon, badge }) => (
                        <Link key={to} to={to} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-700 hover:bg-ink-50 hover:text-brand-600">
                          <Icon size={16} className="text-ink-400" />{label}
                          {badge > 0 && <span className="ml-auto rounded-full bg-brand-500 px-1.5 text-[11px] font-medium text-white">{badge}</span>}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-ink-100 p-1.5">
                      <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut size={16} />Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">Sign in</Button>
              <Button to="/register" size="sm">Get started</Button>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 text-ink-700 hover:bg-ink-100 md:hidden" onClick={() => setMobile((m) => !m)} aria-label="Menu">
          {mobile ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobile && (
        <div className="border-t border-ink-100 bg-white md:hidden animate-fade-in">
          <div className="container-page space-y-1 py-4">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-[15px] ${isActive ? "bg-brand-50 font-medium text-brand-700" : "text-ink-600"}`}>{l.label}</NavLink>
            ))}
            <div className="my-3 h-px bg-ink-100" />
            {session ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2">
                  <Avatar name={name} src={photo} size={36} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{name}</p>
                    <p className="truncate text-xs text-ink-500">{ROLE_LABEL[session.role]}</p>
                  </div>
                </div>
                {accountLinks.map(({ to, label, icon: Icon, badge }) => (
                  <Link key={to} to={to} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-ink-700">
                    <Icon size={18} className="text-ink-400" />{label}
                    {badge > 0 && <span className="ml-auto rounded-full bg-brand-500 px-1.5 text-[11px] text-white">{badge}</span>}
                  </Link>
                ))}
                <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-red-600">
                  <LogOut size={18} />Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button to="/login" variant="secondary">Sign in</Button>
                <Button to="/register">Get started</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
