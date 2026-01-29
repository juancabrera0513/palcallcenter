// src/pages/Home.jsx
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { BRAND, FILTERS } from "../lib/constants";
import { buildWhatsAppLink } from "../lib/whatsapp";
import PostJob from "./PostJob";

const ADMIN_EMAIL = "entrenamiento@palcallcenter.com";
const PER_PAGE = 10;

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
  { value: "Remote", label: "Remote" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Onsite", label: "Onsite" },
];

function SectionHeader({ title, subtitle, accent = "green" }) {
  const accentMap = {
    green: {
      pill: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      divider: "bg-emerald-300/60",
    },
    blue: {
      pill: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
      divider: "bg-sky-300/60",
    },
  };

  const styles = accentMap[accent] || accentMap.green;

  return (
    <div className="flex flex-col">
      <div className="inline-flex items-center">
        <span
          className={`inline-flex items-center px-5 py-2 rounded-full font-extrabold text-2xl md:text-3xl tracking-tight ${styles.pill}`}
        >
          {title}
        </span>
      </div>

      <div className="mt-3 min-h-[3.5rem]">
        {subtitle ? <p className="text-base md:text-lg text-slate-600">{subtitle}</p> : null}
      </div>

      <div className={`mt-3 h-[2px] w-full rounded-full ${styles.divider}`} />
    </div>
  );
}

function Pill({ children }) {
  return <span className="pill">{children}</span>;
}

function Chip({ children }) {
  return <span className="chip">{children}</span>;
}

/* ------------------ Report Modal ------------------ */

function normalizeWhatsApp(raw = "") {
  const s = String(raw || "").trim();
  if (!s) return "";
  let out = s.replace(/[^\d+]/g, "");
  if (out.includes("+")) out = "+" + out.replace(/\+/g, "");
  return out;
}

function ReportModal({ open, onClose, job }) {
  const [saving, setSaving] = useState(false);
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    if (!open) return;
    setSaving(false);
    setReason("spam");
    setDetails("");
    setPhone("");
    setErr("");
    setOk("");
  }, [open]);

  if (!open || !job) return null;

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    setSaving(true);
    try {
      const payload = {
        posting_id: job.id,
        reason,
        details: details.trim() || null,
        reporter_phone: normalizeWhatsApp(phone) || null,
      };

      const { error } = await supabase.from("reports").insert(payload);
      if (error) throw error;

      setOk("✅ Reporte enviado. Gracias.");
      setTimeout(() => onClose(), 700);
    } catch (e2) {
      setErr(e2?.message || "No se pudo enviar el reporte.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Reportar anuncio"
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xl font-extrabold text-slate-900">Reportar anuncio</div>
            <div className="mt-1 text-sm text-slate-600">
              {job.title}
              {job.company ? ` • ${job.company}` : ""}
            </div>
          </div>

          <button
            className="h-10 w-10 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
            onClick={onClose}
            type="button"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Motivo</div>
            <select
              className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option value="spam">Spam / publicidad</option>
              <option value="fake">Puesto falso</option>
              <option value="scam">Estafa / pide dinero</option>
              <option value="duplicate">Duplicado</option>
              <option value="other">Otro</option>
            </select>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Detalles (opcional)</div>
            <textarea
              className="w-full min-h-[110px] p-3 rounded-xl bg-white border border-slate-300 outline-none focus:ring-2 focus:ring-sky-200 text-slate-900"
              placeholder="Describe el problema (si aplica)."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Tu WhatsApp (opcional)</div>
            <input
              className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
              placeholder="+18095551234"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="mt-1 text-xs text-slate-500">
              Solo si quieres que el admin pueda contactarte.
            </div>
          </div>

          {err ? (
            <div className="text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {err}
            </div>
          ) : null}

          {ok ? (
            <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              {ok}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Enviando..." : "Enviar reporte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------ Job Card ------------------ */

function JobCard({ job, isAdmin, onDelete, onReport }) {
  const wa = buildWhatsAppLink(job.referrer_whatsapp || "", BRAND.whatsappPrefill);

  const position =
    FILTERS.position.find((p) => p.value === job.position_type)?.label || job.position_type;

  const english = LABEL.english[job.english_level] || job.english_level;
  const location = LABEL.location[job.location] || job.location;

  const titleLine = `${job.title}${job.company ? ` — ${job.company}` : ""}`;

  return (
    <div className="card p-6 md:p-8 hover:shadow-md transition h-full flex flex-col">
      <div className="flex items-center justify-between gap-3 text-slate-500">
        <div className="flex items-center gap-2">
          <Pill>{position}</Pill>
          {job.is_featured ? (
            <span
              className="pill"
              style={{ background: "#fff7ed", color: "#9a3412" }}
              title="Destacado (top 3 del admin)"
            >
              ⭐ Destacado
            </span>
          ) : null}
        </div>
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
        <Chip>🗣️ {english}</Chip>
        <Chip>
          💰 {job.salary_hourly != null ? `RD$ ${job.salary_hourly}/hr` : "Salario: N/D"}
        </Chip>
        {job.modality ? <Chip>🧭 {job.modality}</Chip> : null}
      </div>

      <div className="mt-4 text-slate-700 whitespace-pre-line">{job.description}</div>

      <div className="mt-auto pt-6 flex items-center justify-between gap-3">
        <a
          className="btn"
          style={{ background: "#25D366", color: "white" }}
          href={wa}
          target="_blank"
          rel="noreferrer"
          aria-label={`Aplicar por WhatsApp: ${titleLine}`}
        >
          Aplicar por WhatsApp
        </a>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onReport(job)}
            aria-label={`Reportar: ${titleLine}`}
          >
            Reportar
          </button>

          {isAdmin ? (
            <button className="btn btn-dark" onClick={() => onDelete(job.id)}>
              Borrar
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------ Pagination ------------------ */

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
    "btn h-11 px-4 text-white shadow-sm bg-[color:var(--brand-navy)] border border-transparent";

  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
      <button className={btnBase} onClick={() => onPage(clamp(page - 1))} disabled={page === 1}>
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

/* ------------------ Home ------------------ */

export default function Home() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [page, setPage] = useState(1);
  const [isAdmin, setIsAdmin] = useState(false);

  const initialFilters = useMemo(
    () => ({
      position_type: "",
      english_level: "",
      location: "",
      modality: "", // ✅ nuevo filtro
      salary_min: "",
      q: "",
    }),
    []
  );

  const [filters, setFilters] = useState(initialFilters);
  const set = (k, v) => setFilters((p) => ({ ...p, [k]: v }));

  const postJobPanel = useMemo(() => <PostJob embedded />, []);

  // report UI
  const [reportOpen, setReportOpen] = useState(false);
  const [reportJob, setReportJob] = useState(null);

  const openReport = (job) => {
    setReportJob(job);
    setReportOpen(true);
  };

  const closeReport = () => {
    setReportOpen(false);
    setReportJob(null);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsAdmin((data?.user?.email || "") === ADMIN_EMAIL);
    });
  }, []);

  const totalPages = useMemo(() => Math.max(1, Math.ceil((count || 0) / PER_PAGE)), [count]);

  const fetchPage = async (p, opts = filters) => {
    setErr("");
    setLoading(true);

    try {
      let query = supabase
        .from("public_postings_v2")
        .select("*", { count: "exact" })
        .eq("is_active", true);

      if (opts.position_type) query = query.eq("position_type", opts.position_type);
      if (opts.english_level) query = query.eq("english_level", opts.english_level);
      if (opts.location) query = query.eq("location", opts.location);

      // ✅ modalidad (ilike para tolerar texto, o cámbialo a eq si tu DB guarda exact)
      if (opts.modality) query = query.ilike("modality", `%${opts.modality}%`);

      if (opts.salary_min !== "" && !Number.isNaN(Number(opts.salary_min))) {
        query = query.gte("salary_hourly", Number(opts.salary_min));
      }

      const term = (opts.q || "").trim();
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,description.ilike.%${term}%,company.ilike.%${term}%`
        );
      }

      query = query
        .order("featured_sort", { ascending: true })
        .order("featured_rank", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

      const from = (p - 1) * PER_PAGE;
      const to = from + PER_PAGE - 1;

      const { data, error, count: c } = await query.range(from, to);
      if (error) throw error;

      setItems(data || []);
      setCount(typeof c === "number" ? c : 0);
    } catch (e) {
      setErr(e?.message || "Error cargando datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPage(1, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchPage(1, filters);
    }, 350);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.position_type,
    filters.english_level,
    filters.location,
    filters.modality, // ✅
    filters.salary_min,
    filters.q,
  ]);

  const onPage = (p) => {
    const next = Math.max(1, Math.min(totalPages, p));
    setPage(next);
    fetchPage(next, filters);
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    setPage(1);
    fetchPage(1, initialFilters);
  };

  const del = async (id) => {
    if (!confirm("¿Borrar este post?")) return;

    const { error } = await supabase.from("postings").delete().eq("id", id);
    if (error) {
      alert(error.message);
      return;
    }

    fetchPage(page, filters);
  };

  return (
    <div className="container-max py-10 md:py-12">
      <ReportModal open={reportOpen} onClose={closeReport} job={reportJob} />

      <div className="grid gap-10 lg:grid-cols-2 items-start">
        {/* LEFT */}
        <section aria-labelledby="home-job-search">
          <SectionHeader
            title="Busca de Empleo"
            subtitle="Filtra y contacta directo por WhatsApp."
            accent="blue"
          />

          {/* FILTERS */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="text-lg font-extrabold text-slate-900">Filtros</h3>

              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-500">
                  {loading ? "Buscando..." : `${count} resultado(s)`}
                </div>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-semibold underline underline-offset-4 text-slate-600 hover:text-slate-900"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">Buscar</div>
                <input
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
                  placeholder="Ej: training, sales, night shift..."
                  value={filters.q}
                  onChange={(e) => set("q", e.target.value)}
                  autoComplete="off"
                  inputMode="search"
                />
              </div>

              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">
                  Salario mínimo (RD$/hr)
                </div>
                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
                  placeholder="Ej: 220"
                  value={filters.salary_min}
                  onChange={(e) => set("salary_min", e.target.value.replace(/[^\d]/g, ""))}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              </div>

              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">Posición</div>
                <select
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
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
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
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

              {/* ✅ Modalidad filtro */}
              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">Modalidad</div>
                <select
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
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

              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">Ubicación</div>
                <select
                  className="w-full h-11 rounded-xl border border-slate-300 px-3 outline-none focus:ring-2 focus:ring-sky-200"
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
            </div>
          </div>

          {err && (
            <div className="mt-6 card p-4 border-red-200 bg-red-50 text-red-700">{err}</div>
          )}

          {/* RESULTS */}
          <div className="mt-8 grid gap-6 grid-cols-1">
            {loading ? (
              <div className="card p-6 text-slate-600">Cargando…</div>
            ) : items.length === 0 ? (
              <div className="card p-6 text-slate-600">No hay resultados con esos filtros.</div>
            ) : (
              items.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isAdmin={isAdmin}
                  onDelete={del}
                  onReport={openReport}
                />
              ))
            )}
          </div>

          {!loading && count > 0 ? (
            <Pagination page={page} totalPages={totalPages} onPage={onPage} />
          ) : null}
        </section>

        {/* RIGHT */}
        <aside className="lg:sticky lg:top-24">
          <SectionHeader
            title="Referir / Publicar trabajo"
            subtitle="Publica una oportunidad y gana si alguien entra por tu referimiento."
            accent="green"
          />

          <div className="mt-6 card p-6 md:p-8 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            {postJobPanel}
          </div>
        </aside>
      </div>
    </div>
  );
}
