export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-900/10 mt-16">
      <div className="container-max py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl border border-slate-900/10 bg-[color:var(--brand-navy)] flex items-center justify-center">
            <img
              src="/images/logo.png"
              alt="logo"
              className="h-7 w-7 object-contain"
            />
          </div>
          <div className="font-extrabold tracking-tight text-slate-900">
            PA’L CALL CENTER
          </div>
        </div>

        <div className="flex gap-6 text-sm text-slate-500">
          <a href="#oportunidades" className="hover:text-[color:var(--brand-navy)]">Oportunidades</a>
          <a href="#referrers" className="hover:text-[color:var(--brand-navy)]">Referidores</a>
          <a href="/no-experience" className="hover:text-[color:var(--brand-navy)]">Bootcamp</a>
        </div>

        <div className="text-sm text-slate-400">
          © {new Date().getFullYear()} Hecho en RD 🇩🇴 • DOP
        </div>
      </div>
    </footer>
  );
}
