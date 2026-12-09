export default function AppPage({ children, className = "" }) {
  return (
    <div className="min-h-screen bg-ink-50 pb-20 pt-24">
      <div className={`container-page animate-fade-in ${className}`}>{children}</div>
    </div>
  );
}
