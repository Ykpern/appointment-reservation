"use strict";

function reserve(items, name, date, time) {
  if (!name.trim() || !date || !time) throw new Error("All fields required");
  if (items.some(item => item.date === date && item.time === time)) throw new Error("Slot unavailable");
  return [...items, { name: name.trim(), date, time }];
}

function sortedReservations(items) {
  return [...items].sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
}

function initialize() {
  const $ = id => document.getElementById(id);
  const key = "reservation-demo";
  let items;
  try { items = JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { items = []; }
  if (!Array.isArray(items)) items = [];

  function render() {
    localStorage.setItem(key, JSON.stringify(items));
    $("items").replaceChildren();
    for (const item of sortedReservations(items)) {
      const row = document.createElement("li");
      row.textContent = item.date + " " + item.time + " — " + item.name + " ";
      const button = document.createElement("button");
      button.textContent = "Cancel";
      button.className = "secondary";
      button.onclick = () => {
        items = items.filter(existing => !(existing.date === item.date && existing.time === item.time));
        $("message").textContent = "Reservation cancelled";
        render();
      };
      row.append(button);
      $("items").append(row);
    }
    if (!items.length) $("items").textContent = "No reservations.";
  }

  $("form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      items = reserve(items, $("name").value, $("date").value, $("time").value);
      $("message").textContent = "Reserved";
      event.target.reset();
      render();
    } catch (error) {
      $("message").textContent = error.message;
    }
  });
  render();
}

if (typeof module !== "undefined") module.exports = { reserve, sortedReservations };
if (typeof document !== "undefined") initialize();
