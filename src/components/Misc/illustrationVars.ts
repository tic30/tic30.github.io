import { type Theme } from '@mui/material';
import { illustrationColors } from '../../theme';

/**
 * CSS variables consumed by the inlined unDraw illustrations. Accent shapes use
 * currentColor; ink, grey and surface fills read these variables so the artwork
 * adapts to light and dark mode.
 */
export const illustrationVars = (theme: Theme) => {
    const c = illustrationColors(theme);
    return {
        color: c.accent,
        '--illo-ink': c.ink,
        '--illo-ink-soft': c.inkSoft,
        '--illo-muted': c.muted,
        '--illo-muted-strong': c.mutedStrong,
        '--illo-screen': c.screen,
        '--illo-outline': c.outline,
        '--illo-screen-soft': c.screenSoft,
    };
};
