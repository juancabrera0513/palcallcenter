import { FILTERS } from "../lib/constants";

export default function FiltersBar({ value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });

  return (
    <div className="glass p-5 rounded-2xl grid md:grid-cols-4 gap-4">
      <select className="input" onChange={e=>set("position_type",e.target.value)}>
        <option value="">Position</option>
        {FILTERS.position.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}
      </select>

      <select className="input" onChange={e=>set("english_level",e.target.value)}>
        <option value="">English</option>
        {FILTERS.english.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}
      </select>

      <select className="input" onChange={e=>set("location",e.target.value)}>
        <option value="">Location</option>
        {FILTERS.location.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}
      </select>

      <input className="input" type="number" placeholder="RD$/hr" onChange={e=>set("salary_min",e.target.value)} />
    </div>
  );
}
