export const WHATSAPP_PRIMARY = "919000256873";
export const WHATSAPP_SECONDARY = "917989683953";

export function waLink(productName?: string, sizeLabel?: string) {
  const msg = productName
    ? `Hello 80's Aunty's Kitchen! I'd like to order: ${productName}${sizeLabel ? ` (${sizeLabel})` : ""}. Please share availability and delivery details.`
    : `Hello 80's Aunty's Kitchen! I'd like to place an order. Could you share your latest catalog?`;
  return `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(msg)}`;
}
