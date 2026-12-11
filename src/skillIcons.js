// ============================================================
// skillIcons.js — Tech stack icon resolver via simple-icons
// with monogram fallback. Never throws.
// ============================================================
import * as simpleIcons from 'simple-icons';

export function getSkillIcon(item, size = 48) {
  try {
    const name = typeof item === 'string' ? item : (item?.name || '');
    const slug = (typeof item === 'object' && item?.icon) ? item.icon.trim() : '';

    if (slug) {
      // Look up export named 'si' + icon slug with first letter uppercased
      const exportName = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
      const icon = simpleIcons[exportName];

      if (icon && icon.path && icon.hex) {
        return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${name}"><path d="${icon.path}" fill="#${icon.hex}"></path></svg>`;
      }
    }

    // Monogram fallback
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
      console.log(`[skillIcons] Monogram fallback for: "${name}" (slug: "${slug}")`);
    }

    const cleanLetters = name.replace(/[^a-zA-Z0-9]/g, '');
    const monogram = (cleanLetters.slice(0, 2) || name.slice(0, 2) || '??').toUpperCase();
    const fontSize = Math.round(size * 0.42);
    const radius = Math.round(size * 0.22);

    return `<span class="skill-monogram" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;background:#0A0A0A;color:#FFD400;font-family:var(--font-mono, monospace);font-weight:bold;font-size:${fontSize}px;border-radius:${radius}px;user-select:none;flex-shrink:0;" role="img" aria-label="${name}">${monogram}</span>`;
  } catch (err) {
    if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
      console.error('[skillIcons] Error resolving icon:', err);
    }
    const safeName = (typeof item === 'string' ? item : (item?.name || '??')).slice(0, 2).toUpperCase();
    return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;background:#0A0A0A;color:#FFD400;font-family:monospace;font-weight:bold;font-size:16px;border-radius:8px;">${safeName}</span>`;
  }
}
