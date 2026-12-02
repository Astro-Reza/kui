# DESIGN.md: Dashboard IO visual system

Status: v1.0, 2026-12-02. Living document; changes are recorded in the changelog.
Source: Figma `WqwbailLITfP3B4TbWuvXe`, page "Main WebApp Design" (components on page "Components"). Values below were read from the Figma variables on 2026-11-30. `design/tokens.json` in the repo will be generated from the same variables and is the single source of truth for code.

## 1. Principles
- One component set, two themes. Dark and Light come from the **Tokens** collection modes; components bind only to semantic tokens, and tokens alias **Primitives**.
- Cyan is the single accent. UNJ green is for the top bar and the login brand panel only.
- Lanyard colors (division identity) appear only as dots, rings and tags.
- Desktop canvas is designed at 1920 × 1080 (analytics pages are taller). `design/tokens.json` keeps the Figma lengths; the token generator multiplies length tokens by `--scale-canvas` (`0.67`) when writing CSS so the shell renders at 67% of those sizes. Narrower layouts are not designed yet.
- Page consistency comes from this design system and shell, not from a third-party Tailwind kit such as shadcn/ui. shadcn/ui would introduce Tailwind utilities that break INV-D1 (token-only CSS).

## 2. Screens and frames

| Section | Screen | Dark frame | Light frame |
|---|---|---|---|
| Shared | Login | `2079:4036` LoginPage | `2079:4080` LoginPage-lgt |
| Admin | Homepage | `2031:3` | `2051:1544` |
| Admin | Projects | `2031:380` | `2051:1602` |
| Admin | Task: Kanban | `2031:574` | `2051:1635` |
| Admin | Task: General list | `2031:757` | `2051:1674` |
| Admin | Volunteers | `2043:726` | `2051:1706` |
| Admin | Analytics | `2044:1199` | `2051:1738` |
| Volunteer | Homepage | `2113:4812` | `2160:6818` |
| Volunteer | Projects | `2113:4870` | `2160:6922` |
| Volunteer | Project Detail | `2123:3639` | `2160:6954` |
| Volunteer | Task | `2113:4903` | `2160:7014` |
| Volunteer | My Progress | `2113:5005` | `2160:7049` |

Shell on every screen: App Header (62 h) → Body = Sidebar (391 w) + Main (fill). The shell locks to the viewport height; Main scrolls, and the Sidebar account profile stays snapped to the bottom of the sidebar. Main padding 20 (Analytics 24). The Open Tabs Dock sits at the bottom of Main and uses Shadow/Dock.

### 2026-11-30 restructuring
- On volunteer Homepage, Project Detail, Task and My Progress, 166 layers sat loose on top of empty frames. They now live inside their frames.
- The placeholder rectangles became named panel frames: `Panel / Next tasks`, `Panel / Open for enrollment`, `Panel / Project header`, `Panel / Task you can take`.
- Inside those panels, children are still absolutely positioned. Rebuilding them with auto layout is a next design objective.
- The volunteer Light section was an untinted copy, so it rendered dark. It is now a clone of the Dark frames with the Tokens collection set to Light.
- Unbound colors, radii and text styles were bound to tokens wherever there was an exact match. What could not be matched is listed in section 9.

## 3. Color tokens (Dark | Light)

### Background
| Token | Dark | Light |
|---|---|---|
| bg/canvas | #2B2B2B | #F4F4F4 |
| bg/surface | #242424 | #FFFFFF |
| bg/header | #1E1E1E | #FFFFFF |
| bg/raised, bg/selected | #2B2B2B | #EBEBEB |
| bg/field | #4C4C4C | #F4F4F4 |
| bg/avatar | #E5E5E5 | #E5E5E5 |
| bg/button-primary / -hover | #00F0FF / #66F6FF | #007A82 / #006369 |
| bg/button-secondary / -hover | #4C4C4C / #5C5C5C | #EBEBEB / #E5E5E5 |
| bg/button-danger / -hover | #E5675F / #EE8A84 | #C23B33 / #A3302A |
| bg/row-hover | #2B2B2B | #FAFAFA |
| bg/row-selected | #00F0FF 8% | #007A82 8% |
| bg/control-checked | #00F0FF | #007A82 |
| bg/topbar | #003D42 | #005D64 |
| bg/canvas-fade | #2B2B2B 0% | #F4F4F4 0% |

### Text
| Token | Dark | Light |
|---|---|---|
| text/primary | #FFFFFF | #1E1E1E |
| text/secondary | #E5E5E5 | #2B2B2B |
| text/subtle | #A3A3A3 | #4C4C4C |
| text/muted | #929292 (neutral/350) | #5C5C5C |
| text/placeholder | #E5E5E5 60% | #5C5C5C |
| text/accent | #00F0FF | #006369 |
| text/on-accent, text/on-danger | #1E1E1E | #FFFFFF |
| text/on-topbar | #FFFFFF | #FFFFFF |
| text/success | #5BBF8A | #1F7A4D |
| text/danger | #EA736B (red/350) | #B8352E (red/650) |

### Icon
| Token | Dark | Light |
|---|---|---|
| icon/strong | #FFFFFF | #1E1E1E |
| icon/default | #E5E5E5 | #4C4C4C |
| icon/line | #A3A3A3 | #5C5C5C |
| icon/muted | #7A7A7A | #7A7A7A |
| icon/subtle | #4C4C4C | #7A7A7A |
| icon/inverse | #242424 | #FFFFFF |
| icon/accent | #00F0FF | #007A82 |
| icon/highlight | #FFDD00 | #A37F00 |
| icon/on-accent | #1E1E1E | #FFFFFF |
| icon/on-topbar | #FFFFFF | #FFFFFF |
| icon/danger, icon/success | #E5675F, #5BBF8A | #C23B33, #1F7A4D |

### Border
| Token | Dark | Light |
|---|---|---|
| border/default | #4C4C4C | #D4D4D4 |
| border/subtle | #2B2B2B | #EBEBEB |
| border/divider | #E5E5E5 | #4C4C4C |
| border/control | #E5E5E5 | #7A7A7A |
| border/hairline | #FFFFFF 8% | #000000 8% |
| border/topbar | #000000 25% | #003D42 |

### Data, division and effects
| Token | Dark | Light |
|---|---|---|
| progress/fill | #FFDD00 | #A37F00 |
| progress/track | #FFFFFF | #EBEBEB |
| chart/accent | #00F0FF | #007A82 |
| chart/neutral-strong | #A3A3A3 | #5C5C5C |
| chart/neutral | #4C4C4C | #7A7A7A |
| chart/track | #2B2B2B | #EBEBEB |
| chart/grid | #FFFFFF 5% | #000000 8% |
| chart/area | #00F0FF 20% | #007A82 12% |
| scrollbar/track / thumb | #242424 / #4C4C4C | #F4F4F4 / #A3A3A3 |
| lanyard/head | #D4B157 | #9A7B25 |
| lanyard/hospitality | #D98E63 | #B8683B |
| lanyard/media | #A08BE0 | #7C64C8 |
| lanyard/admin | #6E9CDB | #3F72B8 |
| effect/shadow | #000000 25% | #000000 10% |
| effect/shadow-card | transparent | #000000 8% |

The lanyard tokens predate the AD/ART. Under the AD/ART, Hospitality is a duty, not a division, so `lanyard/hospitality` identifies Hospitality duty tasks rather than a group of people. Task categories are General, Media & Design and Administration (PRD, resolved Q1). The Administration tab is drawn for review in section 10.

## 4. Typography
Family: **Plus Jakarta Sans** (`font-family-sans`). Text styles carry no color. Use the `Text` component (or `textStyle(...)`) so every page shares the same sizes.

| Role | Styles |
|---|---|
| Page title (visible) | `ui-title` |
| Section label | `label-section` via `SectionHeader` |
| Panel title | `ui-heading` via `PanelHeader` |
| Body copy and table cells | `ui-body`, `ui-body-medium`, `ui-caption`, `ui-caption-medium` |
| Shell nav and dock labels | `body-large` |
| Shell account identity (sidebar and account menu) | `ui-body-medium`, `ui-caption-medium` |
| Display metrics | `ui-display`, `ui-metric`, `display-stat` |

| Style | Weight | Size | Line height |
|---|---|---|---|
| Display/Stat | Bold | 64 | 100% |
| Heading/H2 | Bold | 32 *(raw)* | 100% |
| Heading/H3 | Bold | 20 | 100% |
| Body/Large | Regular | 20 | 100% |
| Body/Medium | Regular | 18 | 100% |
| Label/Section (uppercase headers) | Bold | 16 | 100% |
| Body/Small | ExtraBold *(raw)* | 16 *(raw)* | 100% |
| Caption/Bold, Caption/Regular | Bold, Regular | 13 | 100% |
| Micro/Bold, Micro/Regular | Bold, Regular | 11 | 100% |
| UI/Display | ExtraBold *(raw)* | 40 | 120% |
| UI/Metric | Medium | 28 | 120% |
| UI/Title | SemiBold *(raw)* | 19 *(raw)* | 120% |
| UI/Heading | Medium | 16 | 140% |
| UI/Body, UI/Body Medium | Regular, Medium | 14 | 140% |
| UI/Caption | Regular | 16 *(raw; family raw)* | 140% |
| UI/Caption Medium | Medium | 12 | 140% |

*(raw)* means the value is not bound to a variable. Fixing these comes before Phase 4 (section 9).

## 5. Spacing, radius, borders
- **Spacing**: none 0, 2xs 2, xs 5, sm 8, md 10, lg 15, xl 20, 2xl 25, 3xl 30; grid-1, 2, 3, 4, 5, 6, 8, 10 = 4, 8, 12, 16, 20, 24, 32, 40. The grid scale is preferred for new work.
- **Radius**: inner 4, sm 5, md 7, control 8, lg 10, card 12, full 999.
- **Border width**: default 1, chart 2, focus 2.
- **Component sizes** (code only, `--size-*`): fixed dimensions read from the Figma frames, such as icon 24, control 32, input 44, sidebar 391, dialog 560 and the table column widths. Figma has no variables for them.
- **Canvas scale** (code only, `--scale-canvas`): `0.67`. The token generator scales `fontSize`, `space`, `radius`, `borderWidth`, `size` and `shadow` lengths by this factor when emitting CSS.

## 6. Elevation
- Dark is flat. Surfaces are separated by tone (#242424 on #2B2B2B), and Shadow/Card is transparent.
- Light: white surfaces on #F4F4F4, a hairline border, and **Shadow/Card** (0 1 2 0 and 0 4 12 −2, effect/shadow-card).
- **Shadow/Dock**: 0 −3 15, effect/shadow, used for the Open Tabs Dock.
- **Overlay/Fade to Canvas**: a gradient from bg/canvas-fade to bg/canvas over scrolling lists.

## 7. Motion
There are no motion tokens or prototype transitions in the file. v1 uses no animation. Hover and press are instant state changes. Adding motion tokens (duration and easing) is a next design objective; until then the lint gate bans `transition` and `animation` values outside tokens.

## 8. Components → code

| Figma component (Components page) | Variants | Code component (`src/web/design-system/components`) |
|---|---|---|
| Icon/* (30) | — | `Icon` with a name union |
| Button | Primary, Secondary × Default, Hover, Disabled | `Button` |
| Compact Button | Primary, Secondary, … (9) | `Button size="compact"` |
| Icon Button | Neutral, Danger × Default, Hover | `IconButton` |
| Search Field / Search Input | Sidebar, Toolbar | `SearchField` |
| Text Field | Default, Focus | `TextField` |
| Select | — | `Select` |
| Checkbox | Unchecked, Checked, Indeterminate | `Checkbox` |
| Segment / Segmented Control | Default, Active | `SegmentedControl` |
| Nav Item | Default, Active | `NavItem` (shell) |
| Tab / Tab Bar | Default, Active | `TabBar` |
| Open Tab / Open Tabs Dock | — | `OpenTabsDock` (shell) |
| App Header, Sidebar, User Profile | — | `AppHeader`, `Sidebar`, `UserProfile` (shell). `Sidebar` marks the active Nav Item from the current URL: the entry whose href is the longest match for the path, and Homepage (`/`) only on `/`. Without `entries` it shows the admin navigation from the Sidebar frame: Homepage, Projects, Task, Volunteers, Analytics. Reports is left out until its page exists (10.6), and the search field and notification icon stay out (10.6). |
| Section Header, Panel Header | Section Header: Show Icon, Icon | `SectionHeader` (optional `icon`, 16 px `icon/highlight`), `PanelHeader` |
| Stat Card, Metric Card | Metric: Up, Down, Flat | `StatCard`, `MetricCard` |
| Division Highlight Card | — | `DivisionHighlightCard` |
| Project Card, Project Progress Item | — | `ProjectCard`, `ProjectProgressItem` |
| Task Card | List, Kanban | `TaskCard` |
| Progress Bar, Meter | Meter: Tone × Value (20) | `ProgressBar`, `Meter` |
| Leaderboard Row, Ranked Row, Legend Row | Top/Category; Swatch (7) | `LeaderboardRow`, `RankedRow`, `LegendRow` |
| Avatar, Division Tag | Size × Division; Division (4) | `Avatar`, `DivisionTag` |
| Volunteer Table Header, Volunteer Row, Table Footer, Page Item, Selection Bar | Row: Default, Hover, Selected | `DataTable`, `TableFooter`, `Pagination`, `SelectionBar` |
| Scrollbar | — | CSS only |
| *State / Empty* (added 30 Nov) | Title, Body, Icon, Show Action | `EmptyState` |
| *State / Error* (added 30 Nov) | Title, Body, Show Action | `ErrorState` |
| *Skeleton* (added 30 Nov) | resize to content | `Skeleton`, `SkeletonGroup` |
| *Inline Alert* (added 30 Nov) | Tone: Danger, Info | `InlineAlert` |
| *Dialog Header* (added 30 Nov) | Title | `Dialog` (header part) |
| *Menu Item* (added 30 Nov) | Default, Hover, Selected | `Menu`, `MenuItem` |
| *Focus Ring* (added 30 Nov) | — | CSS `:focus-visible` outline |
| *Enroll Task Row* (added 30 Nov) | Available, Selected, Full, Enrolled, Started | `EnrollTaskRow`, built in the project-enrollment feature, not in the design system |
| Panel container (no Figma component) | Content, Empty, No results, Loading, Error | `Panel` (INV-U1) |
| Charts (Analytics) | not componentized in Figma | not built; the Analytics page thread draws them from tokens. Volunteer breakdown charts use the two AD/ART divisions (Media & Design and Administration) only—fix any four-group Figma frame to match PRD Q11 (D9). |

The shell components live in `src/web/shell`; every other component is exported from `src/web/design-system`. `/design-system` renders every component, variant and state in both modes for review and for the INV-D2 and INV-D3 e2e tests.

Code Connect: the Figma plan does not allow publishing from the MCP server ("MCP publishing is not available on this plan"). Publishing through the Code Connect CLI needs a new dependency and a Figma token, so the table above is the mapping until that is decided.

## 9. Known gaps (flagged for review)
- **Still raw in volunteer screens**:
  - fills #006369 ×20, #D4F1F3 ×9, #D4D4D4 ×5, #2B2B2B ×4, #007A82 ×3, plus single uses of #00F0FF, #A3A3A3, #005D64, #9A7B25 and #D4B157
  - 55 text layers without a text style (sizes 15, 18, 24, 40, 88 and 96 have no matching style)
  - radius 1, 6, 11, 28, 100
  - **Hero cards**: the profile, points and rank cards use teal and yellow gradients with no token. They need `bg/hero-*` and `text/on-hero` tokens, or a decision to restyle them.
  - **Enroll button**: a #D4F1F3 fill with #006369 text. It is not a Button variant; it needs a Compact Button "Tint" variant.
- **Light-mode contrast to check**: the "On Track" chip text and avatar icons in the volunteer Light frames.
- Three stray Inter 36 text layers, one per section.
- Text style drift (section 4).
- Missing states and the undesigned screens that the PRD defines are drawn and approved (section 10). What is still undesigned is listed in 10.6.

## 10. Missing states and dialogs (approved 30 Nov 2026)

REZA approved these on 30 Nov 2026. They live on their own Figma page, **"Missing States · approved"**. The review flags were removed after approval. Every board is drawn once and shown in Dark and Light through the Tokens collection modes. No token, text style or effect style was added. The new local components sit on the Components page in the frame "Additions (approved by REZA, 30 Nov 2026)".

### 10.1 Empty, loading and error
- **Empty**: State / Empty inside the panel. It shows a muted icon on `bg/raised`, a title (UI/Heading, `text/primary`), a body (UI/Body, `text/subtle`) and an optional Secondary Compact Button. The action shows only when the viewer can fix the emptiness: admins get "Create project", "Create task" or "Add volunteer"; volunteers get "Browse projects".
- **No results** (search or filter): the same component with the Search icon and "Clear search", "Clear filters" or "Show all projects".
- **Loading**: Skeleton shapes that follow the content (list rows, table rows, chart bars, stat cards, kanban cards, the profile card). They use `bg/button-secondary` on `bg/surface` or `bg/raised`. No animation, per section 7.
- **Error**: State / Error per panel. It shows an X in a 2 px `icon/danger` ring, "Couldn't load …", a reassurance line, and "Try again", which reloads only that panel. One failing panel never blanks the page.
- Stat rows load and fail as one unit. Completed on time with no finished tasks shows "—" (PRD §6).
- Covered: Admin homepage (top volunteer, ongoing projects, upcoming tasks), Projects (stats, list, recently opened), Tasks (kanban column, list), Volunteers table, Analytics charts. Volunteer homepage (points and ranks, next tasks, my projects, open for enrollment), Projects list, Project Detail (both panels), Task kanban column, My Progress (chart, project goals table).

### 10.2 Login
- **Wrong credentials**: Inline Alert (Danger) above the fields, and both field borders in `icon/danger`. One generic message covers a wrong username, a wrong password and an archived account (INV-S3), so the form never reveals which accounts exist.
- **Rate limited**: Inline Alert (Danger) with "Too many sign-in attempts", and Sign in disabled. Limits follow PRD Q8 (2026-11-30) and flow 1: 5 failed attempts for the same username within 15 minutes lock that username for 15 minutes and show the clock unlock time (not a live countdown); 20 sign-in requests per minute per IP (Firewall).
- **Session expired**: Inline Alert (Info, `icon/accent`) with the username kept and the password focused.
- **Signing in**: Sign in disabled, reading "Signing in…".
- **Keyboard focus**: Focus Ring on Sign in.
- The existing "Forgot Password" link stays as drawn, but password reset is out of scope for v1 (PRD §7). Hide it in the build or design the flow later.

### 10.3 Focus-visible
- The Focus Ring is a 2 px `icon/accent` stroke (`border-width/2`) with 2 px clearance around the control, at `radius/lg`. It uses the same accent as the existing Text Field Focus border. It shows only for keyboard focus (`:focus-visible`), never for mouse or touch.
- Drawn for Button, Compact Button, Icon Button, Search Input, Select, Checkbox, Segment, Nav Item, Tab, Open Tab, Page Item, Menu Item, Task Card (both variants), Project Card and Volunteer Row. Text Field keeps its existing Focus variant.
- Inside menus, segmented controls and tab bars, arrow keys move focus. A focused row or menu item uses its Hover fill plus the ring.

### 10.4 Enrollment, Preparation and withdraw (volunteer)
- The Enroll Task Row has the states Available, Selected (`bg/row-selected`, Primary "Selected" with a check), Full (disabled), Enrolled ("Withdraw") and Started (Withdraw disabled, with "Started, withdraw closed").
- **Preparation tasks still accept enrollment** (REZA, Q3). The row keeps Enroll, and the status reads "Preparation · still open" in `text/accent`.
- **Confirm step**: once a row is Selected, a confirm bar at the bottom of the panel shows the count and points, with "Clear" and "Confirm enrollment".
- **Enroll failed**: an Inline Alert in the panel for the SDD errors `full`, `not_enrollable` and `already_enrolled`.
- **Withdraw**: available while the task is Backlog or Preparation (A2). It opens a confirm dialog with a Danger "Withdraw" button. Re-enrolling is allowed while spots remain (INV-E2 counts only non-withdrawn enrollments).

### 10.5 Administration category and dialogs
- **Administration** is a task category alongside General and Media & Design (REZA, 30 Nov). The Tasks page gets a fourth tab, "Administration", with the same stats, Recently Opened and task list. The Tab Bar component now has the fourth tab, so every Tasks screen on "Main WebApp Design" shows it. In the data model, `Task.category` becomes `general | media_design | administration`.
- **Admin Homepage**: a third task panel, "Administration Tasks", sits next to Upcoming Tasks and Media & Design Tasks (REZA, Q9). It is a copy of the Media & Design panel, and the three panels share the row at 343 px each. This is on "Main WebApp Design", Dark `2031:3` and Light `2051:1544`.
- **Dialogs**: Dialog Header (Heading/H3 and X), body, and a right-aligned footer of Compact Buttons. Each dialog sits on `bg/surface` with a `border/default` stroke, `radius/card` and Shadow/Card, 560 wide (720 for control panels).
  - Admin: Create project, Create task (with Category including Administration), Task control panel (active: status forward only, backlog reason, points), Task control panel (finished: confirm or reject each enrollment in review), Project control panel, Add volunteer (Edit uses the same layout), and Remove volunteer, single and bulk. Remove archives the volunteer (A5).
  - Form field error: the field border turns `icon/danger`, with a UI/Caption Medium `text/danger` message under it.
- **Menus**: `bg/surface`, a `border/default` stroke, `radius/control`, Shadow/Card and Menu Item rows. Drawn: Account (Sign out only, because the theme follows the system), Volunteers Role filter (positions from the AD/ART) and Export (CSV, XLSX, PDF).

### 10.6 Open questions and proposals
- **Tokens proposed, not added**:
  - `border/focus`, today `icon/accent`
  - `bg/skeleton`, today `bg/button-secondary`. In Light, `bg/raised` equals `bg/button-secondary` (#EBEBEB), so skeleton bars inside raised rows are invisible.
- **Contrast** (REZA approved 30 Nov): `text/muted` Dark was #7A7A7A (3.3:1 on `bg/canvas`) and `text/danger` was just under 4.5:1 in both modes. New primitives `neutral/350`, `red/350` and `red/650` carry the AA values in section 3 in both Figma and code. `icon/muted`, `bg/button-danger` and `icon/danger` keep their old primitives. In code, a selected table row shows muted text in `text/subtle`.
- **User Profile notification icon**: left out of code, because notifications are out of scope for v1. The slot takes an optional action instead.
  - `overlay/scrim` for the backdrop behind dialogs. No scrim is drawn yet, because no existing token fits.
- **Rate limit** (closed 2026-12-02, D12): PRD Q8 and flow 1. Five failed username attempts in 15 minutes lock for 15 minutes with a clock unlock time, not a countdown; 20 POSTs per minute per IP on sign-in.
- **Q5**: should Reject exist, and does the volunteer see a reason? Reject is drawn but waits on this answer.
- **Q6**: is the points target one number per project, or set per volunteer? It is drawn as one number.
- **Still undesigned**, because the PRD has no behavior for them yet:
  - Sort and View options, and panel "…" menus
  - Sidebar global search results
  - Notifications (out of scope for v1)
  - The Reports page
  - Edit Profile
  - Password reset (out of scope for v1)
  - Layouts narrower than 1920 px

## Changelog
- 2026-12-02 v1.0: D9 and D12 recorded; Analytics division charts align with PRD Q11; sign-in rate limits reference PRD Q8.
- 2026-12-02 v0.9: runtime canvas scale `0.67`; shell locks to the viewport with the sidebar account profile snapped to the bottom; typography role table for page consistency; shadcn/ui left out because it conflicts with INV-D1.
- 2026-12-01 v0.8: the Sidebar carries the admin navigation from Figma by default, and Homepage is no longer marked active on other pages.
- 2026-12-01 v0.7: the DataTable scroll area is a keyboard-focusable region named after the table caption ("<caption> table", so it never repeats the panel name), so a table wider than its panel can be scrolled from the keyboard.
- 2026-11-30 v0.6: Section Header leading icon (`size/icon-section` 16); the Sidebar takes the active page from the URL.
- 2026-11-30 v0.5: Phase 4 design system. Section 8 maps every component to code, with Code Connect status; component size tokens; grid scale corrected; `text/muted` Dark and `text/danger` raised to AA contrast through new primitives, approved by REZA and applied in Figma.
- 2026-11-30 v0.4: added the Administration Tasks panel to the admin Homepage, Dark and Light (REZA, Q9).
- 2026-11-30 v0.3: REZA approved section 10. Removed the review flags, added the Administration tab to the Tab Bar component, and renamed the Figma page to "Missing States · approved".
- 2026-11-30 v0.2: added section 10, the missing states and dialogs drawn for review on the Figma page "Missing States · for review", and the new components in section 8.
- 2026-11-30 v0.1: first version after restructuring the volunteer section and rebuilding its Light mode.
