# TectraCMS Backend — Design System Specification (`DESIGN.md`)

**System Name:** TectraCMS Editorial Admin  
**Reference Stitch Project:** `TectraCMS Backend UI Redesign` (`13188441623565697568`)  
**Scope:** All `/newsroom/*` CMS pages (`NewsroomLayout.astro`, Articles List, Quick Edit, Classic Editor, Team & Authors, Categories, Web Stories, Media Library, Ads, Menus, Social, Google Kit, Settings).

---

## 1. Visual Philosophy

- **High-Craft Editorial SaaS:** Calm, high-contrast workspace inspired by modern publishing tools (Linear / Ghost / WordPress Calypso) so editors can focus on Hindi & English journalism without visual clutter.
- **Zero Functional Drift:** Upgrading visual tokens, spacing, elevation, and Dark Mode must never remove, rename, or hide any existing CMS option.
- **Dual-Theme Native:** Every surface, border, input, table row, badge, and modal uses CSS custom properties (`--cms-*`) supporting **Light Mode** (default) and **Dark Mode** (`html[data-cms-theme="dark"]`, persisted in `localStorage` as `tectracms_theme`).

---

## 2. Color Tokens

### Light Mode (Default)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--cms-bg` | `#F8FAFC` | Main workspace canvas |
| `--cms-surface` | `#FFFFFF` | Cards, panels, tables, inputs, topbar |
| `--cms-surface-subtle` | `#F1F5F9` | Table headers, segmented tab tracks, subtle hover |
| `--cms-border` | `#E2E8F0` | Hairline card/table/input borders |
| `--cms-border-strong` | `#CBD5E1` | Hover borders, input borders |
| `--cms-ink` | `#0F172A` | Primary headings & body text |
| `--cms-ink-muted` | `#475569` | Secondary labels & metadata |
| `--cms-ink-subtle` | `#64748B` | Captions, placeholders, timestamps |
| `--cms-accent` | `#4F46E5` | Primary CTA, active focus rings, links |
| `--cms-accent-hover` | `#4338CA` | Primary CTA hover |
| `--cms-accent-soft` | `#EEF2FF` | Soft indigo highlight background |
| `--cms-sidebar-bg` | `#0F172A` | Persistent left navigation rail |
| `--cms-sidebar-hover` | `#1E293B` | Sidebar hover item |
| `--cms-sidebar-active` | `#312E81` | Active nav pill |
| `--cms-sidebar-ink` | `#CBD5E1` | Sidebar link text |

### Dark Mode (`html[data-cms-theme="dark"]`)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--cms-bg` | `#090D16` | Deep slate workspace canvas |
| `--cms-surface` | `#111827` | Cards, panels, tables, inputs, topbar |
| `--cms-surface-subtle` | `#1E293B` | Table headers, segmented tab tracks, Quick Edit drawer |
| `--cms-border` | `#1F2937` | Card & table hairline dividers |
| `--cms-border-strong` | `#334155` | Input & button borders |
| `--cms-ink` | `#F8FAFC` | Primary headings & body text |
| `--cms-ink-muted` | `#CBD5E1` | Secondary labels & metadata |
| `--cms-ink-subtle` | `#94A3B8` | Captions, placeholders, timestamps |
| `--cms-accent` | `#6366F1` | Primary CTA, active focus rings |
| `--cms-accent-hover` | `#818CF8` | Primary CTA hover |
| `--cms-accent-soft` | `rgba(99, 102, 241, 0.16)` | Soft indigo highlight |
| `--cms-sidebar-bg` | `#05080F` | Deepest rail contrast |
| `--cms-sidebar-hover` | `#111827` | Sidebar hover item |
| `--cms-sidebar-active` | `#312E81` | Active nav pill |
| `--cms-sidebar-ink` | `#CBD5E1` | Sidebar link text |

### Semantic Status Badges
- **Published:** Light `#DCFCE7` / `#15803D` | Dark `rgba(34, 197, 94, 0.16)` / `#4ADE80`
- **Pending Review:** Light `#DBEAFE` / `#1D4ED8` | Dark `rgba(59, 130, 246, 0.16)` / `#60A5FA`
- **Draft:** Light `#FEF3C7` / `#92400E` | Dark `rgba(245, 158, 11, 0.16)` / `#FBBF24`
- **Trash / Danger:** Light `#FEE2E2` / `#B91C1C` | Dark `rgba(239, 68, 68, 0.16)` / `#F87171`

---

## 3. Typography & Scale

- **UI & Latin:** `'DM Sans', system-ui, -apple-system, sans-serif`
- **Devanagari / Hindi:** `'Noto Sans Devanagari', 'Mukta', sans-serif`
- **Tabular Numerals:** `font-variant-numeric: tabular-nums` on all KPIs, dates, page counts, and traffic metrics.
- **Scale:**
  - Topbar Page Title: `18px`, `700`
  - Section / Panel Heading: `15px–16px`, `700`
  - Table Title Link: `14.5px`, `600–700`, `line-height: 1.45`
  - Form Labels: `12.5px`, `600`, `--cms-ink-muted`, `margin-bottom: 6px`
  - Inputs / Buttons: `13.5px`, `500–600`

---

## 4. Layout, Radii & Elevation

- **Sidebar Width:** `248px` fixed on desktop (`>= 960px`); off-canvas slide-in drawer on tablet/mobile (`<= 960px`) with backdrop.
- **Topbar:** `60px` sticky header with page title, `+ नई खबर जोड़ें`, **Theme Toggle (`🌙 / ☀️`)**, `लाइव साइट`, and `लॉगआउट`.
- **Border Radii:**
  - Panels / Cards / Tables: `12px` (`--cms-radius-lg`)
  - Inputs / Selects / Buttons / Nav Pills: `8px` (`--cms-radius-md`)
  - Status Pills / Badges: `999px` (`--cms-radius-pill`)
- **Shadows:**
  - Card subtle elevation: `0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03)`
  - Input focus ring: `0 0 0 3px rgba(79, 70, 229, 0.16)`

---

## 5. Responsive Breakpoints

- **`<= 960px`:** Sidebar collapses into slide-over drawer triggered by `☰` in topbar; `4`-column KPI grid becomes `2`-column.
- **`<= 720px`:** Tables stack cleanly into card rows; row actions remain visible without hover; Quick Edit 3-column grid stacks to `1` column; topbar actions wrap cleanly.
