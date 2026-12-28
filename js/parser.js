// Pure parsing and validation. No DOM code, so it runs in the browser and in Node.
(function (root) {
  "use strict";

  const data = typeof module !== "undefined" && module.exports
    ? require("./data.js")
    : root.CinData;
  const { STATE_CODES, COMPANY_TYPES } = data;

  const CIN_LENGTH = 21;
  const LLPIN_LENGTH = 8;
  const MIN_YEAR = 1850;
  const NOT_IN_LLPIN = "Not in LLPIN";

  // start and end are slice positions (start counts from 0).
  const CIN_PARTS = [
    { key: "listing", label: "Listing status", start: 0, end: 1 },
    { key: "industry", label: "Industry code", start: 1, end: 6 },
    { key: "state", label: "State code", start: 6, end: 8 },
    { key: "year", label: "Incorporation year", start: 8, end: 12 },
    { key: "type", label: "Company type code", start: 12, end: 15 },
    { key: "registration", label: "Registration number", start: 15, end: 21 }
  ];

  // Lines, commas and semicolons all separate entries.
  function splitInput(text) {
    const entries = [];
    String(text || "").split(/\r\n|\r|\n/).forEach((line, index) => {
      line.split(/[,;]/).forEach((piece) => {
        const raw = piece.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim();
        if (raw) entries.push({ raw, original: piece, line: index + 1 });
      });
    });
    return entries;
  }

  // Only a-z are upper-cased. toUpperCase() on everything would silently turn
  // look-alike letters from other alphabets into normal English letters.
  function normalize(raw) {
    return raw
      .replace(/[\u2010-\u2015\u2212]/g, "-") // dashes pasted from Word or PDF
      .replace(/[a-z]/g, (c) => c.toUpperCase());
  }

  function detectKind(value) {
    const compact = value.replace(/[\s-]/g, "");
    if (/^F\d{5}$/.test(compact)) return "FCRN";
    if (/^[A-Z]{3}[0-9OI]{1,6}$/.test(compact)) return "LLPIN";
    if (value.includes("-") && compact.length <= 10) return "LLPIN";
    if (/^[LU]/.test(compact) || compact.length >= 15) return "CIN";
    return "UNKNOWN";
  }

  // status is "valid", "review" (format OK, unknown code) or "invalid".
  function invalid(entityType, errors, warnings = []) {
    return { status: "invalid", entityType, errors, warnings };
  }

  function lengthError(name, expected, actual) {
    const word = actual < expected ? "Too short" : "Too long";
    return `${word}: ${name} must be ${expected} characters, this is ${actual}`;
  }

  // Says which position is wrong and what was found there.
  function wrongCharacter(part, start, pattern, expected) {
    for (let i = 0; i < part.length; i++) {
      if (!pattern.test(part[i])) {
        const found = part[i] === " " ? "a space" : `"${part[i]}"`;
        let hint = "";
        if (expected === "a digit" && part[i] === "O") hint = " (letter O, did you mean zero?)";
        if (expected === "a digit" && part[i] === "I") hint = " (letter I, did you mean one?)";
        return `Position ${start + i + 1} must be ${expected}, found ${found}${hint}`;
      }
    }
    return "";
  }

  function parseCin(value, currentYear) {
    if (/[\s-]/.test(value)) {
      const joined = value.replace(/[\s-]/g, "");
      if (joined.length > CIN_LENGTH + 5) {
        return invalid("Company", ["This looks like more than one number. Put each on its own line"]);
      }
      const hint = joined.length === CIN_LENGTH ? `. Did you mean ${joined}?` : "";
      return invalid("Company", [`Remove spaces or hyphens inside the CIN${hint}`]);
    }
    if (value.length !== CIN_LENGTH) {
      return invalid("Company", [lengthError("CIN", CIN_LENGTH, value.length)]);
    }

    const parts = {};
    CIN_PARTS.forEach((p) => { parts[p.key] = value.slice(p.start, p.end); });

    const errors = [];
    const add = (message) => { if (message) errors.push(message); };

    if (parts.listing !== "L" && parts.listing !== "U") {
      add(`Position 1 must be L (listed) or U (unlisted), found "${parts.listing}"`);
    }
    add(wrongCharacter(parts.industry, 1, /\d/, "a digit"));

    // Format errors make a CIN invalid. Unknown codes are collected separately.
    const unknown = [];

    const stateError = wrongCharacter(parts.state, 6, /[A-Z]/, "a letter");
    add(stateError);
    const state = STATE_CODES[parts.state];
    if (!stateError && !state) unknown.push(parts.state);

    const yearError = wrongCharacter(parts.year, 8, /\d/, "a digit");
    add(yearError);
    const year = Number(parts.year);
    if (!yearError && year > currentYear) add(`Year ${year} is in the future`);
    if (!yearError && year < MIN_YEAR) add(`Year ${year} is before ${MIN_YEAR}`);

    const typeError = wrongCharacter(parts.type, 12, /[A-Z]/, "a letter");
    add(typeError);
    const type = COMPANY_TYPES[parts.type];
    if (!typeError && !type) unknown.push(parts.type);

    add(wrongCharacter(parts.registration, 15, /\d/, "a digit"));

    if (errors.length) {
      const notes = unknown.length ? [`Also has unknown code: ${unknown.join(", ")}`] : [];
      return invalid("Company", errors, notes);
    }

    const warnings = [];
    if (unknown.length) {
      warnings.push(`Format OK. Unknown code: ${unknown.join(", ")}. Please verify in MCA records.`);
    }
    if (state && !state.confirmed) {
      warnings.push(`State code ${parts.state} comes from non-government sources. Verify on MCA`);
    }
    if (parts.listing === "L" && type && type.privateType) {
      warnings.push("Marked listed, but this is a private company type. Verify on MCA");
    }

    return {
      status: unknown.length ? "review" : "valid",
      entityType: "Company",
      listing: parts.listing === "L" ? "Listed" : "Unlisted",
      state: state ? state.name : `Unknown code: ${parts.state}`,
      year: String(year),
      companyType: type ? type.name : `Unknown code: ${parts.type}`,
      parts: CIN_PARTS.map((p) => ({ label: p.label, value: parts[p.key] })),
      errors: [],
      warnings
    };
  }

  function llpinErrors(value) {
    if (/^[A-Z]{3}\d{4}$/.test(value)) {
      return [`Missing hyphen. Did you mean ${value.slice(0, 3)}-${value.slice(3)}?`];
    }
    if (/\s/.test(value)) return ["Remove the spaces. LLPIN looks like AAA-1234"];
    if (value.length !== LLPIN_LENGTH) {
      return [lengthError("LLPIN (with the hyphen)", LLPIN_LENGTH, value.length)];
    }
    const hyphen = value[3] === "-" ? "" : `Position 4 must be a hyphen, found "${value[3]}"`;
    return [
      wrongCharacter(value.slice(0, 3), 0, /[A-Z]/, "a letter"),
      hyphen,
      wrongCharacter(value.slice(4), 4, /\d/, "a digit")
    ].filter(Boolean);
  }

  function parseLlpin(value) {
    const errors = llpinErrors(value);
    if (errors.length) return invalid("LLP", errors);
    return {
      status: "valid",
      entityType: "LLP",
      listing: NOT_IN_LLPIN,
      state: NOT_IN_LLPIN,
      year: NOT_IN_LLPIN,
      companyType: NOT_IN_LLPIN,
      errors: [],
      warnings: []
    };
  }

  // Checks one entry. currentYear can be passed in so tests stay predictable.
  function parseEntry(raw, currentYear = new Date().getFullYear()) {
    const value = normalize(String(raw).trim());
    const kind = detectKind(value);

    let result;
    if (!value) result = invalid("Unknown", ["Empty entry"]);
    else if (kind === "CIN") result = parseCin(value, currentYear);
    else if (kind === "LLPIN") result = parseLlpin(value);
    else if (kind === "FCRN") {
      result = invalid("Unknown", ["This looks like a foreign company number (FCRN), which this tool does not check"]);
    } else {
      result = invalid("Unknown", ["Not recognised as a CIN (21 characters) or an LLPIN (AAA-1234)"]);
    }
    return { original: String(raw), input: value, ...result };
  }

  // Checks a whole pasted list and marks repeats.
  function checkList(text, currentYear = new Date().getFullYear()) {
    const firstSeen = new Map();
    const results = splitInput(text).map(({ raw, original, line }) => {
      const result = parseEntry(raw, currentYear);
      // Spaces and hyphens are ignored only for spotting duplicates.
      const key = result.input.replace(/[\s-]/g, "");
      const duplicateOfLine = firstSeen.has(key) ? firstSeen.get(key) : null;
      if (duplicateOfLine === null) firstSeen.set(key, line);
      return { ...result, original, line, duplicateOfLine };
    });

    const count = (status) => results.filter((r) => r.status === status).length;
    const summary = {
      total: results.length,
      valid: count("valid"),
      review: count("review"),
      invalid: count("invalid"),
      duplicates: results.filter((r) => r.duplicateOfLine !== null).length
    };
    return { results, summary };
  }

  const STATUS_LABELS = { valid: "Valid", review: "Needs review", invalid: "Invalid" };
  const EXPORT_HEADERS = ["Line", "Original input", "Normalised", "Type", "Status",
    "Duplicate of line", "Listing (as encoded)", "State", "Year", "Company type",
    "Error reason or note"];

  // Stops spreadsheet programs from running pasted text as a formula.
  function safeCell(value) {
    const text = String(value ?? "").replace(/[\t\r\n]+/g, " ");
    return /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
  }

  function toRow(r) {
    return [r.line, r.original, r.input, r.entityType, STATUS_LABELS[r.status],
      r.duplicateOfLine, r.listing, r.state, r.year, r.companyType,
      [...r.errors, ...r.warnings].join(" | ")].map(safeCell);
  }

  function toCsv(results) {
    const quote = (cell) => `"${cell.replace(/"/g, '""')}"`;
    return [EXPORT_HEADERS, ...results.map(toRow)]
      .map((row) => row.map(quote).join(","))
      .join("\r\n");
  }

  // Tab separated, so it pastes into Excel as columns.
  function toPlainText(results) {
    return [EXPORT_HEADERS, ...results.map(toRow)]
      .map((row) => row.join("\t"))
      .join("\n");
  }

  const api = { STATUS_LABELS, splitInput, parseEntry, checkList, toCsv, toPlainText };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CinParser = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
