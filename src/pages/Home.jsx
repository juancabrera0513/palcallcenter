// src/pages/Home.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { BRAND, FILTERS } from "../lib/constants";
import { buildWhatsAppLink } from "../lib/whatsapp";
import PostJob from "./PostJob";

const LABEL = {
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

const MODALITIES = [
  { value: "", label: "Modalidad (cualquiera)" },
  { value: "Onsite", label: "Onsite" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Remote", label: "Remote" },
];

const PER_PAGE = 10;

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

function SectionHeader({ title, subtitle }) {
  return (
    <div className="flex flex-col">
      {/* Título */}
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
        {title}
      </h1>

      {/* Subtítulo con altura fija */}
      <div className="mt-2 min-h-[3.5rem]">
        {subtitle ? (
          <p className="text-base md:text-lg text-slate-600">
            {subtitle}
          </p>
        ) : null}
      </div>

      {/* Divider perfectamente alineado */}
      <div className="mt-3 h-px w-full bg-slate-900/10" />
    </div>
  );
}


function Pill({ children }) {
  return <span className="pill">{children}</span>;
}

function Chip({ children }) {
  return <span className="chip">{children}</span>;
}

function JobCard({ job }) {
  const wa = buildWhatsAppLink(job.referrer_whatsapp || "", BRAND.whatsappPrefill);

  const position =
    FILTERS.position.find((p) => p.value === job.position_type)?.label ||
    job.position_type;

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
        {job.company ? (
          <div className="mt-1 text-sm font-semibold text-slate-600">{job.company}</div>
        ) : null}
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

      <div className="mt-4 text-slate-700 whitespace-pre-line">{job.description}</div>

      <div className="mt-auto pt-6 flex items-center justify-end">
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

function Pagination({ page, totalPages, onPage }) {
  if (totalPages <= 1) return null;

  const clamp = (n) => Math.max(1, Math.min(totalPages, n));

  const windowSize = 5;
  const half = Math.floor(windowSize / 2);
  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);

  const pages = [];
  for (let p = start; p <= end; p++) pages.push(p);

  const btnBase = "btn btn-outline h-11 px-4";
  const btnActive =
    "btn h-11 px-4 text-white shadow-sm " +
    "bg-[color:var(--brand-navy)] border border-transparent";

  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
      <button
        className={btnBase}
        onClick={() => onPage(clamp(page - 1))}
        disabled={page === 1}
      >
        ← Prev
      </button>

      {start > 1 ? (
        <>
          <button className={btnBase} onClick={() => onPage(1)}>
            1
          </button>
          {start > 2 ? <span className="text-slate-400">…</span> : null}
        </>
      ) : null}

      {pages.map((p) => (
        <button
          key={p}
          className={p === page ? btnActive : btnBase}
          onClick={() => onPage(p)}
        >
          {p}
        </button>
      ))}

      {end < totalPages ? (
        <>
          {end < totalPages - 1 ? <span className="text-slate-400">…</span> : null}
          <button className={btnBase} onClick={() => onPage(totalPages)}>
            {totalPages}
          </button>
        </>
      ) : null}

      <button
        className={btnBase}
        onClick={() => onPage(clamp(page + 1))}
        disabled={page === totalPages}
      >
        Next →
      </button>
    </div>
  );
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    position_type: "",
    english_level: "",
    location: "",
    modality: "",
    salary_min: "",
    q: "",
  });

  const set = (k, v) => setFilters((p) => ({ ...p, [k]: v }));

  const load = async (opts = filters) => {
    setErr("");
    setLoading(true);

    try {
      let query = supabase.from("postings").select("*").eq("is_active", true);

      if (opts.position_type) query = query.eq("position_type", opts.position_type);
      if (opts.english_level) query = query.eq("english_level", opts.english_level);
      if (opts.location) query = query.eq("location", opts.location);

      if (opts.modality) query = query.ilike("modality", `%${opts.modality}%`);

      if (opts.salary_min !== "" && !Number.isNaN(Number(opts.salary_min))) {
        query = query.gte("salary_hourly", Number(opts.salary_min));
      }

      const term = (opts.q || "").trim();
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,details.ilike.%${term}%,description.ilike.%${term}%,company.ilike.%${term}%`
        );
      }

      query = query
        .order("featured_until", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      setItems(data || []);
      setPage(1);
    } catch (e) {
      setErr(e?.message || "Error cargando datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(filters), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.position_type,
    filters.english_level,
    filters.location,
    filters.modality,
    filters.salary_min,
    filters.q,
  ]);

  const cards = useMemo(() => items, [items]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(cards.length / PER_PAGE)),
    [cards.length]
  );

  const pageItems = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return cards.slice(start, start + PER_PAGE);
  }, [cards, page]);

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  return (
    <div className="container-max py-10 md:py-12">
      <div className="grid gap-10 lg:grid-cols-2 items-start">
        {/* LEFT */}
        <section aria-labelledby="home-job-search">
          <SectionHeader
            title="Busca de Empleo"
            subtitle="Filtra y contacta directo por WhatsApp."
          />

          <div className="mt-6 card p-5 md:p-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[260px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">Buscar</div>
                <input
                  className="input w-full"
                  placeholder="Ej: night shift, training, sales..."
                  value={filters.q}
                  onChange={(e) => set("q", e.target.value)}
                />
              </div>

              <div className="flex-1 min-w-[180px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">Posición</div>
                <select
                  className="input w-full"
                  value={filters.position_type}
                  onChange={(e) => set("position_type", e.target.value)}
                >
                  <option value="">Posición (cualquiera)</option>
                  {FILTERS.position.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[180px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">Inglés</div>
                <select
                  className="input w-full"
                  value={filters.english_level}
                  onChange={(e) => set("english_level", e.target.value)}
                >
                  <option value="">Inglés (cualquiera)</option>
                  {FILTERS.english.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[190px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">Ubicación</div>
                <select
                  className="input w-full"
                  value={filters.location}
                  onChange={(e) => set("location", e.target.value)}
                >
                  <option value="">Ubicación (cualquiera)</option>
                  {FILTERS.location.map((x) => (
                    <option key={x.value} value={x.value}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[190px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">Modalidad</div>
                <select
                  className="input w-full"
                  value={filters.modality}
                  onChange={(e) => set("modality", e.target.value)}
                >
                  {MODALITIES.map((m) => (
                    <option key={m.value || "any"} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[240px]">
                <div className="text-sm font-semibold text-slate-700 mb-1">
                  Salario mínimo (RD$/hr)
                </div>
                <input
                  type="number"
                  className="input w-full"
                  placeholder="Ej: 220"
                  value={filters.salary_min}
                  onChange={(e) => set("salary_min", e.target.value)}
                />
              </div>

              <div className="flex-1 min-w-[180px] flex items-end justify-start">
                <div className="text-sm text-slate-500">
                  {loading ? "Buscando..." : `${cards.length} resultado(s)`}
                </div>
              </div>
            </div>
          </div>

          {err && (
            <div className="mt-6 card p-4 border-red-200 bg-red-50 text-red-700">
              {err}
            </div>
          )}

          <div className="mt-8 grid gap-6 grid-cols-1">
            {loading ? (
              <div className="card p-6 text-slate-600">Cargando…</div>
            ) : cards.length === 0 ? (
              <div className="card p-6 text-slate-600">
                No hay resultados con esos filtros.
              </div>
            ) : (
              pageItems.map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>

          {!loading && cards.length > 0 ? (
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          ) : null}
        </section>

        {/* RIGHT */}
        <aside className="lg:sticky lg:top-24">
          {/* ✅ Header “fuera” de la card para que se vea igual que el lado izquierdo */}
          <SectionHeader
            title="Referir / Publicar trabajo"
            subtitle="Publica una oportunidad y gana si alguien entra por tu referimiento."
            right
          />

          <div className="mt-6 card p-6 md:p-8 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <PostJob embedded />
          </div>
        </aside>
      </div>
    </div>
  );
}
