/** Strips everything except digits so numbers can be entered in Admin Settings in any common format. */
export function sanitizePhoneForLink(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function buildWhatsAppLink(whatsappNumber: string, message?: string): string {
  const digits = sanitizePhoneForLink(whatsappNumber);
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildTelLink(phone: string): string {
  return `tel:${sanitizePhoneForLink(phone)}`;
}

export function buildProductEnquiryMessage(productName: string): string {
  return `Hi, I am interested in ${productName}. Please share the latest price and availability.`;
}

export function buildGeneralEnquiryMessage(): string {
  return "Hi, I have a question about your products. Can you help me?";
}

export function buildServiceRequestMessage(serviceName: string, requestId?: string): string {
  const base = `Hi, I would like to request ${serviceName}. Please share availability and service charges.`;
  return requestId ? `${base} (Request ID: ${requestId})` : base;
}
