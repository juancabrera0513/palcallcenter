import { NavLink } from "react-router-dom";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);

  const linkBase =
    "block px-4 py-3 rounded-lg font-semibold transition";

  const link = (isActive) =>
    `${linkBase} ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-slate-700 hover:bg-slate-100"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-900/10">
      <div className="container-max h-16 flex items-center justify-between">
        {/* LOGO */}
        <NavLink to="/" className="flex items-center gap-3">
          <img
            src="/images/logo.png"
            alt="PA’L CALL CENTER"
            className="h-9 w-9 rounded-lg"
          />
          <div className="leading-tight">
            <div className="font-extrabold tracking-tight text-slate-900">
              PA’L CALL CENTER
            </div>
            <div className="text-xs text-slate-500">
              Call center jobs + referrals
            </div>
          </div>
        </NavLink>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-3">
          <NavLink to="/jobs" className={({ isActive }) =>
            `px-4 py-2 rounded-full font-semibold transition ${
              isActive
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`
          }>
            Oportunidades
          </NavLink>

          <NavLink to="/post" className={({ isActive }) =>
            `px-4 py-2 rounded-full font-semibold transition ${
              isActive
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`
          }>
            Para referidores
          </NavLink>

          <NavLink to="/no-experience" className={({ isActive }) =>
            `px-4 py-2 rounded-full font-semibold transition ${
              isActive
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`
          }>
            No Experience?
          </NavLink>

          <NavLink to="/post" className="btn btn-dark ml-2">
            Publicar
          </NavLink>
        </nav>

        {/* MOBILE BUTTON */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition"
        >
          <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h18M4 13h18M4 19h18" />
          </svg>
        </button>
      </div>

      {/* MOBILE MENU */}
      {open && (
        <div className="md:hidden bg-white border-t border-slate-900/10">
          <div className="container-max py-4 space-y-2">
            <NavLink to="/jobs" className={({ isActive }) => link(isActive)} onClick={() => setOpen(false)}>
              Oportunidades
            </NavLink>

            <NavLink to="/no-experience" className={({ isActive }) => link(isActive)} onClick={() => setOpen(false)}>
              No Experience?
            </NavLink>

            <NavLink to="/post" className="btn btn-dark w-full mt-3" onClick={() => setOpen(false)}>
              Publicar oportunidad
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
