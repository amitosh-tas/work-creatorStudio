export const courseOffers = {
  india: { amount: 799, currency: "INR" },
  courses: { amount: 499, currency: "INR" },
  usa: { amount: 149, currency: "USD" },
}

export const purchaseOffers = {
  "/thank-you": courseOffers.india,
  "/digital-product-in-usa/thank-you": courseOffers.usa,
}

export function formatCoursePrice({ amount, currency }) {
  const locale = currency === "INR" ? "en-IN" : "en-US"
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(amount)
}
