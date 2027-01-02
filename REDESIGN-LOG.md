# Bloomdeck redesign | Phase 5 review

Local build on `codex/bloomdeck-shared-layout`. Phase 4 is the baseline. No commit, push, deployment, production data or paid AI calls.

## Review the changes

Open index.html and choose a screen. Drag the divider to compare, or use Before and After for original size. Phone has links to both originals. Open with practice data shows another 1534px view. Some screens are identical because the change is below the fold or in a later step. The 74 views include 17 exercise families, lessons, Career Studio tabs, calendar settings, CRM, reporting and payments. The 370 captures include paired 1534 x 960 and 390 x 960 images plus 74 desktop practice examples. The overview crops three pairs so you can see the labels side by side.

## What changed

- W1. Formatted old punctuation on screen, including search descriptions and simulation names. Existing lesson sources, scenario keys and learner data stay intact. Both build commands check static interface text. A temporary negative test with an em dash correctly failed. User-entered content is preserved.
- W2. Used shorter labels including Not started, Skills shown, What happened, Create object and Run 3 weeks of traffic. Locked skills identify prerequisites. Test payments are described as practice.
- W3. Condensed introductions, empty states and repeated practice instructions. Payment limits are available on demand. The edit targeted the interface. It does not claim a 50% reduction in every passage of instructional text.
- W4. Dates and times use readable 12-hour labels. Calendar, incident, payment and lesson examples keep the intended simulator time. Tested afternoon grouping, date changes and stored offsets.
- W5. Inbox matches the navigation. Portfolio is the main collection. Work samples labels the related Career Studio, Bloomi and Office views. Original stored identifiers stay unchanged.

## QA

- Production build, typecheck, lint, browser bundle secrets check and git diff whitespace check passed. All 2,398 tests passed across 210 files. An earlier run timed out on a privacy subprocess during parallel browser runs. The complete rerun passed unchanged. Vite still reports large chunks above 500 kB. The test environment logs scrollTo and an audio mock warning.
- 74 views x 5 widths (390, 768, 1280, 1534, 1920) x 2 navigation positions x 2 starting states = 1,480 checks. A phone uses More instead of a desktop sidebar. See checks.csv. No page overflow, raw timestamp matches or visible em dashes in the measured main content. All measured titles were 32px. Below 1280px the CRM pipeline scrolls inside its board. Reporting's three-week simulation ran through the UI.
- 148 automated accessibility scans across 390 and 1534px had zero reported violations after contrast, heading and calendar fixes. Verified the viewer controls, PNG dimensions and phone layout.
- The supplied spacing checker reports heuristics, including large gaps at lesson or career section breaks, compact label stacks and an empty association list in CRM, comparisons across separate cards and apparent intersections in sticky or wrapped areas. Reviewed samples including the phone skill drawer, workflow events and radio labels. The drawer text scrolls above the fixed buttons. The hints are counted in checks.csv. This is not a guarantee that all spacing is 8 to 24px or every control has been exercised with a keyboard.

## Review limits

All examples are local. Fresh states include built-in scenario data. Populated runs add fictional examples where supported, including CRM, bookings, inbox, workflow, search, funnel, payments and career data. Read-only lessons, unsolved exercises and the unavailable portfolio item are not artificially completed. Sync and coaching use simulated responses. No real sign-in, external sync, live AI or production deployment was tested. This review covers the screen inventory and selected tabs, not every possible lesson, saved answer, client state or interaction.

## Archived Phase 4 review

# Bloomdeck redesign | Phase 4 review

Local build on `codex/bloomdeck-shared-layout` with Phase 3 as the baseline. Nothing was committed, pushed or published. Phase 5 has not started.

## How to review

Open `index.html` and choose a view. Compare has a draggable divider. Before and After show the full image. Phone shows the new screen, with both phone originals linked below. There are 31 Phase 4 views and 24 Phase 3 follow-up views. The 220 matching captures are 1534 × 960 and 390 × 960. More screenshots adds 38 images of interactions on both screen sizes. All examples use fictional local records.

## Phase 3 follow-up first

- Adjusted panel, form, drawer and table spacing in the practice labs. Grouped stage changes and save controls together in CRM. Separated deal cards at narrower desktop widths. Kept the stage selector and intentional swipe on phones.
- Cleaned up the display of sample account names and punctuation without rewriting stored text. Moved the largest drop above the Reporting details control. Rechecked Calendar, CRM, Workflow, Reporting and Payments.

## Phase 4 changes

| Brief | What to look for |
| --- | --- |
| H1–H4 | Home puts the next lesson and session builder together. The hero has a progress ring, illustration and one next step. Clock choices share a control. Three cards below line up the client, review and upcoming work. |
| G1–G5 | Campaign starts with the path picker on the right. The current stop opens first. Other stops show progress and status. Task names, times, redundant labels, empty counts and the seven path choices were revised. |
| K1–K4 | Five Career Studio groups keep the old destinations. Pair settings use a gear. The partner prompt appears on the unpaired Dashboard and links to sign-in. The dashboard has aligned tasks, even padding and six activity tiles. |
| K5–K7 | Bloomi has a separate chat column. Day plan keeps the checklist and pair progress together. Four order examples are easier to compare. Six distinct month cards use a fixed week column. |
| K8–K11 | Win clients has a weekday strip, four pricing examples and a full-width calculator. Results uses activity tiles. Practice has illustrated headers and lettered choices. Office aligns checkboxes and puts Save in the footer. |
| M1–M5 | Ten illustrated areas have progress rings. On wide screens they form two rows. Picking an area opens skills below its row. The drawer groups badges, evidence and next steps. |
| R1–R3 | The reader highlights the current section, tracks progress, and pairs the text with a diagram, terms and a prompt. Practice cards show type, time, difficulty and an action. The guide follows the current section and uses a general flow where no topic-specific map exists. |
| Q1 | Search shows category counts, suggested terms and filters. Recent searches are kept for the current visit only. |
| U1 | Funnel Lab starts with three visual templates. The toolbar appears once a draft exists. Connect the relevant form, calendar or checkout before saving. |
| I1 | Conversations shows contacts, thread history and contact details. Incoming and outgoing messages use different bubbles. If the simulator skips an outgoing text because there is no phone number, the inbox explains why and keeps the draft available for email. |
| E1–E2 | Incident cards share an account heading and show the problem type, status and a short story. Where a difficulty rating is unavailable the card shows the number of checks. The detail view keeps the evidence and checklist close to the story. |
| Z1–Z4 | Clients and Projects have separate views with search and industry filters. Client cards open facts, projects and a notes timeline. Project stages show status and keep locked work collapsed. |
| PF1, PG1, SY1 | Portfolio shows three sample outlines and one start action. Playground pairs scenario cards with a feature table. Settings groups account links, devices, keys, backup, restore and private media. Revoked devices start collapsed. |

## What was verified

- Local Chromium checks covered the 31 Phase 4 views at 390, 768, 1280 and 1534px. No page-level horizontal overflow appeared in those checks. The gallery was tested for dimensions, navigation, comparison slider, phone mode and links.
- Checked session building, placement, reading progress, practice, glossary, recent searches, projects, starting a funnel, two-way messages, retry by email, device grouping, coaching tabs, order examples and pricing. The extra screenshots show the states reached.
- The spacing checker still flags some controls in separate cards, measurements across intervening disclosures or diagrams, and content behind sticky or collapsed regions. No visible collision was found in the inspected examples. These flags are not a claim that every gap or every state passes a pixel-level audit.
- The automated suite initially hit time limits under heavy parallel load. The full rerun with the original time limits passed all 2,393 tests in 209 files before the final inbox change. The final run after the draft fix passed all 2,394 tests across 209 files in one run, including the new skipped-message test.
- Type checking, lint, build, browser bundle provider check and Git whitespace checks passed. The build still warns about some minified chunks over 500 kB before transfer compression.

## Review boundary

Live accounts, paid AI, real messages, actual partner invitations and live sync were not exercised. The partner link opens the existing account flow. It does not send an invitation. No production data was used. Phase 5 still owns the full wording, contrast, keyboard and screen matrix, including 1920px and every sidebar and data combination.

## Archived Phase 3 review

# Bloomdeck redesign | Phase 3 review

Local build on `codex/bloomdeck-shared-layout`. Phase 2 is the baseline. These are design changes to the five practice labs. Nothing was released, synced to live accounts or committed. Phase 4 is waiting for review.

Open `index.html` to switch among 24 matching views, slide between the two desktop screenshots, or inspect original images. Desktop captures are 1534 × 960. The phone links show both versions at 390 × 960. The separate proof folder shows fictional test records during practice tasks.

## Fixes and checks

| ID | Result |
| --- | --- |
| D1–D2 | Done. The header holds the account, simulator time and appointment count. Seven equal days fit together at desktop widths. A narrow screen uses a day picker. |
| D3 | Done. Openings and appointments are in time order, grouped by morning and afternoon. The host is shown once for a single host. Colored bookings and open times share arrow navigation. Desktop times have a 30px minimum and touch targets grow to 44px. |
| D4–D5 | Done. A 400px desktop panel opens one configuration group at a time. Each day has a switch and compact hours. Additional windows and removal still work. |
| D6 | Done. Picking a time brings the booking step to the top of the adjacent panel. The reschedule path still uses the selected appointment. |
| X1–X3 | Done. Search and New contact share a row. Reach icons, names and tags stay in the contact table. New contacts and records use an overlay drawer up to 440px wide. Do not disturb has a separate status line. |
| X4 | Done. All six sample stages, counts and totals fit on desktop. Opportunity cards show a person, value and age. A small screen offers stage buttons and a swipe between whole stages. |
| X5 | Done. Fields and pipelines have their own cards. Drag stages or use the arrow buttons. Bulk text editing and checks for deals that need a new stage remain available. |
| X6 | Done. Companies, object definitions and smart lists pair saved items with forms. Rules start with “Include contacts where” and keep field, comparison, type and value together. |
| WF1–WF2 | Done. The light canvas centers the flow. Filter the action groups, click the row to add, or open separate help. Actions available only in HighLevel have a badge. |
| WF3–WF4 | Done. The right panel switches between Test and What happened, with automatic playback after a run. Messages wrap. The test panel includes situation shortcuts, a booking heading, date and time, and an aligned reply action. |
| O1–O2 | Done. The funnel shows reached counts and losses, marks the biggest loss, and keeps the table under Show as table. The bars represent the order of stages. Use the counts and actual percentages for magnitude. Numeric cells are right aligned. |
| O3–O5 | Done. Ten metrics fit in two rows on desktop. Details opens the calculation and evidence together. Source counts have bars. Speed and Attendance have separate headings, with the mean explanation under Speed. |
| J1–J3 | Done. The Payments header and empty states are compact. Four connected steps show progress. The catalog and offers put saved items beside the forms. The ledger shows an empty state or the actual event trail. |
| A1–A2, B4, F5 | Applied to the controls these labs support. Reset is behind the three dots with confirmation. Record keys are suggested from names or generated for unnamed events, with manual overrides under Advanced. Editable items include products, links, companies, lists, object definitions and records. A saved price stays fixed by the simulator. Enter USD in dollars and cents. The engine still receives integer cents. |

## Verification

- Used isolated local browser profiles and synthetic accounts. No real payment, email, AI call or change to production was part of the checks.
- Verified a $25.35 checkout, product rename without duplication, payment link, all four completion marks and the amount after reloading the ledger. Created a contact, closed a drawer with Escape, reordered stages, edited a company and saved a smart list. Booked a time, canceled a reset, ran a workflow and opened a metric’s evidence.
- The Calendar, CRM, Workflow and Reporting browser probes passed. They cover booking changes and keyboard controls, CRM offline persistence and reset, workflow execution and replay including reduced motion, and reporting calculations and evidence. Updated the probes for the new menu, text, light canvas, responsive columns and schedule-first tab order.
- Captured the 24 views at 390, 768, 1280, 1534 and 1920px. The sidebar was expanded at 768, 1280 and 1920 and collapsed at 1534. No document overflow at any width. The 1534px checker went from eight horizontal scroll warnings to zero and one clipped preview to zero. All 96 comparison images, gallery navigation, slider modes and phone dimensions were checked.
- The checker still flags adjoining panel borders and table rows as zero gaps, and skips the visible disclosure controls when measuring some gaps. It also reports a CRM punctuation mark and compares independent deal cards of different heights at 1280px. Below desktop width the pipeline is intentionally swipeable, with a stage selector. These are recorded for review. No claim of a site-wide or live audit.
- Build, browser bundle provider check, type checking, lint and Git whitespace checks passed. All 2,389 automated tests across 209 files passed including reruns. The final full run had 10 failures in five files. The one-worker rerun passed 32 of their 33 tests. The remaining privacy test hit its five-second subprocess limit and then passed unmodified in its own two-test file. The final full run was not a single clean pass.

## Archived Phase 2 review

# Bloomdeck redesign | Phase 2 review

The baseline for this review is the local Phase 1 build. The new work stays on `codex/bloomdeck-shared-layout`. No publication, live data changes, commits or pushes. Phase 3 has not started.

## What to look at

Open [the local gallery](index.html) and use Compare to slide between the two versions. Payments shows the new field sizes. Skill Map shows the ten color choices. CRM shows the initials, tags and pipeline stages. Workflow shows the step colors. See [the expanded sidebar](expanded.png) for its group labels.

The gallery contains 74 pairs of desktop viewports at 1534 × 960. Every before image matches the original Phase 1 after image byte for byte. The Phone tab covers the same 74 views at 390 × 960. Three extra Workflow tabs are available in the mobile folder. Samples use local practice records. The sync error and unavailable portfolio and voice states are intentional. No live data, provider calls or payment processors were used.

## Changes

| ID | Result |
| --- | --- |
| F4 | Updated before the color work at the owner's request. Numeric and time fields have a 160px limit, dates and phone numbers 240px, and standard names and emails up to 480px. Long answers still use the available space. Desktop Payments pairs related forms and places short fields in columns. Small containers stack them. CRM search, global search and file controls have their own width limits. |
| Area colors, V1 | Added shared color choices for page headers, navigation, tabs, empty state art and form accents. Desktop headers have a 48px tile, original SVG artwork and compact account facts where available. All 74 measured desktop bands are 96–120px tall. Small screens hide the right-side drawing and let the text grow. |
| P2 | Tinted the rail by destination. Added Learn, Practice labs, Client work and Tools in expanded mode. The longer group names distinguish them from the Practice exercise label and the Clients link. |
| Status, V2 | Updated shared status and mastery badges with visible words, symbols and distinct fills. Kept reduced motion, off-screen animation and focus behavior. Updated step, form, refresh and information icons. Page-specific actions and toolbars remain in their later phases. |
| C1 | Shared stage colors across CRM, Reporting and Win clients. Unknown stages use slate. |
| C2 | One step-to-icon and color mapping serves the workflow canvas and step list. The canvas layout itself remains pending. |
| C3, C4 | Stable named colors for tags and initials. Applied to contact lists, CRM details, pipeline cards, client directory, conversation and incident views. Native option menus remain text only. |
| C5, C6 | Kept body text dark. Replaced the rainbow territory fills with ten individual colors and matching icons. Retained selection, focus and the visible Showing label. Kept the Home hero, Office character and Bloomi artwork. |
| V3, V4 | Added original header artwork and extended shared illustrated empty states, including Conversations, Funnel, Reporting and the Workflow timeline. Further page-specific actions and charts are deferred. |

## Verification

- Payments was checked at 320, 390, 640, 768, 1024, 1280, 1534 and 1920px under both sidebar preferences. At 1534px with the rail collapsed the product name measured 314.75px and the amount measured 160px. A sample product and a 2500-cent price survived a reload and displayed as $25.00. See [the measurements](payments-checks.txt).
- The browser checker found no document-level horizontal overflow, blank paragraph or list, or unstyled dropdown in the captured after views. All 74 gallery entries, image dimensions, switchable modes and navigation were checked. The mobile cut-off count fell from 10 to 4 across 77 views.
- [Raw checker findings](checker.json) include repeated tabs. Desktop counts are unchanged from Phase 1. The checker still reports 36 adjacent boxes, 7 large gaps, 7 overlaps and 2 uneven rows, including control hit areas, panel edges, collapsed sections and Skill Map card heights. These counts are separate from automated test failures.
- Known remaining layout issues include seven internal scroll warnings across Calendar and CRM, and a shortened Workflow node preview. The latter repeats on four mobile views. These are scheduled for Phase 3. The wording pass, page-specific charts and complete data and viewport matrix are later work.
- Identifier fields and cents entry retain the existing simulator contract. This review covers field sizing. It does not implement F5 or change grading or stored records.
- Final suite passed all 2,381 tests in 208 files. Type checking, lint, formatting for changed files, production build, browser bundle secret check and Git whitespace check passed. Earlier checks identified a lost keyboard focus style, live icon animation placement and an ambiguous group label. All were corrected without changing the original tests.

Stopped for approval before Phase 3.

---

## Archived Phase 1 review

The following section describes the earlier review and its separate Phase 1 folder. The Phase 2 update above supersedes its deferred color work.

# Bloomdeck redesign | Phase 1

Local review on `codex/bloomdeck-shared-layout`, based on `2662cde`. No commit, push, production changes or Phase 2 work. The images use a simulated learner and local practice data.

## Review

Open `index.html` in the review folder. Choose a screen, then drag the Compare divider or switch between Before, After and Phone. Original PNGs are in `before/`, `after/` and `mobile/`. The first two folders contain 74 matching 1534 × 960 views. The third has 77 views at 390 × 960, including three phone-only Workflow states. These capture the viewport. The gallery lists the 74 matched cases.

The desktop set covers 44 screen cases plus 30 tab states, including 17 exercise families, lesson examples, detail screens, the unavailable item and unknown address. Test data deliberately leaves sync offline and voice calls disabled. A sync failure in the sample reflects the fixture. Live data, developer-only screens, every possible drawer and the full Phase 5 matrix were outside this review.

## Shared layout

| ID | Status | Change and evidence |
| --- | --- | --- |
| L1 | Done | One fluid layout, capped at 1440px, with 32/24/16px gutters. The desktop reading area grew from 1088px to 1391px with the collapsed rail and reserved scrollbar. |
| L2 | Done | Stable scrollbar space. All 74 desktop titles start at x96, y48. All 77 phone titles start at x16, y76. |
| T1 | Done for interface intros | Shortened page introductions and removed the narrow measure. The longer campaign description remains available under About this path. Lesson material stays in the reading area. |
| T2 | Done for shared components | Cards, field descriptions, notices and empty states can use their available width. |
| T3 | Done for Phase 1 | Lesson reading width stays at 760px. The accompanying lesson panel belongs to Phase 4. |
| T4 | Done for shared text rules | Pretty paragraph wrapping, balanced headings and no automatic heading hyphenation. A browser may still leave a short last line at some widths. |
| S1 | Done | Reset browser block margins so the layout controls spacing. |
| S2 | Done for shared parts | Applied the spacing scale to common stacks, headers, forms and rows. |
| S3 | Shared spacing done, review notes below | Separated neighboring controls and text. The checker still reports adjoining boxes, including padded and divided sections. |
| S4 | Done for shared parts | Removed stacked margins and excessive gaps. Reviewed all seven remaining desktop long-gap reports. |
| S5 | Done in captured views | Empty paragraph and list findings fell from 27 to zero. |
| S6 | Done | Field help sits 4px from its control. |
| TY1 and type table | Done for shared styles | Bricolage Grotesque headings and Inter body copy, darker secondary text and consistent type sizes. All recorded titles measure 32px. |

## Controls

| ID or component | Phase 1 status |
| --- | --- |
| PageHeader | Done. Shared title and optional intro across the captured routes. |
| B1, B3 · Button | Done for shared controls. 36px default, 28px small, 44px large and larger touch targets. Main form actions fit their text. Kept the old ghost name as an alias for quiet styling. |
| F1 · Select | Done for shared dropdowns. One field treatment and chevron. The checker found zero raw dropdowns, down from 11. Calendar layout is still due in Phase 3. |
| F2 · Input and Textarea | Shared field styling, labels, hints and error associations implemented. Dedicated input types and simulator controls keep their behavior. |
| N1, N2 · Tabs | Shared underlined page tabs and segmented switches implemented. No desktop tab row was flagged for sideways scroll in the 1534px set. |
| Badge | Shared badge base implemented. Status colors are reserved for Phase 2. |
| V4 · EmptyState | Shared illustration, message and optional action implemented. Page-specific empty views and actions remain part of the individual page reviews. |

## Checks and exceptions

- 2,369 tests passed in 206 files, including the new shared component tests. Two form submit regressions found during migration were fixed before the passing run. The final spacing tweaks were CSS only.
- Type check, lint, production web build and Git whitespace check passed. The gallery check confirmed image dimensions, four viewing modes, navigation and no gallery overflow at desktop and phone widths.
- The supplied browser checker ran on each captured view. See `checker.json` for unfiltered findings. Counts are occurrences across views, including repeat tabs. No captured after view overflowed the document width. Some inner panels still scroll.

| Desktop checker | Before | After |
| --- | ---: | ---: |
| No gap | 167 | 36 |
| Big gap | 51 | 7 |
| Overlap | 10 | 7 |
| Raw dropdown | 11 | 0 |
| Row not level | 25 | 2 |
| Empty element | 27 | 0 |
| Sideways scroll | 13 | 7 |
| Cut off | 9 | 1 |
| Em dash | 48 | 47 |

The seven desktop large-gap warnings include visible collapsed section summaries that the checker skips. Overlap reports include invisible radio targets over their labels and closed disclosure content. Remaining zero-gap reports include padded sections, header edges and divided rows. These are preserved in the report so they can be inspected individually.

The two uneven-row reports involve Skill Map cards. Six Calendar views and the CRM pipeline still have internal scrolling. Workflow still shortens a node label. Phone checks include 10 cut-off warnings, including CRM tags and Workflow text. These need page-specific follow-up. The wording pass is still pending.

## Held for later phases

- Phase 2 color and icon work remains untouched. C1–C6, V1–V3 and V5 are outside this shared layout pass.
- Page reviews in Phases 3 and 4 cover L3–L5, A1–A2, B2, B4–B7, F3–F5 and the remaining page-specific control work. P1–P2, H1–H4, G1–G5, K1–K11, M1–M5, R1–R3, Q1, WF1–WF4, X1–X6, U1, D1–D6, I1, O1–O5, J1–J3, E1–E2, Z1–Z4, PF1, PG1 and SY1 have no page-level sign-off yet.
- Phase 5 covers W1–W5 and the five-width check with both sidebar states and empty and full data.

Stopped for visual review before Phase 2.
