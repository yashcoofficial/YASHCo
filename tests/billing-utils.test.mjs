import test from 'node:test'
import assert from 'node:assert/strict'

test('applies no sale discount for any order', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')
  const bill = calculateBill([{ price: 2500, qty: 1 }], 100)

  assert.deepEqual(bill, {
    subtotal: 2500,
    discount: 0,
    shipping: 100,
    total: 2600,
    discountEligible: false,
  })
})

test('applies no T-shirt offer and keeps totals unchanged', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')
  const bill = calculateBill([
    { name: 'Classic Cotton T-Shirt', price: 1500, qty: 1 },
    { name: 'Oxford Shirt', price: 1500, qty: 1 },
  ], 0)

  assert.deepEqual(bill, {
    subtotal: 3000,
    discount: 0,
    shipping: 0,
    total: 3000,
    discountEligible: false,
  })
})

test('FIRSTORDER10 applies without a minimum subtotal and rejects invalid codes', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')

  assert.equal(calculateBill([{ price: 5000, qty: 1 }], 0).discount, 0)
  assert.equal(calculateBill([{ price: 499, qty: 1 }], 0, 'FIRSTORDER10').discount, 50)
  assert.equal(calculateBill([{ price: 5000, qty: 1 }], 0, 'OTHER15').discountEligible, false)
})

test('FIRSTORDER10 discounts merchandise subtotal and preserves shipping', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')
  const bill = calculateBill([{ price: 5000, qty: 1 }], 120, ' firstorder10 ')

  assert.deepEqual(bill, {
    subtotal: 5000,
    discount: 500,
    shipping: 120,
    total: 4620,
    discountEligible: true,
  })
})

test('FIRSTORDER10 is limited to the customer first order', async () => {
  const { isPromoCodeEligible } = await import('../lib/billing-utils.mjs')

  assert.equal(isPromoCodeEligible(' firstorder10 ', false), true)
  assert.equal(isPromoCodeEligible('FIRSTORDER10', true), false)
  assert.equal(isPromoCodeEligible('ROHAN20', true), true)
  assert.equal(isPromoCodeEligible('UNKNOWN', false), false)
})

test('ROHAN applies 20% to each product without a minimum order', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')
  const bill = calculateBill([
    { price: 1200, qty: 2 },
    { price: 1000, salePrice: 800, qty: 1 },
  ], 150, ' rohan20 ')

  assert.deepEqual(bill, {
    subtotal: 3200,
    discount: 640,
    shipping: 150,
    total: 2710,
    discountEligible: true,
  })
})

test('rejects combined or unknown coupon codes', async () => {
  const { calculateBill } = await import('../lib/billing-utils.mjs')
  const items = [{ price: 6000, qty: 1 }]

  assert.equal(calculateBill(items, 0, 'FIRSTORDER10 ROHAN20').discountEligible, false)
  assert.equal(calculateBill(items, 0, 'ROHAN').discountEligible, false)
  assert.equal(calculateBill(items, 0, 'UNKNOWN').discount, 0)
})

test('uses offer prices in the subtotal and calculates the percent off', async () => {
  const { calculateBill, getDiscountPercentage } = await import('../lib/billing-utils.mjs')
  const product = { price: 2000, salePrice: 1500, qty: 2 }
  const bill = calculateBill([product], 100)

  assert.equal(getDiscountPercentage(product), 25)
  assert.deepEqual(bill, {
    subtotal: 3000,
    discount: 0,
    shipping: 100,
    total: 3100,
    discountEligible: false,
  })
})