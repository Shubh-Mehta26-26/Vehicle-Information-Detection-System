---
name: Vector Surveillance Logic
colors:
  surface: '#0e141a'
  surface-dim: '#0e141a'
  surface-bright: '#333a40'
  surface-container-lowest: '#080f14'
  surface-container-low: '#161c22'
  surface-container: '#1a2026'
  surface-container-high: '#242b31'
  surface-container-highest: '#2f353c'
  on-surface: '#dde3eb'
  on-surface-variant: '#b9cacb'
  inverse-surface: '#dde3eb'
  inverse-on-surface: '#2b3137'
  outline: '#849495'
  outline-variant: '#3b494b'
  surface-tint: '#00dbe9'
  primary: '#dbfcff'
  on-primary: '#00363a'
  primary-container: '#00f0ff'
  on-primary-container: '#006970'
  inverse-primary: '#006970'
  secondary: '#c3c6d8'
  on-secondary: '#2c303e'
  secondary-container: '#424655'
  on-secondary-container: '#b1b4c6'
  tertiary: '#fff3f2'
  on-tertiary: '#680009'
  tertiary-container: '#ffcec9'
  on-tertiary-container: '#be0c1e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#7df4ff'
  primary-fixed-dim: '#00dbe9'
  on-primary-fixed: '#002022'
  on-primary-fixed-variant: '#004f54'
  secondary-fixed: '#dfe1f4'
  secondary-fixed-dim: '#c3c6d8'
  on-secondary-fixed: '#171b28'
  on-secondary-fixed-variant: '#424655'
  tertiary-fixed: '#ffdad7'
  tertiary-fixed-dim: '#ffb3ad'
  on-tertiary-fixed: '#410004'
  on-tertiary-fixed-variant: '#930012'
  background: '#0e141a'
  on-background: '#dde3eb'
  surface-variant: '#2f353c'
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Sora
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  data-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  plate-id:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: 0.1em
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 20px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for high-stakes digital surveillance and vehicle intelligence. The brand personality is clinical, tactical, and ultra-modern, evoking the feeling of a sophisticated command center. It targets security professionals and traffic analysts who require immediate data recognition under high-pressure environments.

The visual style is **Cyber-Minimalism** fused with **Glassmorphism**. It utilizes a deep matte foundation to eliminate visual noise, allowing data overlays to appear as illuminated layers. The aesthetic is defined by sharp precision, high-contrast status indicators, and a technical atmosphere that feels both futuristic and authoritative.

## Colors

The palette is anchored in a specialized "Deep Space" matte black to maximize screen contrast and reduce eye strain during night-shift monitoring. 

- **Primary (Electric Cyan):** Used exclusively for active states, data highlights, and scanning indicators.
- **Surface (Slate Glass):** Semi-transparent layers that provide structure without breaking the immersion of the dark environment.
- **Functional Accents:** Warning Crimson is reserved for high-priority alerts and unauthorized vehicle detections. Success Green indicates cleared status and verified credentials.
- **Neutral:** A cool-toned off-white is used for primary readability, ensuring text doesn't "bloom" or vibrate against the dark background.

## Typography

The typography system differentiates between administrative UI and raw telemetry data. 

- **Sora** is used for headers and primary UI anchors, providing a geometric, futuristic feel.
- **Hanken Grotesk** handles standard body text and descriptions for maximum legibility.
- **JetBrains Mono** is the functional backbone for all vehicle-specific data, license plate captures, and timestamping. 

For mobile views, `display-lg` scales down to 32px to maintain hierarchy without overflowing the viewport. All monospace elements should maintain a slight letter-spacing to enhance character recognition in low-light environments.

## Layout & Spacing

This design system utilizes a **Fluid Grid** model with high-density spacing to reflect its technical nature. 

- **Desktop:** 12-column grid with 20px gutters. Content is often organized into "Mission Control" panels that can span 3, 4, or 6 columns.
- **Mobile/Handheld:** Single column layout with 16px margins.
- **Rhythm:** All spacing is based on a 4px baseline. Use `md` (16px) for standard internal padding and `lg` (24px) for spacing between distinct functional modules.

Modules should be tightly grouped to present as much information as possible on a single screen without requiring excessive scrolling, mimicking a dashboard environment.

## Elevation & Depth

Hierarchy is achieved through **Glassmorphic stacking** and **Luminescent Accents** rather than traditional shadows.

- **Base Layer:** The `#090a0f` matte black background acts as the absolute floor.
- **Surface Layer:** Cards use `#111522` with a 0.7 opacity backdrop-blur (12px).
- **Outlines:** All containers feature a thin 1px border (`#1f293d`). 
- **Active State:** When a card or element is focused or hovered, the border transitions to Electric Cyan (`#00f0ff`) and gains a subtle `0px 0px 15px rgba(0, 240, 255, 0.3)` outer glow.
- **Tonal Layers:** Secondary panels or nested items use a slightly lighter slate shade to denote child-relationships within a parent module.

## Shapes

The shape language is **Soft-Tactical**. Elements use a 4px (0.25rem) default radius to maintain a professional, rigid feel while avoiding the harshness of true 0px corners. 

- **Standard Buttons/Inputs:** 4px radius.
- **Detection HUDs:** Use clipped corners or "corner brackets" in the primary cyan color to frame detected vehicles in video feeds.
- **Status Indicators:** Small circles (success/warning) are used to indicate system health or vehicle status.

## Components

- **Buttons:** Primary buttons are solid Electric Cyan with black text for maximum contrast. Secondary buttons are outlined with cyan text. Ghost buttons use the border color.
- **Vehicle Cards:** These must feature the semi-transparent glass background. Plate numbers are displayed in `plate-id` monospace style.
- **Data Tables:** High-density rows with `1px` horizontal dividers. No vertical lines. Use `data-mono` for all numeric values.
- **Input Fields:** Dark background, 1px slate border. On focus, the border glows cyan.
- **Alert Chips:** Use high-saturation background fills (Crimson for alerts, Green for cleared) with white text.
- **Telemetry Indicators:** Small, real-time sparklines and readouts using thin 1px strokes.
- **Scanning HUD:** A persistent, thin horizontal line in Electric Cyan that cycles vertically across video preview components to simulate active detection.