export function getOfferPrice(item) {
  const price = Number(item?.price) || 0
  const salePrice = Number(item?.salePrice)
  return salePrice > 0 && salePrice < price ? salePrice : price
}

export function getDiscountPercentage(item) {
  const price = Number(item?.price) || 0
  const offerPrice = getOfferPrice(item)
  return price > 0 && offerPrice < price ? Math.round(((price - offerPrice) / price) * 100) : 0
}

export const PROMO_CODE = 'FIRSTORDER10'
export const PROMO_DISCOUNT_RATE = 0.1
export const ROHAN_CODE = 'ROHAN20'
export const ROHAN_DISCOUNT_RATE = 0.20

export function isPromoCodeEligible(promoCode, hasPreviousOrder = false) {
  const normalizedPromoCode = String(promoCode).trim().toUpperCase()
  if (normalizedPromoCode === PROMO_CODE) return !hasPreviousOrder
  return normalizedPromoCode === ROHAN_CODE
}

export function calculateBill(items = [], shipping = 0, promoCode = '') {
  const allItems = Array.isArray(items) ? items : []
  const subtotal = allItems.reduce((sum, item) => sum + getOfferPrice(item) * (Number(item?.qty) || 0), 0)
  const shippingTotal = Number(shipping) || 0
  const normalizedPromoCode = String(promoCode).trim().toUpperCase()
  const discountEligible = isPromoCodeEligible(normalizedPromoCode) && subtotal > 0
  const discount = !discountEligible
    ? 0
    : normalizedPromoCode === ROHAN_CODE
      ? Math.round(allItems.reduce((sum, item) => sum + getOfferPrice(item) * (Number(item?.qty) || 0) * ROHAN_DISCOUNT_RATE, 0))
      : Math.round(subtotal * PROMO_DISCOUNT_RATE)

  return {
    subtotal,
    discount,
    shipping: shippingTotal,
    total: subtotal - discount + shippingTotal,
    discountEligible,
  }
}