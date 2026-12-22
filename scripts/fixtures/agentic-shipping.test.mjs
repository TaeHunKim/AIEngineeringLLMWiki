import assert from "node:assert/strict"
import test from "node:test"

// Standalone teaching fixture, not the shipping policy of a real service.
function shippingFee(amount) {
  if (process.env.SHIPPING_BASELINE === "1") return amount > 50_000 ? 0 : 3_000
  return amount >= 50_000 ? 0 : 3_000
}

for (const [amount, expected] of [
  [49_999, 3_000],
  [50_000, 0],
  [50_001, 0],
]) {
  test(`shipping fee at ${amount}`, () => assert.equal(shippingFee(amount), expected))
}
