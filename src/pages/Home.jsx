// src/pages/Home.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { BRAND } from "../lib/constants";


const LABEL = {
  position: {
    customer_service: "Customer Service",
    tech_support: "Tech Support",
    sales: "Sales",
    appointment_setter: "Appointment Setter",
    other: "Other",
  },
  english: {
    basic: "Básico",
    intermediate_b1_b2: "B1/B2 - Intermedio",
    advanced_c1: "C1 - Avanzado",
    native: "Nativo",
  },
  location: {
    santo_domingo: "Santo Domingo",
    santiago: "Santiago",
    zona_oriental: "Zona Oriental",
    remote_wfh: "Remoto (WFH)",
  },
};

function timeAgo(dateStr) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Hace ${hrs} horas`;
  const days = Math.floor(hrs / 24);
  return `Hace ${days} días`;
}

function Pill({ children }) {
  return <span className="pill">{children}</span>;
}

function Chip({ children }) {
  return <span className="chip">{children}</span>;
}

function JobCard({ job }) {
  const wa = buildWhatsAppLink(job.referrer_whatsapp || "", BRAND.whatsappPrefill);

  const position = LABEL.position[job.position_type] || job.position_type;
  const english = LABEL.english[job.english_level] || job.english_level;
  const location = LABEL.location[job.location] || job.location;

  return (
    <div className="card p-6 md:p-8 hover:shadow-md transition h-full flex flex-col">
      <div className="flex items-center justify-between gap-3 text-slate-500">
        <Pill>{position}</Pill>
        <span className="text-sm">• {timeAgo(job.created_at)}</span>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
          {job.title}
        </h3>
        {/* ❌ company removed */}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Chip>📍 {location}</Chip>
        <Chip>
          💰 {job.salary_hourly != null ? `RD$ ${job.salary_hourly}/hr` : "Salario: N/D"}
        </Chip>
        <Chip>🗣️ {english}</Chip>
        {job.modality ? <Chip>🕒 {job.modality}</Chip> : null}
      </div>

      {job.details ? (
        <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Details
          </div>
          <div className="mt-1 text-slate-700 whitespace-pre-line">{job.details}</div>
        </div>
      ) : null}

      <div className="mt-auto pt-6 flex items-center justify-end">
        {/* ❌ referrer_name removed */}
        <a
          className="btn"
          style={{ background: "#25D366", color: "white" }}
          href={wa}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    setLoading(true);
    try {
      // ✅ fetch more than 4 but show only 4 on Home (in case we later add featured logic)
      const { data, error } = await supabase
        .from("postings")
        .select("*")
        .eq("is_active", true)
        .order("featured_until", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      setItems(data || []);
    } catch (e) {
      setErr(e?.message || "Error cargando postings.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cards = useMemo(() => items, [items]);

  // ✅ Home shows only 4
  const preview = useMemo(() => cards.slice(0, 4), [cards]);

  return (
    <div>
      {/* HERO */}
      <section className="pt-10 md:pt-16 pb-14">
        <div className="container-max">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase tracking-wider border border-emerald-100">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: "var(--brand-green)" }}
                />
                Disponible en RD
              </div>

              <h1 className="mt-6 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05] text-slate-900">
                Encuentra oportunidades{" "}
                <span style={{ color: "var(--brand-green)" }}>reales</span>
                <br /> en call centers
              </h1>

              <p className="mt-6 text-xl text-slate-600 leading-relaxed max-w-xl">
                Filtra por nivel de inglés, ciudad y tipo de posición. Habla
                directamente por WhatsApp con quien te orienta.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a href="#oportunidades" className="btn btn-primary">
                  Buscar oportunidades
                </a>
                <a href="/post" className="btn btn-outline">
                  Publicar una oportunidad
                </a>
              </div>
            </div>

            {/* HERO IMAGE + FLOAT CARD */}
            <div className="relative">
              <div className="rounded-3xl overflow-hidden border border-slate-900/10 shadow-xl bg-slate-100">
                <img
                  src="/images/hero.jpg"
                  alt="Call center team"
                  className="w-full h-[340px] md:h-[420px] object-cover"
                />
              </div>

              <div className="absolute left-6 right-6 -bottom-6 md:left-10 md:right-10 card p-5 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                    <span className="text-emerald-600 text-xl">💬</span>
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900">
                      Conexión Directa
                    </div>
                    <div className="text-sm text-slate-600">
                      Habla con referidores vía WhatsApp
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-8" />
            </div>
          </div>
        </div>
      </section>

      {/* JOBS PREVIEW (only 4) */}
      <section
        id="oportunidades"
        className="py-16 bg-white border-t border-slate-900/10"
      >
        <div className="container-max">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="text-center md:text-left">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
                Oportunidades recientes
              </h2>
              <p className="mt-4 text-xl text-slate-500">
                Publicadas por personas que trabajan allí hoy mismo.
              </p>
            </div>

            <div className="flex gap-3 justify-center md:justify-end">
              <button className="btn btn-outline" onClick={load}>
                Actualizar
              </button>
              <a className="btn btn-dark" href="/jobs">
                Mostrar más
              </a>
            </div>
          </div>

          {err ? (
            <div className="mt-6 card p-4 border-red-200 bg-red-50 text-red-700">
              {err}
            </div>
          ) : null}

          {/* ✅ 2 columns on md+, 1 on mobile */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {loading ? (
              <div className="card p-6 text-slate-600 md:col-span-2">
                Cargando…
              </div>
            ) : preview.length === 0 ? (
              <div className="card p-6 text-slate-600 md:col-span-2">
                No hay postings todavía.
              </div>
            ) : (
              preview.map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </div>
      </section>

      {/* REFERRERS CTA */}
      <section
        id="referrers"
        className="py-16 text-white relative overflow-hidden"
        style={{ background: "var(--brand-navy)" }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="container-max relative z-10 text-center max-w-3xl">
          <span className="text-emerald-300 font-extrabold tracking-wider uppercase text-sm block mb-3">
            Para empleados actuales
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-5">
            Gana refiriendo talento
          </h2>
          <p className="text-white/80 text-lg leading-relaxed mb-8">
            ¿Ya trabajas en un call center? Publica oportunidades aquí y ayuda a
            otros a encontrar opciones reales.
          </p>

          <a
            href="/post"
            className="btn"
            style={{ background: "var(--brand-green)", color: "white" }}
          >
            Publicar una oportunidad gratis
          </a>
        </div>
      </section>
    </div>
  );
}
