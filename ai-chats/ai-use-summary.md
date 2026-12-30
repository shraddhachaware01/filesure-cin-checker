# How I used AI — FileSure CIN Checker

Tool used: Claude (project building), with Muse used to check the final zip.
Date: 28 December 2026

## The task
Build a web page where a user pastes many CINs/LLPINs, one per line, and each
one shows valid / not valid with the exact reason, Company or LLP, listed or
unlisted, state, year of incorporation and company type. Example CIN
L17110MH1973PLC019786, example LLPIN AAA-1234. AI tools were allowed and the
full AI chat had to be submitted with the project.

## Decisions I made, in order
1. Build step by step with Claude instead of asking for the whole project in
   one shot, so I could steer and explain every part.
2. Plain HTML, CSS and JavaScript only. No React, no backend, no API key, no
   build step, so the page is easy to deploy and explain live.
3. Split the code into files with one job each: index.html, css/styles.css,
   js/data.js (code tables), js/parser.js (all rules), js/app.js (screen),
   tests/parser.test.js, README.md and ai-chats/.
4. Unknown code with correct shape = "Needs review", not "Invalid".
   Valid = correct shape and all codes recognised. Needs review = correct
   shape but the state or company type code is unknown, shown as
   "Format OK. Unknown code: XX". Invalid = wrong shape, length or year.
5. The tool checks format only. It does not claim the company exists in MCA
   records, and the page and README say this clearly.
6. Deliver as filesure-cin-checker.zip with the complete project, the file
   list, the test command and result, and run instructions. No fake live,
   GitHub or AI-chat links inside the zip.

## Corrections and checks
- The first zip had an empty ai-chats folder with only instructions. This
  summary file was added so the AI-use record is inside the project.
- The zip was checked before submission: 8 project files present, no
  localhost links, no API keys or passwords, and the tests were run again.

## Final files
These are the files currently in the GitHub repository:
- index.html
- css/styles.css
- js/data.js
- js/parser.js
- js/app.js
- tests/parser.test.js
- README.md
- ai-chats/README.md
- ai-chats/ai-use-summary.md (this file)

No full-chat file is in the repository yet. This summary is not the full chat.

## Tests
Command: node --test tests/parser.test.js
Result: 36 tests, 36 pass, 0 fail.

Full chat link: not added yet. The full, unedited AI chat share link (and the full chat as Markdown in ai-chats/) is still to be added by Shraddha before submission.

## My personal check

I checked the live link and tests myself before submission.
The live page opened correctly and the tests passed.


