// Run with: node --test tests/parser.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { parseEntry, checkList, toCsv } = require("../js/parser.js");

const YEAR = 2026; // fixed so the "future year" tests never change meaning
const check = (value) => parseEntry(value, YEAR);
const CIN = "L17110MH1973PLC019786";

test("1. valid listed public company CIN", () => {
  const r = check(CIN);
  assert.equal(r.status, "valid");
  assert.equal(r.entityType, "Company");
  assert.equal(r.listing, "Listed");
  assert.equal(r.state, "Maharashtra");
  assert.equal(r.year, "1973");
  assert.equal(r.companyType, "Public limited company");
});

test("2. breakdown has the six parts in order", () => {
  assert.deepEqual(check(CIN).parts.map((p) => p.value),
    ["L", "17110", "MH", "1973", "PLC", "019786"]);
});

test("3. valid LLPIN does not invent data", () => {
  const r = check("AAA-1234");
  assert.equal(r.status, "valid");
  assert.equal(r.entityType, "LLP");
  for (const field of ["listing", "state", "year", "companyType"]) {
    assert.equal(r[field], "Not in LLPIN");
  }
});

test("4. CIN too short", () => {
  assert.deepEqual(check(CIN.slice(0, 18)).errors,
    ["Too short: CIN must be 21 characters, this is 18"]);
});

test("5. CIN too long", () => {
  assert.match(check(CIN + "1").errors[0], /Too long.*this is 22/);
});

test("6. wrong first letter", () => {
  assert.match(check("X" + CIN.slice(1)).errors[0], /Position 1 must be L .* or U/);
});

test("7. letter O inside the industry code", () => {
  assert.match(check("L1711OMH1973PLC019786").errors[0], /Position 6 .*did you mean zero/);
});

test("8. unknown state code needs review", () => {
  const r = check("L17110XX1973PLC019786");
  assert.equal(r.status, "review");
  assert.equal(r.state, "Unknown code: XX");
  assert.equal(r.warnings[0], "Format OK. Unknown code: XX. Please verify in MCA records.");
  assert.deepEqual(r.errors, []);
});

test("9. unknown company type needs review", () => {
  const r = check("L17110MH1973ABC019786");
  assert.equal(r.status, "review");
  assert.equal(r.companyType, "Unknown code: ABC");
});

test("10. future year", () => {
  assert.deepEqual(check("U72900MH2027PTC123456").errors, ["Year 2027 is in the future"]);
});

test("11. current year is allowed", () => {
  assert.equal(check("U72900MH2026PTC123456").status, "valid");
});

test("12. year before 1850", () => {
  assert.match(check("U72900MH1849PTC123456").errors[0], /before 1850/);
});

test("13. letter in the registration number", () => {
  assert.match(check("L17110MH1973PLC01978A").errors[0], /Position 21 must be a digit/);
});

test("14. two unknown codes are both named", () => {
  assert.match(check("L17110XX1973ABC019786").warnings[0], /Unknown code: XX, ABC\./);
});

test("15. lowercase is accepted", () => {
  const r = check(CIN.toLowerCase());
  assert.equal(r.status, "valid");
  assert.equal(r.input, CIN);
});

test("16. outer spaces and tabs are trimmed", () => {
  assert.equal(check(`  \t${CIN}   `).status, "valid");
});

test("17. inner spaces are not silently fixed", () => {
  const r = check("L17110 MH1973PLC019786");
  assert.equal(r.status, "invalid");
  assert.match(r.errors[0], /Did you mean L17110MH1973PLC019786/);
});

test("18. LLPIN without hyphen suggests the fix", () => {
  assert.match(check("AAA1234").errors[0], /Did you mean AAA-1234/);
});

test("19. bad LLPIN digits", () => {
  assert.deepEqual(check("AAA-12A4").errors, ['Position 7 must be a digit, found "A"']);
  assert.match(check("AAA-12345").errors[0], /Too long.*must be 8 characters, this is 9/);
});

test("20. empty input and blank lines give no results", () => {
  assert.equal(checkList("", YEAR).summary.total, 0);
  assert.equal(checkList("\n  \n , ; \n", YEAR).summary.total, 0);
});

test("21. duplicates are marked, ignoring case and hyphen", () => {
  const { results, summary } = checkList(`AAA-1234\n${CIN}\naaa1234\n${CIN}`, YEAR);
  assert.equal(results[2].duplicateOfLine, 1);
  assert.equal(results[3].duplicateOfLine, 2);
  assert.equal(summary.duplicates, 2);
});

test("22. mixed list with commas and semicolons", () => {
  const { summary } = checkList(`${CIN}, AAA-1234; hello\nF01234`, YEAR);
  assert.deepEqual(summary, { total: 4, valid: 2, review: 0, invalid: 2, duplicates: 0 });
});

test("23. line numbers follow the pasted text", () => {
  const { results } = checkList(`\n\n${CIN}\nAAA-1234`, YEAR);
  assert.deepEqual(results.map((r) => r.line), [3, 4]);
});

test("24. 5000 lines are all checked", () => {
  assert.equal(checkList(Array(5000).fill(CIN).join("\n"), YEAR).summary.total, 5000);
});

test("25. less certain state code is valid with a warning", () => {
  const r = check("U62013TS2023OPC170741");
  assert.equal(r.status, "valid");
  assert.match(r.warnings[0], /non-government sources/);
});

test("26. listed private company gets a warning", () => {
  assert.match(check("L72900MH2015PTC123456").warnings[0], /private company type/);
});

test("27. CSV blocks spreadsheet formulas", () => {
  const csv = toCsv(checkList("=HYPERLINK(1)", YEAR).results);
  assert.ok(csv.includes(`"'=HYPERLINK(1)"`));
});

test("28. look-alike foreign letters are not accepted", () => {
  assert.equal(check("u72900mh2015ptc12345\u0131").status, "invalid");
});

test("29. unknown code plus a format error is invalid", () => {
  const r = check("L17110XX1973PLC01978A");
  assert.equal(r.status, "invalid");
  assert.match(r.warnings[0], /unknown code: XX/);
});

test("30. year that is not four digits", () => {
  const r = check("L17110MH19A3PLC019786");
  assert.equal(r.status, "invalid");
  assert.match(r.errors[0], /Position 11 must be a digit/);
});

test("31. company type with a digit is a format error", () => {
  const r = check("L17110MH1973PL1019786");
  assert.equal(r.status, "invalid");
  assert.match(r.errors[0], /Position 15 must be a letter/);
});

test("32. lowercase LLPIN", () => {
  const r = check("aaa-1234");
  assert.equal(r.status, "valid");
  assert.equal(r.input, "AAA-1234");
});

test("33. LLPIN errors name length and position", () => {
  assert.match(check("AAA-123").errors[0], /Too short.*this is 7/);
  assert.match(check("A1A-1234").errors[0], /Position 2 must be a letter/);
});

test("34. original input is kept beside the normalised one", () => {
  const r = checkList("  aaa-1234 ", YEAR).results[0];
  assert.equal(r.original, "  aaa-1234 ");
  assert.equal(r.input, "AAA-1234");
});

test("35. the three counts add up to the total", () => {
  const { summary } = checkList(`${CIN}\nL17110XX1973PLC019786\nbad`, YEAR);
  assert.deepEqual(summary, { total: 3, valid: 1, review: 1, invalid: 1, duplicates: 0 });
});

test("36. CSV shows Needs review", () => {
  const csv = toCsv(checkList("L17110XX1973PLC019786", YEAR).results);
  assert.ok(csv.includes('"Needs review"'));
});
