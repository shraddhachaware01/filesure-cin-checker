# Prompt sequence — FileSure CIN Checker

Prompt sequence for building the FileSure CIN Checker, prepared 31 December 2026. This is a prompt list, not the original AI chat transcript. The AI-use summary is in ai-use-summary.md.

## Prompt 0 — Requirement analysis

I have received a software development assignment from FileSure. I need to build a CIN and LLPIN Checker web application.

Before writing code, act as a senior software engineer and business analyst. Help me understand the assignment from scratch.

Explain:

1. What problem are we solving?
2. Who are the target users?
3. What are CIN and LLPIN?
4. What must the application do?
5. What information can be extracted from a CIN?
6. What information cannot be extracted from an LLPIN?
7. Functional and non-functional requirements.
8. Edge cases and technical restrictions.
9. Expected deliverables and evaluation criteria. Create a clear Software Requirements Specification (SRS). Do not write code yet. Explain in beginner-friendly English and identify anything requiring research.

## Prompt 1 — Technical research

Act as a corporate identification number research specialist.

I am building a CIN and LLPIN validation application for Indian companies and LLPs. Research the technical formats using reliable official sources, especially MCA and government documentation.

Explain:

1. Complete CIN structure and every segment.
2. Listing status codes.
3. Industry code.
4. State and registrar codes.
5. Incorporation year.
6. Company type codes.
7. Registration number.
8. LLPIN structure and what information it contains.
9. Historical and newer codes.
10. Known exceptions and uncertainties. For every rule, provide the source, say whether it is officially confirmed, and distinguish format validation from company-record verification. Never invent missing codes. Create a research document separating confirmed rules, uncertain rules and assumptions that must not be made. Do not write code yet.

## Prompt 2 — Architecture design

Act as a senior JavaScript software architect.

I want a CIN and LLPIN Checker using HTML5, CSS3, vanilla JavaScript and Node.js built-in testing. No React, backend, database, external API, API key or build tools.

Proposed structure: filesure-cin-checker/ index.html css/styles.css js/data.js js/parser.js js/app.js tests/parser.test.js ai-chats/ README.md

Explain:

1. Responsibility of every file.
2. How files communicate.
3. Complete data flow.
4. How parser.js stays independent of the DOM.
5. Validation function organisation.
6. Reference data management.
7. Error and duplicate handling.
8. Handling 500+ identifiers.
9. Security and performance considerations. Provide an architecture diagram using Mermaid. Do not generate code yet.

## Prompt 3 — UI/UX design

Act as a senior UI/UX designer specialising in fintech and business SaaS products.

Design FileSure CIN Checker for CAs, lawyers, business owners and compliance professionals. Use HTML, CSS and vanilla JavaScript.

Requirements:

- Professional, trustworthy appearance.
- Clean typography and spacing.
- Light neutral background and one accent colour.
- Responsive mobile and desktop layouts.
- Large bulk-input textarea.
- Check, Clear and Try Examples buttons.
- Live statistics.
- Results table or cards.
- Valid, Invalid and Needs Review badges.
- Search and filters.
- Copy Results and Download CSV.
- CIN visual breakdown.
- Empty and error states.
- Visible format-check disclaimer. First explain the layout section by section and provide a text wireframe. Do not generate application code until the layout is approved.

## Prompt 4 — Folder and project setup

Help me set up FileSure CIN Checker from an empty folder.

Use: filesure-cin-checker/ index.html css/styles.css js/data.js js/parser.js js/app.js tests/parser.test.js ai-chats/README.md README.md

Explain how to create folders and files using VS Code and terminal commands. Keep parser, data and UI responsibilities separate. Explain how to load JavaScript in the correct order using ordinary script tags, not ES modules.

Keep it compatible with direct browser execution and static hosting.

## Prompt 5 — Reference data layer

Develop js/data.js for FileSure CIN Checker.

It should contain:

1. Verified Indian state and registrar codes.
2. Verified company type codes.
3. Relevant industry code information if reliable.
4. Source references.
5. Confidence indicators for uncertain mappings. Do not invent codes or mark uncertain codes as officially confirmed. Keep data separate from validation functions. Make the structure maintainable. Distinguish confirmed, unconfirmed and unknown codes. Return the complete file and explain how parser.js consumes it.

## Prompt 6 — Parser development

Develop js/parser.js. It must contain pure parsing and validation functions only, with no DOM manipulation.

Implement:

- splitInput()
- normalizeIdentifier()
- detectIdentifierType()
- parseCIN()
- parseLLPIN()
- validateCINLength()
- validateListingCode()
- validateIndustryCode()
- validateStateCode()
- validateIncorporationYear()
- validateCompanyType()
- validateRegistrationNumber()
- checkDuplicates()
- parseBulkInput() Requirements:
- CIN follows the researched 21-character structure.
- LLPIN is handled separately.
- Handle lowercase, leading/trailing spaces, blank lines, commas and semicolons.
- Detect duplicates without removing them.
- Return exact error messages.
- Distinguish Valid, Needs Review and Invalid.
- Never invent information or claim MCA existence verification.
- Handle large input lists efficiently. Return a consistent result object for every identifier. Explain each function and design decision. Provide the complete parser.js.

## Prompt 7 — Automated tests

Create tests/parser.test.js using only Node.js built-in node:test and node:assert/strict.

Write at least 36 meaningful test cases covering:

- Valid CIN and LLPIN.
- Wrong lengths and malformed formats.
- Invalid listing and industry formats.
- Unknown state and company type codes.
- Invalid, future and pre-1850 years.
- Invalid registration number.
- Lowercase and whitespace.
- Blank and empty input.
- Duplicate CIN and LLPIN.
- Mixed identifiers.
- Comma and semicolon separators.
- 500+ entries.
- Multiple simultaneous errors.
- Unknown identifier type. For each test explain what is tested, expected output and why it matters. Provide the complete test file. Tell me how to run: node --test tests/parser.test.js Do not claim tests pass unless you have actually executed them.

## Prompt 8 — HTML

Develop index.html for FileSure CIN Checker using semantic HTML5.

Include:

- Professional header and title.
- Bulk input textarea.
- Check, Clear and Try Examples buttons.
- Live statistics.
- Search input.
- All, Valid, Needs Review and Invalid filters.
- Results section.
- Copy Results and Download CSV buttons.
- Empty state and visible format-check disclaimer. Use accessible labels, unique IDs and responsive structure. Link css/styles.css. Load js/data.js, js/parser.js and js/app.js in the correct order using ordinary script tags. Do not put business logic in HTML. Return the complete file and explain the structure.

## Prompt 9 — CSS

Develop css/styles.css for FileSure CIN Checker.

Create a professional fintech SaaS interface for CAs and compliance professionals. Use responsive, mobile-first CSS, clean typography, consistent spacing, one accent colour, professional buttons, statistics cards, results table/cards, status badges, CIN breakdown, empty/error states and accessible focus states.

Avoid excessive animation, heavy gradients and cartoon illustrations. Return the complete CSS file and explain important styling decisions.

## Prompt 10 — Frontend logic

Develop js/app.js. The parser is already separate in parser.js. This file handles UI functionality only.

Implement:

1. Read textarea input and call parseBulkInput().
2. Render results.
3. Update total, valid, needs-review, invalid and duplicate counts.
4. Check, Clear and Try Examples.
5. Search and status filters.
6. Copy Results and Download CSV.
7. CIN visual breakdown and LLPIN limitations.
8. Exact validation reasons and duplicate indicators.
9. Efficient handling of 500+ identifiers.
10. Show first 100 results with Show More if appropriate.

Security:

- Do not insert user input with unsafe innerHTML.
- Prefer textContent and safe DOM methods.
- Prevent CSV formula injection.
- Handle special characters correctly. Return the complete file and explain each feature and how files communicate.

## Prompt 11 — Integration and QA

Act as a senior QA engineer and review the complete FileSure CIN Checker project.

Check HTML, CSS responsiveness, script loading order, data mappings, CIN and LLPIN validation, errors, duplicates, search, filters, statistics, copy, CSV, empty input, lowercase, spaces, separators, 500+ identifiers, console errors, security and accessibility.

Identify bugs before changing code. For every bug explain the file, root cause, correction and verification method. Do not rewrite working files unnecessarily. Create a final checklist and report which tests have actually been executed.

## Prompt 12 — README documentation

Create a professional README.md for FileSure CIN Checker.

Include project overview, problem statement, target users, features, technology stack, folder structure, architecture, input-to-output data flow, CIN and LLPIN structures, validation rules, Valid/Needs Review/Invalid definitions, error handling, duplicate detection, testing, local setup, running tests, deployment, limitations, security, future improvements and sources.

Explain architecture in beginner-friendly English. Clearly distinguish local format checking from MCA record verification. Do not claim functionality that has not been implemented or tested.

## Prompt 13 — AI chat documentation

Prepare ai-chats/README.md for the FileSure CIN Checker internship submission.

Explain why AI conversation records are included, how to export actual AI conversations, convert exports to Markdown, organise files chronologically, preserve prompts and responses, include shareable links where available, and avoid fabricated records.

Suggest filenames: 01-requirements-and-research.md 02-architecture.md 03-parser-development.md 04-testing.md 05-frontend-development.md 06-debugging.md 07-deployment.md

Do not generate fake conversation histories. Actual exports will be added separately.

## Prompt 14 — GitHub publishing

Guide me through publishing FileSure CIN Checker to a public GitHub repository. I am a Git and GitHub beginner.

Explain creating the repository, making it public, connecting the local project, git init, .gitignore, git add, commit, branch naming, remote setup, push and verifying every required file online.

Explain every command in simple English. Help resolve remote already exists, authentication failure, non-fast-forward rejection, wrong branch and missing files. Do not overwrite existing history without explaining consequences.

## Prompt 15 — Deployment

Help me deploy FileSure CIN Checker, built with HTML, CSS and vanilla JavaScript.

Explain GitHub Pages:

1. Enable Pages in repository settings.
2. Select main branch and root folder.
3. Wait for deployment.
4. Identify the live URL.
5. Fix incorrect asset paths.
6. Test the live app and mobile layout.
7. Verify all features.
8. Update the live site after pushing commits. Also explain Vercel deployment:
- Import GitHub repository.
- Framework preset: Other.
- Build command: empty.
- Output directory: root directory. Do not assume deployment succeeded. Give verification steps.
