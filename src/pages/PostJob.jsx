// src/pages/PostJob.jsx
import React, { useCallback, useMemo, useState } from "react";
import { FILTERS } from "../lib/constants";
import { supabase } from "../lib/supabaseClient";

function normalizeWhatsApp(raw = "") {
  const s = String(raw || "").trim();
  if (!s) return "";
  let out = s.replace(/[^\d+]/g, "");
  if (out.includes("+")) out = "+" + out.replace(/\+/g, "");
  return out;
}

function isValidWhatsApp(v = "") {
  const n = v.replace(/[^\d]/g, "");
  return n.length >= 10 && n.length <= 15;
}

function Wrapper({ embedded, children }) {
  if (embedded) return <>{children}</>;
  return (
    <div className="container-max py-12">
      <div className="max-w-3xl mx-auto">{children}</div>
    </div>
  );
}

function PostJobInner({ embedded = false }) {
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
    // ✅ replaced "location" with "modality"
    modality: "Hybrid",
    salary_hourly: "",
    description: "",
    is_active: true,
  });

  const setField = useCallback((k, v) => setF((p) => ({ ...p, [k]: v })), []);

  const payload = useMemo(() => {
    const wa = normalizeWhatsApp(f.referrer_whatsapp);
    return {
      referrer_name: f.referrer_name.trim(),
      referrer_whatsapp: wa,
      title: f.title.trim(),
      company: f.company.trim() || null,
      position_type: f.position_type,
      english_level: f.english_level,
      modality: (f.modality || "").trim() || null,
      salary_hourly: f.salary_hourly === "" ? null : Number(f.salary_hourly),
      description: f.description.trim(),
      is_active: true,
    };
  }, [f]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    const wa = normalizeWhatsApp(f.referrer_whatsapp);

    if (!f.referrer_name.trim()) return setErr("Nombre requerido.");
    if (!wa) return setErr("WhatsApp requerido.");
    if (!isValidWhatsApp(wa))
      return setErr("WhatsApp inválido. Usa código país. Ej: +18095551234");
    if (!f.title.trim()) return setErr("Título requerido.");
    if (!f.description.trim()) return setErr("Descripción requerida.");

    setSaving(true);
    try {
      const { error } = await supabase.from("postings").insert(payload);
      if (error) throw error;

      setOk("✅ Publicado. Ya aparece en la lista (puede tardar un momento).");
      setF((p) => ({
        ...p,
        title: "",
        company: "",
        salary_hourly: "",
        description: "",
      }));

      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {}
    } catch (e2) {
      setErr(e2?.message || "No se pudo publicar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Wrapper embedded={embedded}>
      <style>{`
        .no-spinner::-webkit-outer-spin-button,
        .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        .no-spinner { -moz-appearance: textfield; appearance: textfield; }
      `}</style>

      {!embedded ? (
        <>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Publicar una oportunidad
          </h1>
          <p className="mt-2 text-slate-600 text-lg">Llena lo esencial.</p>
        </>
      ) : null}

      <form
        onSubmit={submit}
        className={embedded ? "space-y-5" : "mt-8 card p-6 md:p-8 space-y-5"}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Tu nombre</div>
            <input
              className="input"
              value={f.referrer_name}
              onChange={(e) => setField("referrer_name", e.target.value)}
              autoComplete="name"
            />
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">
              WhatsApp (con código país)
            </div>
            <input
              className="input"
              value={f.referrer_whatsapp}
              onChange={(e) =>
                setField("referrer_whatsapp", normalizeWhatsApp(e.target.value))
              }
              placeholder="+18095551234"
              inputMode="tel"
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Título</div>
            <input
              className="input"
              placeholder="Customer Service Representative"
              value={f.title}
              onChange={(e) => setField("title", e.target.value)}
              autoComplete="off"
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
              onChange={(e) => setField("company", e.target.value)}
              autoComplete="organization"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">Posición</div>
            <select
              className="input"
              value={f.position_type}
              onChange={(e) => setField("position_type", e.target.value)}
            >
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
              value={f.english_level}
              onChange={(e) => setField("english_level", e.target.value)}
            >
              {FILTERS.english.map((x) => (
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
              value={f.modality || ""}
              onChange={(e) => setField("modality", e.target.value)}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-700 mb-1">RD$/hr</div>
          <input
            className="input no-spinner"
            inputMode="numeric"
            pattern="[0-9]*"
            value={f.salary_hourly}
            onChange={(e) =>
              setField("salary_hourly", e.target.value.replace(/[^\d]/g, ""))
            }
            onWheel={(e) => e.currentTarget.blur()}
            placeholder="220"
          />
          <div className="mt-1 text-xs text-slate-500">Solo números (sin flechas).</div>
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-700 mb-1">Descripción</div>
          <textarea
            className="w-full min-h-[140px] p-3 rounded-xl bg-white border border-slate-900/10 text-slate-900"
            placeholder="Requisitos, horarios, proceso, beneficios…"
            value={f.description}
            onChange={(e) => setField("description", e.target.value)}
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

export default React.memo(PostJobInner);
