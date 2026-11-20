/* eslint-disable react-refresh/only-export-components -- design-kit files intentionally export tokens alongside components */
// ── AUTH DESIGN KIT ──────────────────────────────────────────────────────────
// Shared visual language for the authentication flow. Structure follows the
// stepped-form reference (top stepper, centered card, serif title + accent
// underline, 2-column fields, Previous/Next actions) while the surface styling
// follows the softer pastel reference: warm ivory canvas, borderless white
// cards with wide soft shadows, pill buttons with a black primary, pastel
// status chips, and a circle-check progress indicator.

import React from "react";
import { NoviinLoader } from "./NoviinLoader";
import {
  Check,
  X,
  Eye,
  EyeSlash,
  CaretLeft,
  CaretRight,
  CircleNotch,
  GoogleLogo,
  AppleLogo,
  WindowsLogo,
} from "@phosphor-icons/react";

export const C = {
  ink: "#16150F",
  paper: "#F4F3EE",
  card: "#FCFCFA",
  white: "#FFFFFF",
  green: "#5A7A3F",
  greenBright: "#6C8C4F",
  greenText: "#88A99A",
  greenWash: "#E4EDD9",
  blob: "#E9EAE0",
  line: "rgba(0,0,0,0.10)",
  lineSoft: "rgba(0,0,0,0.06)",
  muted: "rgba(0,0,0,0.52)",
  faint: "rgba(0,0,0,0.36)",
  stepIdle: "#E4E3DB",
  red: "#C05B5B",
  redWash: "#F9E3E3",
  amber: "#A8842C",
  amberWash: "#FAF0D7",
  greenDark: "#5A7A3F",
  greenDarkWash: "#E4EDD9",
  violet: "#7B6BB5",
  violetWash: "#ECE9F8",
  greenFg: "#F4F3EE",
} as const;

export const SERIF = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";

// The one true product name. Change it here and it changes everywhere.
export const APP_NAME = "Noviin";

// ── LOGO ──────────────────────────────────────────────────────────────────────
// Noviin mark: the slatted sphere clipped to its disc, with the wordmark set
// beside it — one combined unit (mark + text together). The clip id is unique
// per instance so several marks can share a page without colliding.

export function NoviinMark({ size = 30, color = C.ink }: { size?: number; color?: string }) {
  const clip = `noviin-disc-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-6 -50 666 200"
      role="img"
      aria-label="Noviin"
      style={{ color, overflow: "visible" }}
    >
      <defs>
        <clipPath id={clip}>
          <circle cx="469" cy="480" r="259" />
        </clipPath>
        <g id={`noviin-mark-${clip.slice(-8)}`} clipPath={`url(#${clip})`} fill="currentColor" stroke="currentColor" strokeWidth={6} strokeLinejoin="round">
          <rect x="340" y="190" width="245" height="70" rx="14" />
          <rect x="200" y="295" width="275" height="26" rx="12" />
          <rect x="553" y="295" width="150" height="22" rx="11" />
          <path d="M200 351H388Q394 351 394 357V367Q394 373 400 373H585Q591 373 591 367V357Q591 351 597 351H740V391H200Z" />
          <path d="M200 424H343Q349 424 349 430V437Q349 443 355 443H655Q661 443 661 437V430Q661 424 667 424H740V460H200Z" />
          <path d="M200 508H360Q368 508 372 514L378 520H678Q684 520 684 514V502Q684 496 690 496H740V532H200Z" />
          <path d="M200 566H288Q294 566 294 572V576Q294 582 300 582H404Q410 582 410 588V593Q410 599 416 599H590Q596 599 596 593V572Q596 566 602 566H740V607H200Z" />
          <rect x="561" y="630" width="150" height="22" rx="11" />
          <path d="M200 648H368Q374 648 374 654V662Q374 668 380 668H508A6 6 0 0 1 508 680H200Z" />
          <rect x="355" y="713" width="235" height="80" rx="14" />
        </g>
      </defs>
      <use href={`#noviin-mark-${clip.slice(-8)}`} transform="translate(95 50) scale(0.3668) translate(-469 -480)" />
      <line x1="222" y1="-18" x2="222" y2="118" stroke="currentColor" strokeOpacity={0.28} strokeWidth={2} />
      <path transform="translate(262 0)" fill="currentColor" fillRule="evenodd" d="M253.85 5.46L253.83 5.79L253.94 6.04L254.19 6.27L254.52 6.35L270.48 6.35L270.75 6.30L270.97 6.15L271.13 5.92L271.18 5.66L271.10 5.33L270.80 4.87L270.38 4.32L269.72 3.60L269.23 3.14L268.72 2.71L268.18 2.33L267.61 1.97L267.02 1.66L266.41 1.38L265.79 1.15L265.15 0.95L264.50 0.80L263.84 0.69L263.18 0.62L262.51 0.60L261.84 0.62L261.18 0.69L260.52 0.79L259.87 0.94L259.23 1.14L258.61 1.37L258.00 1.65L257.41 1.96L256.84 2.31L256.30 2.70L255.78 3.12L255.30 3.58L254.84 4.07L254.41 4.58L254.01 5.14ZM252.87 8.50L252.75 8.57L252.60 8.71L252.50 8.89L252.46 9.02L252.32 10.12L252.31 11.12L252.39 12.12L252.50 12.71L252.56 12.83L252.70 12.99L252.81 13.07L253.01 13.14L271.85 13.15L272.13 13.10L272.30 12.99L272.48 12.77L272.54 12.58L272.65 11.81L272.69 11.12L272.68 10.14L272.61 9.46L272.53 8.96L272.44 8.77L272.25 8.57L271.99 8.46L253.15 8.45ZM17.07 36.52L17.15 36.37L17.32 36.17L17.55 36.04L17.80 35.97L18.06 35.98L18.31 36.06L18.52 36.22L18.64 36.35L62.34 99.05L62.60 99.36L62.93 99.63L63.30 99.83L63.71 99.95L64.16 100.00L77.81 100.00L78.21 99.96L78.62 99.84L79.00 99.64L79.34 99.37L79.62 99.04L79.82 98.66L79.95 98.25L80.00 97.79L80.00 2.21L79.96 1.79L79.84 1.38L79.64 1.00L79.37 0.66L79.04 0.38L78.66 0.18L78.25 0.05L77.81 0.00L65.01 0.01L64.75 0.05L64.38 0.16L64.00 0.36L63.79 0.51L63.51 0.79L63.36 1.00L63.18 1.34L63.09 1.58L63.01 1.96L63.00 2.21L63.00 63.13L62.93 63.48L62.74 63.77L62.45 63.96L62.11 64.03L61.85 64.00L61.69 63.94L61.48 63.78L61.36 63.65L17.66 0.95L17.40 0.64L17.07 0.37L16.70 0.17L16.29 0.05L15.86 0.00L2.21 0.00L1.75 0.05L1.18 0.25L0.82 0.49L0.49 0.82L0.25 1.18L0.10 1.54L0.04 1.79L0.00 2.21L0.00 97.79L0.04 98.21L0.10 98.46L0.25 98.82L0.49 99.18L0.66 99.37L1.00 99.64L1.34 99.82L1.75 99.95L2.21 100.00L15.04 99.99L15.46 99.90L15.82 99.75L16.04 99.62L16.34 99.37L16.51 99.18L16.73 98.86L16.84 98.62L16.95 98.25L17.00 97.79L17.00 36.87ZM166.89 59.01L166.73 56.52L166.48 54.26L166.16 52.19L165.90 50.89L165.62 49.69L165.11 47.87L164.53 46.19L164.11 45.11L163.66 44.12L162.89 42.59L162.37 41.68L161.79 40.77L160.84 39.43L160.21 38.63L159.52 37.84L158.38 36.67L157.64 35.99L156.83 35.30L155.51 34.31L154.65 33.73L153.73 33.16L152.26 32.36L150.69 31.62L149.61 31.18L148.54 30.78L146.75 30.21L144.91 29.73L143.62 29.45L142.30 29.21L140.16 28.90L137.81 28.66L135.25 28.50L133.26 28.44L130.90 28.40L125.85 28.42L122.78 28.50L120.20 28.66L117.85 28.90L116.40 29.10L115.06 29.32L113.06 29.74L111.82 30.05L110.62 30.40L108.91 30.98L107.32 31.61L106.24 32.11L104.75 32.88L103.38 33.71L102.05 34.62L100.80 35.61L99.62 36.67L98.52 37.81L97.49 39.01L96.81 39.90L95.92 41.22L95.09 42.63L94.36 44.07L93.68 45.64L93.26 46.77L92.71 48.48L92.23 50.30L91.84 52.22L91.52 54.25L91.28 56.49L91.15 58.14L91.04 60.87L91.00 63.16L91.00 66.83L91.07 70.08L91.16 71.88L91.35 74.24L91.61 76.41L91.96 78.43L92.39 80.35L92.89 82.13L93.47 83.81L94.10 85.37L94.60 86.43L95.38 87.89L96.21 89.23L97.13 90.54L98.14 91.77L99.21 92.93L100.36 94.01L101.59 95.03L102.90 95.97L104.27 96.84L105.74 97.64L107.27 98.37L108.90 99.02L110.07 99.43L111.85 99.96L113.73 100.41L115.73 100.79L117.84 101.10L120.17 101.33L121.88 101.45L124.71 101.56L127.11 101.60L130.90 101.60L134.27 101.53L136.14 101.45L138.63 101.26L140.88 101.00L142.98 100.67L144.30 100.41L145.53 100.12L147.38 99.60L149.05 99.04L150.19 98.59L151.24 98.13L152.72 97.40L153.73 96.84L155.07 96.00L155.99 95.35L157.20 94.39L158.03 93.66L159.12 92.58L159.87 91.76L160.84 90.57L161.49 89.67L162.35 88.35L162.91 87.37L163.64 85.93L164.12 84.85L164.73 83.27L165.12 82.10L165.46 80.92L165.90 79.11L166.16 77.81L166.39 76.42L166.57 75.03L166.73 73.48L166.84 71.89L166.96 69.11L167.00 66.82L167.00 63.17L166.96 60.90ZM149.96 68.01L149.88 69.54L149.76 70.92L149.60 72.17L149.32 73.67L149.06 74.75L148.75 75.78L148.29 77.02L147.87 77.94L147.29 79.03L146.77 79.83L146.06 80.79L145.44 81.50L144.59 82.34L143.67 83.10L142.90 83.64L141.86 84.26L140.98 84.70L139.80 85.20L138.81 85.53L137.79 85.82L136.35 86.12L135.17 86.30L133.87 86.44L132.44 86.54L130.06 86.60L127.27 86.59L125.56 86.54L124.12 86.44L122.83 86.30L121.27 86.05L119.86 85.72L118.54 85.32L117.61 84.96L116.99 84.69L116.15 84.27L115.33 83.79L114.58 83.28L113.86 82.73L113.18 82.13L112.54 81.49L111.95 80.80L111.39 80.07L110.89 79.32L110.42 78.51L109.99 77.64L109.60 76.74L109.04 75.11L108.69 73.70L108.47 72.56L108.29 71.33L108.15 70.02L108.02 67.44L108.01 63.21L108.12 60.46L108.34 58.24L108.53 57.07L108.77 55.96L109.04 54.91L109.36 53.91L109.99 52.35L110.42 51.50L110.89 50.68L111.40 49.91L111.95 49.20L112.54 48.51L113.17 47.88L113.85 47.28L114.35 46.88L115.09 46.36L115.89 45.88L116.71 45.44L117.59 45.05L119.19 44.47L120.54 44.11L121.65 43.88L122.85 43.69L124.12 43.56L126.65 43.42L130.73 43.41L133.41 43.52L135.56 43.75L137.46 44.11L138.48 44.37L139.46 44.68L140.71 45.18L142.13 45.89L143.42 46.72L144.12 47.26L144.61 47.68L145.66 48.74L146.61 49.93L147.44 51.23L148.14 52.65L148.64 53.92L149.14 55.58L149.47 57.07L149.71 58.68L149.88 60.46L149.98 62.56L150.00 66.07ZM210.64 76.14L210.43 76.30L210.26 76.37L210.00 76.41L209.82 76.39L209.57 76.30L209.43 76.20L209.30 76.08L209.17 75.85L191.06 31.38L190.95 31.15L190.74 30.83L190.40 30.49L190.04 30.25L189.47 30.05L189.01 30.00L176.26 30.00L175.86 30.04L175.61 30.10L175.26 30.25L174.90 30.48L174.59 30.78L174.43 30.99L174.25 31.33L174.16 31.57L174.09 31.95L174.08 32.38L174.12 32.64L174.24 33.04L200.94 98.62L201.13 98.99L201.29 99.20L201.56 99.48L201.77 99.64L202.11 99.82L202.36 99.91L202.74 99.99L202.99 100.00L217.21 99.99L217.64 99.91L218.08 99.73L218.57 99.36L218.87 98.99L219.06 98.62L245.76 33.04L245.84 32.81L245.92 32.43L245.91 31.95L245.84 31.57L245.75 31.33L245.44 30.82L245.10 30.48L244.74 30.25L244.34 30.09L243.92 30.01L230.99 30.00L230.53 30.05L229.96 30.25L229.60 30.49L229.26 30.83L229.05 31.15L228.94 31.38L210.83 75.85ZM269.21 99.96L269.62 99.84L269.86 99.73L270.18 99.51L270.49 99.21L270.64 99.00L270.84 98.62L270.96 98.21L271.00 97.81L271.00 32.21L270.96 31.79L270.90 31.54L270.75 31.18L270.62 30.96L270.34 30.63L270.04 30.38L269.82 30.25L269.46 30.10L269.04 30.01L256.21 30.00L255.79 30.04L255.54 30.10L255.14 30.27L254.82 30.49L254.51 30.79L254.27 31.14L254.16 31.38L254.04 31.79L254.00 32.19L254.00 97.79L254.04 98.21L254.16 98.62L254.27 98.86L254.49 99.18L254.66 99.37L254.96 99.62L255.18 99.75L255.58 99.91L255.96 99.99L268.79 100.00ZM287.85 5.46L287.82 5.73L287.94 6.04L288.19 6.27L288.52 6.35L304.48 6.35L304.75 6.30L304.97 6.15L305.13 5.92L305.18 5.66L305.10 5.33L304.80 4.87L304.38 4.32L303.72 3.60L303.23 3.14L302.72 2.71L302.18 2.33L301.61 1.97L301.02 1.66L300.41 1.38L299.79 1.15L299.15 0.95L298.50 0.80L297.84 0.69L297.18 0.62L296.51 0.60L295.84 0.62L295.18 0.69L294.52 0.79L293.87 0.94L293.23 1.14L292.61 1.37L292.00 1.65L291.41 1.96L290.84 2.31L290.30 2.70L289.78 3.12L289.30 3.58L288.84 4.07L288.41 4.58L288.01 5.14ZM286.87 8.50L286.75 8.57L286.60 8.71L286.50 8.89L286.46 9.02L286.32 10.12L286.31 11.12L286.39 12.12L286.50 12.71L286.60 12.89L286.70 12.99L286.87 13.10L287.01 13.14L305.85 13.15L306.13 13.10L306.30 12.99L306.48 12.77L306.54 12.58L306.65 11.81L306.69 11.12L306.68 10.14L306.61 9.46L306.53 8.96L306.44 8.77L306.25 8.57L305.99 8.46L287.15 8.45ZM254.25 15.30L253.98 15.50L253.85 15.74L253.82 16.01L253.93 16.33L254.41 17.02L255.06 17.78L255.78 18.48L256.55 19.08L257.10 19.46L257.70 19.80L258.59 20.22L259.21 20.45L259.85 20.65L260.52 20.81L261.49 20.95L262.15 20.99L262.82 20.99L263.49 20.95L264.15 20.87L264.80 20.74L265.45 20.56L266.08 20.35L266.70 20.10L267.32 19.79L267.90 19.46L268.70 18.90L269.22 18.48L269.70 18.02L270.18 17.52L270.78 16.75L271.10 16.27L271.18 16.01L271.15 15.74L271.02 15.50L270.75 15.30L270.48 15.25L254.52 15.25ZM288.32 15.28L288.03 15.45L287.85 15.74L287.82 16.01L287.93 16.33L288.41 17.02L289.06 17.78L289.78 18.48L290.55 19.08L291.10 19.46L291.70 19.80L292.59 20.22L293.21 20.45L293.85 20.65L294.52 20.81L295.49 20.95L296.15 20.99L296.82 20.99L297.49 20.95L298.15 20.87L298.80 20.74L299.45 20.56L300.08 20.35L300.70 20.10L301.32 19.79L301.90 19.46L302.70 18.90L303.22 18.48L303.70 18.02L304.18 17.52L304.78 16.75L305.10 16.27L305.18 16.01L305.15 15.74L305.02 15.50L304.75 15.30L304.48 15.25L288.52 15.25ZM339.16 30.59L338.83 30.51L338.39 30.25L338.01 30.09L337.77 30.04L337.39 30.00L324.01 30.01L323.75 30.05L323.38 30.16L323.14 30.27L322.79 30.51L322.51 30.79L322.36 31.00L322.16 31.38L322.05 31.75L322.00 32.21L322.00 97.79L322.04 98.21L322.10 98.46L322.25 98.82L322.49 99.18L322.79 99.49L323.14 99.73L323.54 99.90L324.01 99.99L336.79 100.00L337.04 99.99L337.42 99.91L337.86 99.73L338.34 99.37L338.64 99.00L338.82 98.66L338.91 98.42L338.99 98.04L339.00 97.79L339.00 64.00L339.05 60.63L339.20 58.37L339.46 56.43L339.81 54.68L340.07 53.74L340.36 52.83L340.82 51.68L341.34 50.59L342.06 49.40L342.73 48.47L343.62 47.48L344.44 46.73L345.51 45.93L346.48 45.34L347.74 44.74L348.85 44.33L350.06 44.00L351.36 43.74L352.81 43.55L354.05 43.46L355.50 43.41L357.88 43.40L359.51 43.44L361.18 43.55L362.62 43.73L363.92 43.99L365.12 44.33L366.24 44.73L367.27 45.21L368.24 45.76L369.15 46.40L369.99 47.10L370.91 48.05L371.62 48.93L372.25 49.87L372.92 51.12L373.42 52.24L373.84 53.43L374.27 55.03L374.60 56.81L374.84 58.79L374.97 61.12L375.00 64.00L375.00 97.79L375.01 98.04L375.09 98.42L375.27 98.86L375.49 99.18L375.66 99.37L376.14 99.73L376.58 99.91L377.19 100.00L389.81 100.00L390.21 99.96L390.46 99.90L390.86 99.73L391.18 99.51L391.51 99.18L391.75 98.82L391.95 98.25L392.00 97.79L392.00 62.22L391.94 59.04L391.86 57.31L391.75 55.73L391.52 53.55L391.33 52.20L391.11 50.91L390.86 49.67L390.57 48.48L390.26 47.34L389.91 46.24L389.53 45.17L389.13 44.15L388.69 43.16L388.23 42.24L387.73 41.32L387.20 40.43L386.64 39.58L386.02 38.72L385.40 37.93L384.44 36.84L383.70 36.09L382.63 35.12L381.82 34.45L381.01 33.85L379.78 33.03L378.88 32.50L377.92 31.99L376.52 31.33L375.48 30.90L374.43 30.51L372.83 30.01L371.69 29.70L370.46 29.42L369.22 29.18L367.28 28.89L365.84 28.72L363.59 28.55L361.88 28.46L358.76 28.40L355.27 28.40L353.08 28.44L351.27 28.50L349.63 28.60L348.13 28.73L346.73 28.89L344.79 29.18L343.51 29.43L342.32 29.70L340.66 30.16L339.41 30.56ZM303.21 99.96L303.62 99.84L303.86 99.73L304.18 99.51L304.49 99.21L304.64 99.00L304.84 98.62L304.96 98.21L305.00 97.81L305.00 32.21L304.96 31.79L304.90 31.54L304.75 31.18L304.62 30.96L304.34 30.63L304.04 30.38L303.82 30.25L303.46 30.10L303.04 30.01L290.21 30.00L289.79 30.04L289.38 30.16L289.14 30.27L288.79 30.51L288.51 30.79L288.36 31.00L288.16 31.38L288.04 31.79L288.00 32.19L288.00 97.79L288.04 98.21L288.10 98.46L288.25 98.82L288.38 99.04L288.66 99.37L288.96 99.62L289.18 99.75L289.54 99.90L289.96 99.99L302.79 100.00Z" />
    </svg>
  );
}

export function Logo({ color = C.ink, size = 20 }: { color?: string; size?: number }) {
  return <NoviinMark size={size * 1.55} color={color} />;
}

// ── SHELL ─────────────────────────────────────────────────────────────────────
// Single-column page: logo pinned top-left, repeated brand marks behind,
// centered content column. No split-screen brand panel.

export function AuthShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div
      style={{
        height: "100dvh",
        background: C.paper,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: C.ink,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* One oversized brand mark peeks in from the bottom-left edge. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: "-290px",
          bottom: "-330px",
          opacity: 0.055,
          pointerEvents: "none",
        }}
      >
        <NoviinMark size={860} color={C.ink} />
      </div>

      {/* Centered content column */}
      <div
        style={{
          position: "relative",
          maxWidth: 760,
          height: "100dvh",
          margin: "0 auto",
          padding: "6px 24px 120px",
          overflowY: "auto",
          scrollbarWidth: "none",
        }}
      >
        {children}
      </div>
      {footer && (
        <div
          aria-label="Account and policy links"
          style={{
            position: "absolute",
            zIndex: 2,
            left: 24,
            right: 24,
            bottom: 18,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 26,
            pointerEvents: "none",
          }}
        >
          <div style={{ pointerEvents: "auto" }}>{footer}</div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 22,
              color: C.muted,
              fontSize: 13,
              pointerEvents: "auto",
            }}
          >
            <span>Privacy &amp; Terms</span>
            <span>Contact Us</span>
            <span>◉ Change region⌄</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── CARD ──────────────────────────────────────────────────────────────────────
// Reference treatment: borderless near-white surface, big radius, wide soft
// shadow that barely lifts it off the ivory canvas.

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.lineSoft}`,
        borderRadius: 24,
        padding: "44px clamp(24px, 5vw, 56px) 40px",
        boxShadow: "0 30px 70px rgba(30, 35, 20, 0.07), 0 4px 16px rgba(30, 35, 20, 0.03)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── FORM TITLE ────────────────────────────────────────────────────────────────
// Centered serif heading with the short accent underline from the reference.

export function FormTitle({
  children,
  subtitle,
}: {
  children: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div
      style={{
        textAlign: "center",
        marginBottom: 30,
      }}
    >
      <h2
        style={{
          fontFamily: SERIF,
          fontSize: "clamp(26px, 3.4vw, 34px)",
          fontWeight: 500,
          letterSpacing: "-0.6px",
          margin: 0,
          marginBottom: 14,
          color: C.ink,
        }}
      >
        {children}
      </h2>
      <div
        style={{
          width: 74,
          height: 2,
          background: C.green,
          margin: "0 auto",
          opacity: 0.7,
        }}
      />
      {subtitle && (
        <p
          style={{
            fontSize: 14,
            color: C.muted,
            margin: "14px auto 0",
            maxWidth: 420,
            lineHeight: 1.55,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ── STEP PROGRESS INDICATOR ───────────────────────────────────────────────────
// Circle-check stepper from the reference: completed steps are soft sage
// discs with a green check, the current step is a white disc with a dark ring
// and ink numeral, upcoming steps are faint outlined discs. Thin connectors,
// labels underneath. Sits at the top of the page, above the card.

export function StepProgress({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div
      className="auth-stepper"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        marginBottom: 34,
        padding: "6px 8px 0",
      }}
    >
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const isLast = i === steps.length - 1;
        return (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "flex-start",
              flex: isLast ? "0 0 auto" : 1,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 9,
                minWidth: 86,
              }}
            >
              {/* Circle */}
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14.5,
                  fontWeight: 500,
                  color: done ? C.green : active ? C.ink : C.faint,
                  background: done ? C.greenWash : C.white,
                  border: active ? `1.5px solid ${C.ink}` : `1px solid ${done ? C.greenWash : C.line}`,
                  boxShadow: active
                    ? "0 0 0 5px rgba(22, 21, 15, 0.05)"
                    : done
                      ? "none"
                      : "inset 0 0 0 4px rgba(255,255,255,0.6)",
                  transition: "all 0.3s ease",
                }}
              >
                {done ? <Check size={16} weight="bold" color={C.green} /> : i + 1}
              </div>
              {/* Label */}
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: active ? 700 : 500,
                  letterSpacing: "1.1px",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  color: done ? C.green : active ? C.ink : C.faint,
                  transition: "color 0.3s ease",
                }}
              >
                {label}
              </span>
            </div>
            {/* Connector */}
            {!isLast && (
              <div
                style={{
                  flex: 1,
                  height: 1,
                  borderRadius: 2,
                  marginTop: 20,
                  margin: "20px 14px 0",
                  background: done ? C.green : C.line,
                  transition: "background 0.3s ease",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── TEXT FIELD ────────────────────────────────────────────────────────────────
// Reference treatment: small quiet label above a soft-bordered white box.

export function TextField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  hint,
  autoComplete,
  clearable,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  autoComplete?: string;
  clearable?: boolean;
}) {
  const [focused, setFocused] = React.useState(false);
  const [show, setShow] = React.useState(false);
  const isPassword = type === "password";

  const borderColor = error ? C.red : focused ? C.green : C.line;

  return (
    <label style={{ display: "block" }}>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 500,
          color: error ? C.red : C.muted,
          marginBottom: 7,
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          border: `1px solid ${borderColor}`,
          background: C.white,
          borderRadius: 14,
          padding: "0 14px",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          boxShadow: focused ? "0 0 0 3px rgba(90, 122, 63, 0.12)" : "none",
        }}
      >
        <input
          name={name}
          type={isPassword && show ? "text" : type}
          value={value}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14.5,
            fontWeight: 500,
            color: C.ink,
            padding: "13px 0",
            fontFamily: "inherit",
          }}
        />
        {clearable && !isPassword && value && (
          <button
            type="button"
            aria-label="Clear field"
            onClick={(e) => {
              e.preventDefault();
              onChange?.("");
            }}
            style={{
              background: "rgba(0,0,0,0.07)",
              border: "none",
              borderRadius: "50%",
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: C.muted,
              flexShrink: 0,
              padding: 0,
            }}
          >
            <X size={10} weight="bold" />
          </button>
        )}
        {isPassword && (
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={(e) => {
              e.preventDefault();
              setShow((v) => !v);
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: C.faint,
              display: "flex",
              padding: 4,
            }}
          >
            {show ? <EyeSlash size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {(error || hint) && (
        <div
          style={{
            fontSize: 12.5,
            marginTop: 6,
            marginLeft: 2,
            color: error ? C.red : C.faint,
          }}
        >
          {error || hint}
        </div>
      )}
    </label>
  );
}

// ── SELECT FIELD ──────────────────────────────────────────────────────────────
// Native select styled like the text fields ("---Please Select---" affordance).

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = "---Please Select---",
  error,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  error?: string;
}) {
  return (
    <label style={{ display: "block" }}>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 500,
          color: error ? C.red : C.muted,
          marginBottom: 7,
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: "relative",
          border: `1px solid ${error ? C.red : C.line}`,
          borderRadius: 14,
          background: C.white,
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
        }}
      >
        <select
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            appearance: "none",
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14.5,
            fontWeight: 500,
            color: value ? C.ink : C.faint,
            padding: "13px 38px 13px 14px",
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <svg
          style={{
            position: "absolute",
            right: 14,
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            color: C.muted,
          }}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && (
        <div style={{ fontSize: 12.5, marginTop: 6, marginLeft: 2, color: C.red }}>{error}</div>
      )}
    </label>
  );
}



// ── BUTTONS ───────────────────────────────────────────────────────────────────
// Reference treatment: fully rounded pill buttons; black is the primary,
// white-with-soft-border is the secondary.

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  loading,
  full,
  style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        width: full ? "100%" : undefined,
        background: C.ink,
        color: "#FCFCFA",
        border: "none",
        borderRadius: 999,
        padding: "13px 26px",
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: "0.2px",
        fontFamily: "inherit",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.55 : 1,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        transition: "transform 0.2s ease, opacity 0.2s ease",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  type = "button",
  full,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  full?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        width: full ? "100%" : undefined,
        background: C.white,
        border: `1px solid ${C.line}`,
        borderRadius: 999,
        padding: "13px 26px",
        color: C.ink,
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: "0.2px",
        fontFamily: "inherit",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        transition: "background 0.2s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.035)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.white)}
    >
      {children}
    </button>
  );
}

// Previous / Next pair from the reference: white "previous", black "next",
// right-aligned at the bottom of the card.

export function StepNav({
  onBack,
  onNext,
  backLabel = "Previous",
  nextLabel = "Next",
  loading,
  showBack = true,
}: {
  onBack?: () => void;
  onNext?: () => void;
  backLabel?: string;
  nextLabel?: string;
  loading?: boolean;
  showBack?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: 12,
        marginTop: 30,
      }}
      className="auth-stepnav"
    >
      {showBack && (
        <GhostButton onClick={onBack}>
          <CaretLeft size={14} weight="bold" />
          {backLabel}
        </GhostButton>
      )}
      <PrimaryButton type={onNext ? "button" : "submit"} onClick={onNext} loading={loading}>
        {nextLabel}
        {!loading && <CaretRight size={14} weight="bold" />}
      </PrimaryButton>
    </div>
  );
}

export function Spinner({ size = 16, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <CircleNotch
      size={size}
      color={color}
      style={{ animation: "authspin 0.8s linear infinite", flexShrink: 0 }}
    />
  );
}

// ── PAGE LOADER ───────────────────────────────────────────────────────────────
// Full-screen overlay for operations that are taking long (network trouble):
// pulsing mark, spinner, and rotating status text so the wait feels
// intentional — "recording your progress…", "reaching the servers…".

export function PageLoader({ messages }: { messages: string[] }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    const t = window.setInterval(() => setI((v) => (v + 1) % messages.length), 2200);
    return () => window.clearInterval(t);
  }, [messages.length]);
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(244, 243, 238, 0.9)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
      }}
    >
      <NoviinLoader size={118} color={C.ink} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: C.ink,
          fontSize: 15,
          fontWeight: 600,
        }}
      >
        <Spinner size={17} color={C.green} />
        <span key={i} style={{ animation: "nexusfade 0.45s ease" }}>
          {messages[Math.min(i, messages.length - 1)]}
        </span>
      </div>
      <style>
        {"@keyframes nexusfade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}"}
      </style>
    </div>
  );
}

// ── AUTH LOADER ────────────────────────────────────────────────────────────────
// The supplied Noviin slat-assembly loader: slats fly in one by one inside the
// disc clip, with a glint pulse across each slat. Used on login/signup when an
// operation drags past 5s.

export function AuthLoader() {
  const css = (obj: Record<string, string | number>) => obj as React.CSSProperties;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(244, 243, 238, 0.95)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="190 201 558 558"
        width="96"
        height="96"
        color={C.ink}
        role="img"
        aria-label="Loading Noviin"
        style={{ overflow: "visible" }}
      >
        <style>{`
          .s,.g{animation-duration:3.4s;animation-iteration-count:infinite;animation-fill-mode:backwards;animation-delay:calc(var(--i)*.085s)}
          .s{animation-name:flow;animation-timing-function:linear}
          .g{animation-name:glint}
          .s>*{fill:currentColor;stroke:currentColor;stroke-width:6;stroke-linejoin:round}
          @keyframes flow{
            0%{transform:translateX(var(--d));opacity:0;animation-timing-function:cubic-bezier(.16,1,.3,1)}
            24%,66%{transform:translateX(0);opacity:1;animation-timing-function:cubic-bezier(.7,0,.84,0)}
            90%,100%{transform:translateX(calc(var(--d)*-1));opacity:0}
          }
          @keyframes glint{
            0%,34%{opacity:1} 44%{opacity:.35} 54%,100%{opacity:1}
          }
          @media (prefers-reduced-motion:reduce){.s{animation:none}.g{animation-duration:6.8s}}
        `}</style>
        <defs>
          <clipPath id="disc">
            <circle cx="469" cy="480" r="259" />
          </clipPath>
        </defs>
        <g clipPath="url(#disc)">
          <g className="g" style={css({ "--i": 0 })}>
            <g className="s" style={css({ "--i": 0, "--d": "420px" })}>
              <rect x="340" y="190" width="245" height="70" rx="14" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 1 })}>
            <g className="s" style={css({ "--i": 1, "--d": "-420px" })}>
              <rect x="200" y="295" width="275" height="26" rx="12" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 2 })}>
            <g className="s" style={css({ "--i": 2, "--d": "420px" })}>
              <rect x="553" y="295" width="150" height="22" rx="11" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 3 })}>
            <g className="s" style={css({ "--i": 3, "--d": "-420px" })}>
              <path d="M200 351H388Q394 351 394 357V367Q394 373 400 373H585Q591 373 591 367V357Q591 351 597 351H840V391H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 4 })}>
            <g className="s" style={css({ "--i": 4, "--d": "420px" })}>
              <path d="M200 424H343Q349 424 349 430V437Q349 443 355 443H655Q661 443 661 437V430Q661 424 667 424H840V460H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 5 })}>
            <g className="s" style={css({ "--i": 5, "--d": "-420px" })}>
              <path d="M200 508H360Q368 508 372 514L378 520H678Q684 520 684 514V502Q684 496 690 496H840V532H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 6 })}>
            <g className="s" style={css({ "--i": 6, "--d": "420px" })}>
              <path d="M200 566H288Q294 566 294 572V576Q294 582 300 582H404Q410 582 410 588V593Q410 599 416 599H590Q596 599 596 593V572Q596 566 602 566H840V607H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 7 })}>
            <g className="s" style={css({ "--i": 7, "--d": "-420px" })}>
              <rect x="561" y="630" width="150" height="22" rx="11" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 8 })}>
            <g className="s" style={css({ "--i": 8, "--d": "420px" })}>
              <path d="M200 648H368Q374 648 374 654V662Q374 668 380 668H508A6 6 0 0 1 508 680H200Z" />
            </g>
          </g>
          <g className="g" style={css({ "--i": 9 })}>
            <g className="s" style={css({ "--i": 9, "--d": "-420px" })}>
              <rect x="355" y="713" width="235" height="80" rx="14" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

// ── ANIMATED CHECK ───────────────────────────────────────────────────────────
// Success moment: the ring draws itself, then the tick draws in while the
// whole badge pops. Pure CSS/SVG — plays every time it mounts.

export function AnimatedCheck({ size = 80 }: { size?: number }) {
  const R = 30;
  const CIRC = 2 * Math.PI * R;
  const CHECK_LEN = 42;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: C.greenWash,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "nexuspop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both",
      }}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 76 76" fill="none" aria-hidden>
        <circle
          cx="38"
          cy="38"
          r={R}
          stroke={C.green}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC}
          style={{ animation: "nexusdraw 0.7s ease-out 0.15s forwards" }}
        />
        <path
          d="M24 39.5 34 49 52 29"
          stroke={C.green}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={CHECK_LEN}
          strokeDashoffset={CHECK_LEN}
          style={{ animation: "nexusdraw 0.45s ease-out 0.8s forwards" }}
        />
      </svg>
      <style>
        {"@keyframes nexusdraw{to{stroke-dashoffset:0}}@keyframes nexuspop{0%{transform:scale(0.5);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}"}
      </style>
    </div>
  );
}

// ── STATUS PILL ───────────────────────────────────────────────────────────────
// Pastel chip with a small glyph, like the status badges in the reference UI.

export function StatusPill({
  tone = "green",
  children,
  icon,
}: {
  tone?: "green" | "amber" | "red" | "violet";
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  const tones: Record<string, { bg: string; fg: string }> = {
    green: { bg: C.greenDarkWash, fg: C.greenDark },
    amber: { bg: C.amberWash, fg: C.amber },
    red: { bg: C.redWash, fg: C.red },
    violet: { bg: C.violetWash, fg: C.violet },
  };
  const t = tones[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: t.bg,
        color: t.fg,
        borderRadius: 999,
        padding: "5px 13px",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {icon}
      {children}
    </span>
  );
}

// ── TIP BANNER ────────────────────────────────────────────────────────────────
// Soft amber helper box, like the signup tip in the reference.

export function TipBanner({
  children,
  action,
  onAction,
}: {
  children: React.ReactNode;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div
      style={{
        position: "relative",
        background: "#FFF3BF",
        border: "1px solid #F0E2A1",
        borderRadius: 7,
        padding: "13px 14px",
        fontSize: 13,
        color: "#5D4A18",
        fontWeight: 500,
        lineHeight: 1.45,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: 22,
          top: -7,
          width: 12,
          height: 12,
          background: "#FFF3BF",
          borderLeft: "1px solid #F0E2A1",
          borderTop: "1px solid #F0E2A1",
          transform: "rotate(45deg)",
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
      {action && (
        <button
          type="button"
          onClick={onAction}
          style={{
            display: "block",
            marginTop: 4,
            padding: 0,
            border: 0,
            background: "transparent",
            color: "#1264A3",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          {action}
        </button>
      )}
    </div>
  );
}

// ── CHECKBOX ──────────────────────────────────────────────────────────────────

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        cursor: "pointer",
        fontSize: 13.5,
        color: C.muted,
        lineHeight: 1.45,
        userSelect: "none",
      }}
    >
      <span
        onClick={(e) => {
          e.preventDefault();
          onChange(!checked);
        }}
        style={{
          flexShrink: 0,
          width: 19,
          height: 19,
          borderRadius: 7,
          border: `1px solid ${checked ? C.green : C.line}`,
          background: checked ? C.greenWash : C.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.15s ease",
          marginTop: 1,
        }}
      >
        {checked && <Check size={12} weight="bold" color={C.green} />}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
      />
      <span>{children}</span>
    </label>
  );
}

// ── SOCIAL ROW ────────────────────────────────────────────────────────────────

export function SocialButtons({
  busy = null,
  onSelect,
}: {
  busy?: string | null;
  onSelect?: (provider: "google" | "apple") => void;
}) {
  return (
    <div
      className="ni-social"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 12,
      }}
    >
      <style>{"@media (max-width: 480px){ .ni-social{ grid-template-columns: 1fr !important; } }"}</style>
      <SocialButton
        loading={busy === "google"}
        disabled={busy != null && busy !== "google"}
        onClick={() => onSelect?.("google")}
      >
        <GoogleGlyph />
        Google
      </SocialButton>
      <SocialButton
        loading={busy === "apple"}
        disabled={busy != null && busy !== "apple"}
        onClick={() => onSelect?.("apple")}
      >
        <AppleGlyph />
        Apple
      </SocialButton>
    </div>
  );
}

export function SocialButton({
  children,
  onClick,
  loading,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        background: C.white,
        border: `1px solid ${C.line}`,
        borderRadius: 999,
        padding: "12px 18px",
        color: C.ink,
        fontSize: 13.5,
        fontWeight: 600,
        fontFamily: "inherit",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.6 : 1,
        transition: "background 0.2s ease, opacity 0.2s ease",
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading) e.currentTarget.style.background = "rgba(0,0,0,0.035)";
      }}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.white)}
    >
      {loading ? <Spinner size={16} color={C.green} /> : children}
    </button>
  );
}

export function Divider() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        color: C.faint,
        fontSize: 12.5,
        margin: "20px 0",
      }}
    >
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
      OR SIGN IN WITH
      <span style={{ flex: 1, height: 1, background: C.lineSoft }} />
    </div>
  );
}

export function GoogleGlyph() {
  return <GoogleLogo size={16} />;
}

export function MicrosoftGlyph() {
  return <WindowsLogo size={15} />;
}

export function AppleGlyph() {
  return <AppleLogo size={16} />;
}

// ── SHARED FORM GRID ──────────────────────────────────────────────────────────
// Two-column field grid on desktop, single column on mobile (reference layout).

export function FieldGrid({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="auth-fieldgrid"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "18px 22px",
      }}
    >
      {children}
    </div>
  );
}

export const AUTH_CSS = `
  @media (max-width: 640px) {
    .auth-fieldgrid { grid-template-columns: 1fr !important; }
    .auth-stepper { flex-wrap: wrap; row-gap: 14px; }
  }
`;
