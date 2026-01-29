import { useState } from "react";
import { FILTERS } from "../lib/constants";
import { supabase } from "../lib/supabaseClient";

export default function PostJob({ embedded = false }) {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [f, setF] = useState({
    referrer_name: "",
    referrer_whatsapp: "",
    title: "",
    company: "",
    position_type: "customer_service",
    english_level: "intermediate_b1_b2",
    location: "santo_domingo",
    salary_hourly: "",
    modality: "Hybrid",
    details: "",
    description: "",
    is_active: true,
  });

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    if (!f.referrer_name.trim()) return setErr("Nombre requerido.");
    if (!f.referrer_whatsapp.trim()) return setErr("WhatsApp requerido.");
    if (!f.title.trim()) return setErr("Título requerido.");
    if (!f.description.trim()) return setErr("Descripción requerida.");

    setSaving(true);
    try {
      const payload = {
        ...f,
        referrer_name: f.referrer_name.trim(),
        referrer_whatsapp: f.referrer_whatsapp.trim(),
        title: f.title.trim(),
        company: f.company.trim() || null,
        modality: f.modality.trim() || null,
        details: f.details.trim() || null,
        description: f.description.trim(),
        salary_hourly: f.salary_hourly === "" ? null : Number(f.salary_hourly),
      };

      const { error } = await supabase.from("postings").insert(payload);
      if (error) throw error;

      setOk("✅ Publicado. Ya aparece en la lista (puede tardar un momento).");
      setF((p) => ({
        ...p,
        title: "",
        company: "",
        salary_hourly: "",
        details: "",
        description: "",
      }));
    } catch (e2) {
      setErr(e2?.message || "No se pudo publicar.");
    } finally {
      setSaving(false);
    }
  };

  const Wrapper = ({ children }) => {
    if (embedded) return <>{children}</>;
    return (
      <div className="container-max py-12">
        <div className="max-w-3xl mx-auto">{children}</div>
      </div>
    );
  };

  return (
    <Wrapper>
      {!embedded ? (
        <>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Publicar una oportunidad
          </h1>
          <p className="mt-2 text-slate-600 text-lg">
            Llena lo esencial. El “Details” es un mini cuadro para info extra rápida.
          </p>
        </>
      ) : null}

      <form
        onSubmit={submit}
        className={embedded ? "space-y-5" : "mt-8 card p-6 md:p-8 space-y-5"}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Tu nombre
            </div>
            <input
              className="input"
              value={f.referrer_name}
              onChange={(e) => set("referrer_name", e.target.value)}
            />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              WhatsApp (con código país)
            </div>
            <input
              className="input"
              value={f.referrer_whatsapp}
              onChange={(e) => set("referrer_whatsapp", e.target.value)}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Título
            </div>
            <input
              className="input"
              placeholder="Customer Service Representative"
              value={f.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Empresa (opcional)
            </div>
            <input
              className="input"
              placeholder="Global Tech Solutions"
              value={f.company}
              onChange={(e) => set("company", e.target.value)}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Posición
            </div>
            <select
              className="input"
              value={f.position_type}
              onChange={(e) => set("position_type", e.target.value)}
            >
              {FILTERS.position.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Inglés
            </div>
            <select
              className="input"
              value={f.english_level}
              onChange={(e) => set("english_level", e.target.value)}
            >
              {FILTERS.english.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Ubicación
            </div>
            <select
              className="input"
              value={f.location}
              onChange={(e) => set("location", e.target.value)}
            >
              {FILTERS.location.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              RD$/hr
            </div>
            <input
              className="input"
              type="number"
              value={f.salary_hourly}
              onChange={(e) => set("salary_hourly", e.target.value)}
            />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Modalidad
            </div>
            <input
              className="input"
              placeholder="Hybrid / Onsite / Remote"
              value={f.modality}
              onChange={(e) => set("modality", e.target.value)}
            />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              Details (mini)
            </div>
            <input
              className="input"
              placeholder="Ej: Night shift • Training paid • Start date..."
              value={f.details}
              onChange={(e) => set("details", e.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-700 mb-1">
            Descripción
          </div>
          <textarea
            className="w-full min-h-[140px] p-3 rounded-xl bg-white border border-slate-900/10 text-slate-900"
            placeholder="Requisitos, horarios, proceso, beneficios…"
            value={f.description}
            onChange={(e) => set("description", e.target.value)}
          />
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

        <div className="flex justify-end">
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </form>
    </Wrapper>
  );
}
