export function buildWhatsAppLink(phone, text) {
    const digits = phone.replace(/[^\d]/g, "");
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  