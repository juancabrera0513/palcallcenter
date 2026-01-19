import { buildWhatsAppLink } from "../lib/whatsapp";
import { BRAND } from "../lib/constants";

export default function JobCard({ item }) {
  const wa = buildWhatsAppLink(item.referrer_whatsapp, BRAND.whatsappPrefill);

  return (
    <div className="glass p-5 rounded-2xl">
      <h3 className="font-bold text-lg">{item.title}</h3>
      <p className="text-sm mt-2">{item.description}</p>

      <div className="mt-3 flex justify-between items-center">
        <span className="font-bold">RD${item.salary_hourly}/hr</span>
        <a href={wa} target="_blank" className="btn-primary">WhatsApp</a>
      </div>
    </div>
  );
}
