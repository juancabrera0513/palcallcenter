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
      <div className="flex items-center justify-between text-slate-500">
        <Pill>{position}</Pill>
        <span className="text-sm">{timeAgo(job.created_at)}</span>
      </div>

      <h3 className="mt-4 text-2xl font-extrabold text-slate-900 leading-tight">
        {job.title}
      </h3>

      <div className="mt-4 flex flex-wrap gap-3">
        <Chip>📍 {location}</Chip>
        <Chip>
          💰 {job.salary_hourly != null ? `RD$ ${job.salary_hourly}/hr` : "N/D"}
        </Chip>
        <Chip>🗣 {english}</Chip>
        {job.modality && <Chip>🕒 {job.modality}</Chip>}
      </div>

      {job.details && (
        <div className="mt-4 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
          <b>Details:</b> {job.details}
        </div>
      )}

      <div className="mt-auto pt-6 flex justify-end">
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="btn"
          style={{ background: "#25D366", color: "white" }}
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
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("postings")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      setItems(data || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  const preview = useMemo(() => items.slice(0, 4), [items]);

  return (
    <section id="oportunidades" className="py-16 bg-white">
      <div className="container-max">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center mb-10">
          Oportunidades recientes
        </h2>

        {err && <div className="card p-4 mb-6 text-red-600">{err}</div>}

        <div className="grid gap-6 md:grid-cols-2">
          {loading ? (
            <div className="card p-6 md:col-span-2">Cargando...</div>
          ) : preview.length === 0 ? (
            <div className="card p-6 md:col-span-2">No hay puestos todavía.</div>
          ) : (
            preview.map((job) => <JobCard key={job.id} job={job} />)
          )}
        </div>

        <div className="mt-12 flex justify-center">
          <a href="/jobs" className="btn btn-dark">
            Mostrar más
          </a>
        </div>
      </div>
    </section>
  );
}
