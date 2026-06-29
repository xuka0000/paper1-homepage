(() => {
  const header = document.querySelector(".site-header");
  const links = Array.from(document.querySelectorAll(".site-header nav a"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  const updateActiveLink = () => {
    const current = sections
      .slice()
      .reverse()
      .find((section) => section.getBoundingClientRect().top <= 120);
    links.forEach((link) => {
      const isActive = current && link.getAttribute("href") === `#${current.id}`;
      link.toggleAttribute("aria-current", Boolean(isActive));
    });
  };

  window.addEventListener("scroll", () => {
    updateHeader();
    updateActiveLink();
  }, { passive: true });

  updateHeader();
  updateActiveLink();

  const metricDirections = new Map([
    ["RWCT", "lower"],
    ["IFR", "lower"],
    ["ResM %", "higher"],
  ]);

  function numberFromCell(cell) {
    const text = cell.textContent.trim().split(/\s+/)[0];
    const value = Number.parseFloat(text);
    return Number.isFinite(value) ? value : null;
  }

  function groupKey(row, headers) {
    const values = Array.from(row.cells).map((cell) => cell.textContent.trim());
    const idx = (name) => headers.indexOf(name);
    if (idx("Scale") >= 0 && idx("Towers") >= 0) {
      return `${values[idx("Scale")]}-${values[idx("Towers")]}`;
    }
    if (idx("Case") >= 0) {
      return values[idx("Case")];
    }
    return "all";
  }

  function formatDelta(delta, metric) {
    const sign = delta > 0 ? "+" : "";
    const decimals = metric === "RWCT" ? 0 : metric === "ResM %" ? 1 : 3;
    return `${sign}${delta.toFixed(decimals)}`;
  }

  function decorateTable(table) {
    const headerCells = Array.from(table.querySelectorAll("thead th"));
    const headers = headerCells.map((th) => th.textContent.trim());
    const methodIndex = headers.indexOf("Method");
    const metricIndexes = headers
      .map((name, index) => metricDirections.has(name) ? { name, index, direction: metricDirections.get(name) } : null)
      .filter(Boolean);
    if (methodIndex < 0 || metricIndexes.length === 0) return;

    metricIndexes.forEach(({ index }) => headerCells[index]?.classList.add("key-metric"));

    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const proposed = new Map();
    rows.forEach((row) => {
      const cells = Array.from(row.cells);
      if (cells[methodIndex]?.textContent.trim() !== "Proposed") return;
      const values = {};
      metricIndexes.forEach(({ name, index }) => {
        values[name] = numberFromCell(cells[index]);
        cells[index]?.classList.add("key-metric");
      });
      proposed.set(groupKey(row, headers), values);
    });

    rows.forEach((row) => {
      const cells = Array.from(row.cells);
      if (cells[methodIndex]?.textContent.trim() === "Proposed") return;
      const base = proposed.get(groupKey(row, headers));
      if (!base) return;
      metricIndexes.forEach(({ name, index, direction }) => {
        const cell = cells[index];
        const current = numberFromCell(cell);
        const reference = base[name];
        if (!cell || current === null || reference === null || reference === undefined) return;
        const delta = current - reference;
        const span = document.createElement("span");
        span.className = "delta";
        if (Math.abs(delta) < 1e-9) {
          span.classList.add("equal");
        } else if ((direction === "lower" && delta < 0) || (direction === "higher" && delta > 0)) {
          span.classList.add("better");
        } else {
          span.classList.add("worse");
        }
        span.textContent = `(${formatDelta(delta, name)})`;
        cell.classList.add("key-metric");
        cell.append(span);
      });
    });

    const legend = document.createElement("div");
    legend.className = "table-legend";
    const highlighted = metricIndexes.map(({ name }) => name).join(" and ");
    legend.innerHTML = `<span><b class="delta better">red</b> better than Proposed</span><span><b class="delta worse">green</b> worse than Proposed</span><span>highlighted columns are ${highlighted}</span>`;
    table.closest(".table-wrap")?.before(legend);
  }

  document.querySelectorAll(".data-table").forEach(decorateTable);
})();
