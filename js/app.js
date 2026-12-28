// UI only: reads input, calls the parser, draws results.
// Pasted text is always added with textContent, never innerHTML.
(function () {
  "use strict";

  const { STATUS_LABELS, checkList, toCsv, toPlainText } = window.CinParser;
  const PAGE_SIZE = 100; // long lists are drawn in pages so the page stays responsive

  const EXAMPLES = [
    "L17110MH1973PLC019786",
    "L85110KA1981PLC013115",
    "u62013ts2023opc170741",
    "AAA-1234",
    "AAA1234",
    "L17110MH1973PLC01978",
    "L17110XX1973PLC019786",
    "U72900MH2015PTC12345A",
    "U72900MH2035PTC123456",
    "U72900MH2015ABC123456",
    "L17110MH1973PLC019786"
  ].join("\n");

  const $ = (id) => document.getElementById(id);
  const input = $("input");
  const state = { results: [], filter: "all", search: "", shown: PAGE_SIZE };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showCounts(summary) {
    for (const key of ["total", "valid", "review", "invalid", "duplicates"]) {
      $(`count-${key}`).textContent = summary[key];
    }
  }

  function visibleResults() {
    const term = state.search.trim().toLowerCase();
    return state.results.filter((r) => {
      if (state.filter !== "all" && r.status !== state.filter) return false;
      if (!term) return true;
      return [r.original, r.input, r.entityType, r.state, r.year, r.companyType]
        .join(" ").toLowerCase().includes(term);
    });
  }

  function breakdown(parts) {
    const box = el("div", "breakdown");
    parts.forEach((part) => {
      const item = el("div", "part");
      item.append(el("code", "", part.value), el("span", "", part.label));
      box.append(item);
    });
    return box;
  }

  function card(r) {
    const item = el("li", `card is-${r.status}`);

    const head = el("div", "card-head");
    head.append(el("code", "number", r.input), el("span", "badge", STATUS_LABELS[r.status]));
    if (r.duplicateOfLine !== null) {
      head.append(el("span", "badge dup", `Duplicate of line ${r.duplicateOfLine}`));
    }
    head.append(el("span", "line", `Line ${r.line}`));
    item.append(head);
    // The number in the header is the normalised one.
    item.append(el("p", "original", `You pasted: ${r.original}`));

    if (r.status !== "invalid") {
      const facts = el("dl", "facts");
      [
        ["Company or LLP", r.entityType],
        ["Listed or unlisted (as encoded)", r.listing],
        ["State", r.state],
        ["Year of incorporation", r.year],
        ["Company type", r.companyType]
      ].forEach(([label, value]) => {
        const pair = el("div");
        pair.append(el("dt", "", label), el("dd", /^(Not in|Unknown)/.test(value) ? "muted" : "", value));
        facts.append(pair);
      });
      item.append(facts);
      if (r.parts) item.append(breakdown(r.parts));
    } else {
      if (r.entityType !== "Unknown") {
        item.append(el("p", "looks", `Looks like: ${r.entityType === "LLP" ? "LLPIN" : "CIN"}`));
      }
      const errors = el("ul", "errors");
      r.errors.forEach((message) => errors.append(el("li", "", message)));
      item.append(errors);
    }

    r.warnings.forEach((message) => item.append(el("p", "warning", message)));
    return item;
  }

  function render() {
    const matches = visibleResults();
    const page = matches.slice(0, state.shown);
    $("list").replaceChildren(...page.map(card));
    $("showing").textContent = matches.length
      ? `Showing ${page.length} of ${matches.length}`
      : "No results match this filter.";
    $("more").hidden = page.length >= matches.length;
    $("copy").disabled = $("download").disabled = matches.length === 0;
  }

  function setFilter(filter) {
    state.filter = filter;
    state.shown = PAGE_SIZE;
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    });
  }

  function run() {
    const { results, summary } = checkList(input.value);
    state.results = results;
    state.search = $("search").value = "";
    setFilter("all");
    showCounts(summary);
    $("empty").hidden = results.length > 0;
    $("results").hidden = results.length === 0;
    $("message").textContent = results.length ? "" : "Nothing to check. Paste at least one CIN or LLPIN.";
    if (results.length) render();
  }

  function reset() {
    input.value = "";
    state.results = [];
    showCounts({ total: 0, valid: 0, review: 0, invalid: 0, duplicates: 0 });
    $("message").textContent = "";
    $("results").hidden = true;
    $("empty").hidden = false;
    $("list").replaceChildren();
    input.focus();
  }

  // Counts update while typing. The short delay avoids re-checking on every key.
  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      showCounts(checkList(input.value).summary);
      $("message").textContent = state.results.length
        ? "Text changed. Press Check to update the results."
        : "";
    }, 200);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) run();
  });

  $("check").addEventListener("click", () => { clearTimeout(timer); run(); });
  $("clear").addEventListener("click", () => { clearTimeout(timer); reset(); });
  $("examples").addEventListener("click", () => {
    clearTimeout(timer);
    input.value = EXAMPLES;
    run();
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => { setFilter(button.dataset.filter); render(); });
  });

  $("search").addEventListener("input", (event) => {
    state.search = event.target.value;
    state.shown = PAGE_SIZE;
    render();
  });

  $("more").addEventListener("click", () => { state.shown += PAGE_SIZE; render(); });

  // Copy and download use whatever the current filter and search show.
  $("copy").addEventListener("click", async () => {
    const rows = visibleResults();
    try {
      await navigator.clipboard.writeText(toPlainText(rows));
      $("message").textContent = `Copied ${rows.length} results.`;
    } catch {
      $("message").textContent = "Copy was blocked by the browser. Use Download CSV instead.";
    }
  });

  $("download").addEventListener("click", () => {
    // The first character (BOM) helps Excel read the file as UTF-8.
    const blob = new Blob(["\uFEFF" + toCsv(visibleResults())], { type: "text/csv;charset=utf-8" });
    const link = el("a");
    link.href = URL.createObjectURL(blob);
    link.download = "cin-check-results.csv";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
})();
