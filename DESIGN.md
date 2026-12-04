# TalentBridge — Design System & Style Reference (`DESIGN.md`)

*Unified Monochrome Obsidian, Crisp White & Apple-inspired Liquid Glass template across all public pages and Candidate, Company, and Admin workspaces.*

---

## 1. Tokens — Colors (Monochrome Obsidian & Liquid Glass)

### Dark Mode (Signature Default)
| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `--bg-canvas` | `#050608` | Deep obsidian canvas |
| **Elevated Glass Surface** | `--bg-surface` | `rgba(17, 20, 27, 0.72)` | Frosted liquid-glass cards, panels, modals |
| **Subtle Surface / Input** | `--bg-subtle` | `rgba(255, 255, 255, 0.05)` | Nested glass tiles, inputs, filter tracks |
| **Primary Accent (Crisp White)** | `--color-primary` | `#FFFFFF` | Primary CTAs, active segmented pills, Tubelight lamp glow |
| **Primary Hover** | `--color-primary-hover` | `#E4E4E7` | Hover state for primary buttons |
| **On Primary** | `--color-primary-fg` | `#09090B` | Deep charcoal ink on crisp white CTAs |
| **Text Primary** | `--text-primary` | `#F4F4F5` | Display headlines & primary copy |
| **Text Secondary** | `--text-secondary` | `#A1A1AA` | Descriptions, metadata |
| **Text Muted** | `--text-muted` | `#71717A` | Timestamps, placeholders |
| **Glass Border** | `--border-subtle` | `rgba(255, 255, 255, 0.13)` | Specular hairline edge |

### Light Mode (Crisp Alabaster & Frosted Glass)
| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `--bg-canvas` | `#F3F4F6` | Soft cool alabaster canvas |
| **Elevated Glass Surface** | `--bg-surface` | `rgba(255, 255, 255, 0.78)` | Frosted white liquid-glass cards |
| **Subtle Surface / Input** | `--bg-subtle` | `rgba(15, 23, 42, 0.04)` | Inputs & nested containers |
| **Primary Accent (Obsidian Ink)** | `--color-primary` | `#09090B` | Primary CTAs, active Tubelight indicator |
| **Primary Hover** | `--color-primary-hover` | `#27272A` | Hover CTA state |
| **On Primary** | `--color-primary-fg` | `#FFFFFF` | White label on dark CTA |
| **Text Primary** | `--text-primary` | `#09090B` | Headlines & body |
| **Text Secondary** | `--text-secondary` | `#52525B` | Secondary descriptions |
| **Text Muted** | `--text-muted` | `#71717A` | Captions |
| **Glass Border** | `--border-subtle` | `rgba(15, 23, 42, 0.10)` | Crisp light glass hairline |

---

## 2. Typography (`next/font/google`)

- **Display Headings (`--font-heading`)**: `Plus Jakarta Sans` (`500`, `600`, `700`) — tight tracking (`-0.025em`), crisp architectural geometry.
- **Body & UI (`--font-sans`)**: `Inter` (`400`, `500`, `600`) — clean neutral readability.
- **Technical Monospace (`--font-mono`)**: `JetBrains Mono` (`400`, `500`) — uppercase tracking-wider navigation labels, metadata, and counters.

---

## 3. Liquid Glass & Tubelight Navigation

- **Liquid Glass Surfaces (`.liquid-glass`, `.tb-card`)**: `backdrop-filter: blur(22px) saturate(160%)`, specular inner top-edge highlight (`inset 0 1px 0 rgba(255,255,255,0.24)`), subtle outer shadow, and `14px`–`18px` rounded geometry.
- **Tubelight NavBar (`src/components/ui/tubelight-navbar.tsx`)**: All primary and secondary navbars use the floating translucent pill with `layoutId` spring lamp and crisp monochrome glow.

---

## 4. Ambient Bloom Field Mesh Gradient (`src/components/ui/BloomFieldBackground.tsx`)

- **Palette**: `#0B3B57` (Deep teal @ 0%), `#1E88A8` (Lagoon @ 32%), `#6FD3C9` (Aqua @ 69%), `#DFF6F2` (Sea foam @ 100%) layered with a `120px` SVG fractalNoise grain overlay (`opacity: 0.010`, `background-blend-mode: overlay`).
- **Motion**: Continuous `requestAnimationFrame` modulation (`ph = t * 0.72`, `amt = 0.20`, `dir = 1`) using zero-at-`ph=0` continuous sine offsets with deterministic static phases from seed `569112589` and `prefers-reduced-motion` static fallback.
- **Theme Adaptation**:
  - **Dark Mode**: Deep teal base `#051926` with calibrated blob alpha scales and dark atmospheric veil (`from-[#04141F]/48 via-[#051C2B]/42 to-[#04121B]/58`) so Liquid Glass cards refract teal/aqua glow cleanly beneath light `#F4F4F5` text.
  - **Light Mode**: Sea foam base `#DFF6F2` with vibrant teal/lagoon/aqua blobs and translucent sea-foam veil (`from-[#F0FBF9]/52 via-[#E7F8F5]/44 to-[#DFF6F2]/54`) keeping `#09090B` ink legible.

---

## 5. Calm Feedback Palette & Clear Navigation Hierarchy

- **Zero Red / Zero Alarming Alert Boxes**: Avoid `red-*` / `rose-*` / warning triangles on UI components, mandatory skill panels, status badges, or inline notices.
  - Mandatory skills & primary highlights use calm **Cyan/Lagoon** (`cyan-500/8`, `border-cyan-500/30`).
  - Inline validation notices & pending attention states use soft **Amber** (`amber-500/10`, `border-amber-500/30`) with `<Info />`.
  - Closed / archived / non-retained badges use neutral **Zinc/Slate** (`zinc-500/14`).
- **Clear Two-Tier Navigation & Breadcrumbs**:
  - **Primary Header (`MainNavbar.tsx`)**: Constant 5-item Tubelight discovery bar (`Accueil`, `Domaines`, `Stages & Emplois`, `Formations & Visites`, `Entreprises`) with explicit icons + labels at all sizes, paired with a 1-click **Explorer un espace** role switcher.
  - **Contextual Workspace Sub-Bar**: Dedicated Tubelight sub-navigation whenever signed in (`Espace Candidat`, `Espace Entreprise`, or `Espace Administrateur`).
  - **Global Breadcrumb (`BreadcrumbBar.tsx`)**: Displayed automatically on inner pages for immediate orientation and 1-click upward navigation.
