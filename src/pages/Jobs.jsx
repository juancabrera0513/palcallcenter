// src/pages/Jobs.jsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { buildWhatsAppLink } from "../lib/whatsapp";
import { BRAND, FILTERS } from "../lib/constants";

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
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Chip>📍 {location}</Chip>
        <Chip>
          💰{" "}
          {job.salary_hourly != null ? `RD$ ${job.salary_hourly}/hr` : "Salario: N/D"}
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

export default function Jobs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // ✅ filter state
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
      let query = supabase
        .from("postings")
        .select("*")
        .eq("is_active", true);

      // exact match filters
      if (opts.position_type) query = query.eq("position_type", opts.position_type);
      if (opts.english_level) query = query.eq("english_level", opts.english_level);
      if (opts.location) query = query.eq("location", opts.location);

      // modality is free text in DB, so match loosely
      if (opts.modality) query = query.ilike("modality", `%${opts.modality}%`);

      // salary min
      if (opts.salary_min !== "" && !Number.isNaN(Number(opts.salary_min))) {
        query = query.gte("salary_hourly", Number(opts.salary_min));
      }

      // simple search in title/details/description
      const term = (opts.q || "").trim();
      if (term) {
        // OR across columns
        query = query.or(
          `title.ilike.%${term}%,details.ilike.%${term}%,description.ilike.%${term}%`
        );
      }

      // order
      query = query
        .order("featured_until", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      const { data, error } = await query;
      if (error) throw error;

      setItems(data || []);
    } catch (e) {
      setErr(e?.message || "Error cargando postings.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // auto-reload when filters change (debounce light)
  useEffect(() => {
    const t = setTimeout(() => load(filters), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.position_type, filters.english_level, filters.location, filters.modality, filters.salary_min, filters.q]);

  const cards = useMemo(() => items, [items]);

  const clearFilters = () => {
    const cleared = {
      position_type: "",
      english_level: "",
      location: "",
      modality: "",
      salary_min: "",
      q: "",
    };
    setFilters(cleared);
    load(cleared);
  };

  return (
    <div className="container-max py-14">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Todas las oportunidades
          </h1>
          <p className="mt-3 text-lg text-slate-600">
            Filtra y contacta directo por WhatsApp.
          </p>
        </div>

        <div className="flex gap-3">
          <button className="btn btn-outline" onClick={() => load(filters)}>
            Actualizar
          </button>
          <button className="btn btn-dark" onClick={clearFilters}>
            Limpiar
          </button>
        </div>
      </div>

      {/* ✅ FILTER BAR */}
      <div className="card p-5 md:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="text-sm font-semibold text-slate-700 mb-1">Buscar</div>
            <input
              className="input"
              placeholder="Ej: night shift, training, sales..."
              value={filters.q}
              onChange={(e) => set("q", e.target.value)}
            />
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Posición</div>
            <select
              className="input"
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

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Inglés</div>
            <select
              className="input"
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

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Ubicación</div>
            <select
              className="input"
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

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Modalidad</div>
            <select
              className="input"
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
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Salario mínimo (RD$/hr)
            </div>
            <input
              type="number"
              className="input"
              placeholder="Ej: 220"
              value={filters.salary_min}
              onChange={(e) => set("salary_min", e.target.value)}
            />
          </div>

          <div className="lg:col-span-4 flex items-end justify-between">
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

      {/* ✅ RESULTS */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {loading ? (
          <div className="card p-6 text-slate-600 md:col-span-2">Cargando…</div>
        ) : cards.length === 0 ? (
          <div className="card p-6 text-slate-600 md:col-span-2">
            No hay resultados con esos filtros.
          </div>
        ) : (
          cards.map((job) => <JobCard key={job.id} job={job} />)
        )}
      </div>
    </div>
  );
}
