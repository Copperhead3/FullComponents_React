const paths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  box: <><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="M3 7v10l9 5 9-5V7M12 12v10"/></>,
  orders: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9zM9 11h6M9 15h6"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 6a3 3 0 0 1 0 6M18 14c3 0 4 2 4 5v2"/></>,
  trend: <><path d="M3 17 9 11l4 4 8-9M15 6h6v6"/></>,
  warning: <><path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v4M12 17h.01"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  eyeOff: <><path d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M6.6 6.6C4.5 8 3 10 2 12c2 4 5.6 7 10 7 1.8 0 3.4-.5 4.8-1.4M9.6 5.2A11 11 0 0 1 12 5c4.4 0 8 3 10 7-.5 1.1-1.2 2.2-2 3"/></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
  edit: <><path d="m4 20 4-.8L20 7a2 2 0 0 0-3-3L5 16 4 20Z"/><path d="m15 6 3 3"/></>,
  filter: <><path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 3"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></>,
  logout: <><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"/><path d="M9 12h12m-5-5 5 5-5 5"/></>,
  bag: <><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>,
  refresh: <><path d="M3 12a9 9 0 0 1 15-6l2 2M20 3v5h-5M21 12a9 9 0 0 1-15 6l-2-2M4 21v-5h5"/></>,
};
export default function AdminIcon({ name, size = 20, className = "" }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name] ?? paths.dashboard}</svg>;
}
