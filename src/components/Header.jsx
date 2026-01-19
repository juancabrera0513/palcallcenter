import { NavLink } from "react-router-dom";

export default function Header() {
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

        {/* NAV */}
        <nav className="hidden md:flex items-center gap-3">
          <NavLink
            to="/jobs"
            className={({ isActive }) =>
              `px-4 py-2 rounded-full font-semibold transition
               ${isActive 
                 ? "bg-slate-900 text-white" 
                 : "text-slate-600 hover:bg-slate-100"}`
            }
          >
            Oportunidades
          </NavLink>

          <NavLink
            to="/post"
            className={({ isActive }) =>
              `px-4 py-2 rounded-full font-semibold transition
               ${isActive 
                 ? "bg-slate-900 text-white" 
                 : "text-slate-600 hover:bg-slate-100"}`
            }
          >
            Para referidores
          </NavLink>

          <NavLink
            to="/no-experience"
            className={({ isActive }) =>
              `px-4 py-2 rounded-full font-semibold transition
               ${isActive 
                 ? "bg-slate-900 text-white" 
                 : "text-slate-600 hover:bg-slate-100"}`
            }
          >
            No Experience?
          </NavLink>

          <NavLink to="/post" className="btn btn-dark ml-2">
            Publicar
          </NavLink>
        </nav>

        {/* MOBILE */}
        <NavLink to="/post" className="md:hidden btn btn-dark">
          Publicar
        </NavLink>
      </div>
    </header>
  );
}
