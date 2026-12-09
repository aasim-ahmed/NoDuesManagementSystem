import { ArrowLeft, Compass, Home, Route, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../ui";

const LINKS = [
  [Home, "Home", "Back to the start", "/"],
  [Route, "How it works", "Guides for every role", "/services"],
  [LogIn, "Sign in", "Go to your dashboard", "/login"],
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 pb-16 pt-28 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-ink-200 bg-ink-50 text-ink-500 shadow-soft"><Compass size={24} /></span>
      <p className="mt-6 text-sm font-medium text-ink-400">Error 404</p>
      <h1 className="mt-2 text-3xl font-semibold">This page doesn't exist</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">The link may be broken or the page may have moved. Try one of these instead:</p>
      <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-3">
        {LINKS.map(([Icon, t, d, to]) => (
          <Link key={to} to={to} className="rounded-xl border border-ink-200 p-4 text-left transition hover:border-ink-300 hover:shadow-soft">
            <Icon size={18} className="text-ink-700" />
            <p className="mt-3 text-sm font-medium">{t}</p>
            <p className="text-xs text-ink-500">{d}</p>
          </Link>
        ))}
      </div>
      <Button variant="ghost" icon={ArrowLeft} className="mt-8" onClick={() => window.history.back()}>Go back</Button>
    </div>
  );
}
