# FileSure CIN Checker

## 1. Overview
A browser tool that checks the format of Indian company (CIN) and LLP (LLPIN) numbers and explains what each one encodes.

**Format check only. This does not confirm the company exists in MCA records.**

## 2. Problem
CAs, lawyers and business owners often receive lists of these numbers. Spotting typos and reading the codes by hand is slow.

## 3. Features
- Paste many numbers: one per line, or separated by commas or semicolons
- Three results: Valid, Needs review, Invalid, with live counts and filters
- Exact error messages and a labelled CIN breakdown
- Duplicates are marked, never removed
- Search, copy results, download CSV
- Long lists are shown 100 at a time

## 4. Technologies
HTML, CSS, vanilla JavaScript, Node's built-in test runner. No dependencies.

## 5. Files
| File | Job |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Look and mobile layout |
| `js/data.js` | State and company type tables |
| `js/parser.js` | All rules, no DOM code |
| `js/app.js` | Screen, buttons, filters, download |
| `tests/parser.test.js` | Tests for the parser |
| `ai-chats/` | AI conversation records |

## 6. Architecture
Data holds facts, the parser makes decisions, the app only displays them. So the parser can be tested without a browser, and a new code needs an edit in one file.

## 7. How input flows
    textarea
      -> splitInput   (lines, commas, semicolons)
      -> normalize    (capital letters, pasted dashes)
      -> detectKind   (CIN, LLPIN, foreign company number, unknown)
      -> parseCin / parseLlpin
      -> checkList    (duplicates and counts)
      -> app.js       (cards, CSV)

## 8. CIN format (21 characters)
| Position | Part |
|---|---|
| 1 | L (listed) or U (unlisted), as encoded in the CIN |
| 2-6 | Industry code, 5 digits |
| 7-8 | State or registrar code |
| 9-12 | Year of incorporation |
| 13-15 | Company type code |
| 16-21 | Registration number |

## 9. LLPIN format
Three letters, a hyphen, four digits (`AAA-1234`), based on real examples in an MCA list. I found no official statement of the rule. It carries no listing, state, year or type, so the page shows "Not in LLPIN".

## 10. Validation decisions
| Status | Meaning |
|---|---|
| Valid | Correct shape and all codes recognised |
| Needs review | Correct shape, but state or company type code is unknown |
| Invalid | Wrong length, shape or characters, or a bad year |

- A format error wins over an unknown code.
- Typos are not silently fixed. Only case, outer spaces, hidden characters and dash style are cleaned.
- Year must be 1850 to the current year. This is a project choice, not an MCA rule.
- A listed private company gets a warning.
- The industry code is only checked for 5 digits, because classification editions differ.
- CSV cells that look like formulas are prefixed with an apostrophe.

## 11. Unknown and less certain codes
**Unknown codes** are not in our table. They may be new or old codes, so we show "Needs review" instead of calling a real company invalid.

**Less certain codes** (TS, OD, UT, LH, PN, DC, UW, MR, ME, WR) come from non-government sources. They are recognised and shown as Valid with a warning. Removing them would flag many recent companies as unknown. In `data.js` they have `confirmed: false`.

## 12. Limitations
- No live MCA lookup, so existence and company status are not checked
- Code tables can go out of date
- The 2000 circular was read as a reposted copy, not an MCA-hosted original
- The circular's example shows a 4-digit registration number. This tool requires 6, as in current CINs
- Foreign company numbers (FCRN) are not checked

## 13. Run locally
Double-click `index.html`.

## 14. Run tests
Node 18 or newer:

    node --test tests/parser.test.js

## 15. Deploy on Vercel
Push to GitHub. In Vercel choose Add New, Project, import the repository, preset "Other", no build command, Deploy.

## 16. Deploy on GitHub Pages
In the repository: Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.

## 17. Future improvements
- Verify the less certain codes against official records
- Live MCA lookup through a backend
- Upload a CSV file as input

## Decided against
- React or build tools: more than a one-page tool needs
- JavaScript modules: they do not load when the file is opened from disk
- One large file: harder to test and explain

## Five-minute video plan
| Time | Show |
|---|---|
| 0:00-0:30 | The problem and the users |
| 0:30-1:45 | Try examples, the three statuses, filters, CSV |
| 1:45-2:45 | data.js, parser.js, app.js and the input flow |
| 2:45-3:30 | Run the tests |
| 3:30-4:30 | How you steered the AI: a claim you checked, a decision you made |
| 4:30-5:00 | Limitations and next steps |

## Sources
- 2000 circular (repost): https://groups.google.com/g/csmysore/c/IJXKiKugJII
- Company types: https://mahades.maharashtra.gov.in/files/survey/Instru_ASI_Sch_1617.pdf
- Telangana AP to TG notice: https://www.mca.gov.in/MinistryV2/noticearchieve.html
- OPC and TZ in real CINs: https://www.startupindia.gov.in/content/dam/invest-india/Templates/public/IMB/imb_decisions/Revised%20Minutes%20of%2074th%20IMB%20Meeting_10.06.2024.pdf
- LLPIN examples: https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2012.pdf
- Newer codes (non-government): https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
