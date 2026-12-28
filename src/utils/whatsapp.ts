import { GRACE_BRAND } from '../data/catalog';

export function getWhatsAppLink(message: string): string {
  return `https://wa.me/${GRACE_BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
