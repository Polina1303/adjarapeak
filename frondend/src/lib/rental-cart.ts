// A cart write does not submit an enquiry. Only checkout collects dates and contacts.
export function handleRentalCart(
  item: { slug: string; available: boolean },
  inCart: boolean,
  add: () => void,
) {
  if (!item.available) return "unavailable";
  if (!item.slug) return "error";
  if (inCart) return "checkout";
  try {
    add();
    return "added";
  } catch {
    return "error";
  }
}
