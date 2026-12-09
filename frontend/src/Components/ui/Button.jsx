import { Link } from "react-router-dom";
import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20",
  secondary: "bg-white text-brand-700 border border-brand-200 hover:bg-brand-50 hover:border-brand-300 shadow-sm",
  ghost: "text-ink-600 hover:text-brand-700 hover:bg-brand-50",
  success: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
  danger: "bg-white text-red-600 border border-red-200 hover:bg-red-50",
  "danger-solid": "bg-red-600 text-white hover:bg-red-700 shadow-sm",
};
const SIZES = {
  xs: "h-7 px-2.5 text-xs gap-1 rounded-md",
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-6 text-[15px] gap-2 rounded-xl",
};

export default function Button({ variant = "primary", size = "md", loading, icon: Icon, iconRight: IconRight, to, href, className = "", children, disabled, ...props }) {
  const cls = `inline-flex select-none items-center justify-center whitespace-nowrap font-medium transition-all duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const iconSize = size === "lg" ? 18 : size === "xs" ? 13 : 16;
  const content = (
    <>
      {loading ? <Spinner size={iconSize} /> : Icon && <Icon size={iconSize} strokeWidth={2} />}
      {children}
      {IconRight && !loading && <IconRight size={iconSize} strokeWidth={2} />}
    </>
  );
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{content}</a>;
  return <button className={cls} disabled={disabled || loading} {...props}>{content}</button>;
}
