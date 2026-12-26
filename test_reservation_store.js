const assert = require("node:assert/strict");
const { reserve, sortedReservations } = require("./reservation_store.js");
let reservations = reserve([], "A", "2026-01-01", "10:00");
assert.throws(() => reserve(reservations, "B", "2026-01-01", "10:00"), /unavailable/);
reservations = reserve(reservations, "B", "2026-01-01", "09:00");
assert.equal(reservations.length, 2);
assert.equal(sortedReservations(reservations)[0].time, "09:00");
assert.throws(() => reserve(reservations, "C", "", "09:00"));
console.log("Reservation model tests passed");
