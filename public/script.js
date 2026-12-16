const currentTemp = document.getElementById("current-temp");
const currentHumidity = document.getElementById("current-humidity");
const currentTime = document.getElementById("current-time");
const fetchButton = document.getElementById("fetch-now");
const statusEl = document.getElementById("status");
const last24Body = document.getElementById("last24-body");

function formatDate(value) {
  return new Date(value).toLocaleString();
}

async function loadCurrent() {
  try {
    const res = await fetch("/api/readings/current");
    if (!res.ok) {
      currentTemp.textContent = "--";
      currentHumidity.textContent = "--";
      currentTime.textContent = "No readings yet. Click \"Fetch Now\".";
      return;
    }
    const reading = await res.json();
    currentTemp.textContent = `${reading.temperature} °C`;
    currentHumidity.textContent = `${reading.humidity} %`;
    currentTime.textContent = `Measured at ${formatDate(reading.timestamp)}`;
  } catch (err) {
    statusEl.textContent = "Could not load current reading.";
  }
}

async function loadLast24() {
  try {
    const res = await fetch("/api/readings/last24");
    const readings = await res.json();
    last24Body.innerHTML = "";

    if (readings.length === 0) {
      last24Body.innerHTML = '<tr><td colspan="4" class="muted">No readings in the last 24 hours.</td></tr>';
      return;
    }

    for (const r of readings) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${formatDate(r.timestamp)}</td>
        <td>${r.temperature}</td>
        <td>${r.humidity}</td>
        <td><button type="button" class="delete" data-id="${r._id}">Delete</button></td>
      `;
      last24Body.appendChild(tr);
    }
  } catch (err) {
    statusEl.textContent = "Could not load last 24 hours.";
  }
}

async function refresh() {
  await Promise.all([loadCurrent(), loadLast24()]);
}

fetchButton.addEventListener("click", async () => {
  fetchButton.disabled = true;
  statusEl.textContent = "Fetching new reading...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) throw new Error("Server error");
    statusEl.textContent = "New reading stored.";
    await refresh();
  } catch (err) {
    statusEl.textContent = "Fetch failed. Please try again.";
  } finally {
    fetchButton.disabled = false;
  }
});

last24Body.addEventListener("click", async (e) => {
  const btn = e.target.closest("button.delete");
  if (!btn) return;
  try {
    const res = await fetch(`/api/readings/${btn.dataset.id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    await refresh();
  } catch (err) {
    statusEl.textContent = "Could not delete reading.";
  }
});

refresh();