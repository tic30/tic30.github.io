import { alpha, createTheme, type Theme, type ThemeOptions } from '@mui/material';

/**
 * Raw brand palette. Every color on the site derives from these twelve
 * values; components should read semantic roles from the MUI theme rather
 * than importing these directly.
 *
 * Role mapping:
 * - blue: primary actions, links, positive emphasis.
 * - rust: accent emphasis in copy, illustration accent, negative state.
 * - gold: decorative fills and borders only. In light mode gold is 2.4:1
 *   against the background, so it never carries text.
 */
export const palette = {
    light: {
        background: '#FFFFFF',
        surface: '#F7F1E7',
        text: '#614B3C',
        /** Solid secondary text tone; 6.4:1 on background, 5.7:1 on surface. */
        textSecondary: '#715A4A',
        blue: '#315B78',
        rust: '#A64F3D',
        gold: '#C5A16A',
    },
    dark: {
        background: '#171C20',
        surface: '#29323A',
        text: '#F2E9DD',
        /** Solid secondary text tone; 8.3:1 on background, 6.3:1 on surface. */
        textSecondary: '#BDB3A6',
        blue: '#78A9C6',
        rust: '#D9826E',
        gold: '#D8B77E',
    },
} as const;

type Mode = keyof typeof palette;

/** Opacity of the home page <section> panels and other content panels. */
export const SECTION_OPACITY = { light: 0.6, dark: 0.75 } as const;

/** Original light-mode card fill: frosted translucent white. */
export const lightCardFill = 'rgba(255, 255, 255, 0.4)';
/** Blur paired with lightCardFill to give the frosted look. */
export const lightCardBlur = 'blur(8px)';

/**
 * Category chip fills, shared by both modes so every chip carries the same
 * white label. White contrast: blue 7.3:1, rust 5.5:1, deep gold 5.0:1.
 */
export const chipColors = {
    text: '#FFFFFF',
    primary: palette.light.blue,
    secondary: palette.light.rust,
    warning: '#8A6A35',
} as const;

/** Recolors MUI's default black elevation shadows with a palette-tinted ink. */
const tintedShadows = (ink: string): Theme['shadows'] => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16));
    return createTheme().shadows.map((s) =>
        s.replace(/rgba\(0,\s*0,\s*0,/g, `rgba(${r},${g},${b},`),
    ) as Theme['shadows'];
};

const typography: ThemeOptions['typography'] = {
    fontFamily: "'Lato', sans-serif",
    fontSize: 14,
};

const buildTheme = (mode: Mode): Theme => {
    const c = palette[mode];
    const isDark = mode === 'dark';
    const shadowInk = isDark ? '#07090B' : c.text;
    const hairline = alpha(c.text, isDark ? 0.1 : 0.14);

    return createTheme({
        palette: {
            mode,
            primary: {
                main: c.blue,
                contrastText: isDark ? c.background : c.surface,
            },
            secondary: {
                main: c.rust,
                contrastText: isDark ? c.background : c.surface,
            },
            success: { main: c.blue, contrastText: isDark ? c.background : c.surface },
            info: { main: c.blue, contrastText: isDark ? c.background : c.surface },
            error: { main: c.rust, contrastText: isDark ? c.background : c.surface },
            // Dark ink on gold: 5.3:1 in light mode.
            warning: { main: c.gold, contrastText: isDark ? c.background : '#3E2F25' },
            divider: hairline,
            background: {
                default: c.background,
                paper: isDark ? c.surface : lightCardFill,
                light: isDark
                    ? alpha(c.surface, SECTION_OPACITY.dark)
                    : alpha('#FFFFFF', SECTION_OPACITY.light),
                darker: alpha(c.text, 0.1),
                invert: c.text,
                action: alpha(c.text, 0.06),
            },
            text: {
                primary: c.text,
                secondary: c.textSecondary,
                invert: c.background,
                accent: c.rust,
                success: c.blue,
                warning: c.rust,
            },
            action: {
                hover: alpha(c.text, 0.06),
                selected: alpha(c.blue, 0.12),
                focus: alpha(c.blue, 0.16),
            },
        },
        shadows: tintedShadows(shadowInk),
        typography,
        components: {
            MuiPaper: {
                styleOverrides: {
                    root: {
                        overflow: 'hidden',
                        // overflow clips the ring of an action that fills the
                        // card, so the card draws it. Direct children only, so
                        // page-sized panels do not ring for links deep inside.
                        '&:focus-visible, &:has(> :focus-visible)': {
                            outline: `2px solid ${c.blue}`,
                            outlineOffset: 2,
                        },
                        ...(isDark
                            ? {
                                  backgroundColor: c.surface,
                                  backgroundImage: 'none',
                                  border: `1px solid ${hairline}`,
                              }
                            : {
                                  // Original light-mode card: frosted translucent white.
                                  backgroundColor: lightCardFill,
                                  backgroundImage:
                                      'linear-gradient(135deg, rgba(255,255,255,0.20), rgba(255,255,255,0.06))',
                                  border: '1px solid rgba(255, 255, 255, 0.12)',
                                  backdropFilter: lightCardBlur,
                                  WebkitBackdropFilter: lightCardBlur,
                              }),
                        boxShadow: isDark ? 'none' : `0 10px 24px -12px ${alpha(c.text, 0.22)}`,
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontWeight: 700,
                        letterSpacing: '0.01em',
                    },
                },
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        '&.Mui-focusVisible': {
                            outline: `2px solid ${c.blue}`,
                            outlineOffset: 2,
                        },
                    },
                },
            },
        },
    });
};

export const lightTheme = buildTheme('light');
export const darkTheme = buildTheme('dark');

/**
 * Site background behind the section panels. In dark mode the neutral grey
 * circuit-board artwork is blended into the palette background with
 * luminosity; in light mode it is painted unblended in its original color.
 */
export const siteBackground = (theme: Theme, variant: 'circuit' | 'plain' = 'circuit') => {
    const dark = theme.palette.mode === 'dark';
    const image =
        variant === 'circuit'
            ? dark
                ? 'url(/imgs/bgsec1-dark.png)'
                : 'url(/imgs/bgsec1.png)'
            : dark
              ? 'url(/imgs/bg-t-dark.png)'
              : 'url(/imgs/bg-t.png)';

    // Light mode paints the original grey artwork without the palette blend,
    // so the site background keeps its original color.
    return {
        backgroundColor: theme.palette.background.default,
        backgroundImage: image,
        backgroundBlendMode: dark ? 'luminosity' : 'normal',
    } as const;
};

/**
 * Raised look for the large translucent content panels (home sections and the
 * projects page): a thin top highlight, a soft inner glow below it, and a
 * drop shadow.
 */
export const panelShadow = (theme: Theme) =>
    theme.palette.mode === 'dark'
        ? 'inset 0 1px 0 0 rgb(255, 255, 255, 0.07), inset 0 8px 14px -11px rgb(255, 255, 255, 0.22), 0 3px 8px 1px rgb(0, 0, 0, 0.45)'
        : 'inset 0 1px 0 0 rgb(255, 255, 255, 0.9), inset 0 8px 14px -11px rgb(255, 255, 255, 0.95), 0 3px 8px 1px rgb(20, 20, 20, 0.1)';

/** Page-turn overlay colors used by the route transition. */
export const pageFlipColors = (theme: Theme) => {
    const c = palette[theme.palette.mode];
    const dark = theme.palette.mode === 'dark';
    return {
        // Opaque so the old page never shows through; light uses the original
        // near-white transition color.
        sheet: dark ? c.background : '#F2F0EF',
        roll: dark
            ? `linear-gradient(90deg, ${c.background} 0%, ${c.surface} 20%, #4A5560 45%, #6A7682 55%, #4A5560 70%, ${c.surface} 88%, ${c.background} 100%)`
            : `linear-gradient(90deg, #3E2F25 0%, ${c.text} 20%, #8C7462 45%, #A68D79 55%, #8C7462 70%, ${c.text} 88%, #3E2F25 100%)`,
        rollShadow: alpha(dark ? '#07090B' : '#3E2F25', 0.55),
        rollStripe: alpha(dark ? '#07090B' : '#3E2F25', 0.3),
        cap: `radial-gradient(ellipse at center, ${c.gold} 0%, ${c.rust} 60%, #4A2118 100%)`,
    };
};

/**
 * Colors for the inlined unDraw illustrations. Accent shapes use
 * currentColor; ink, grey and screen fills read the CSS variables.
 */
export const illustrationColors = (theme: Theme) => {
    const c = palette[theme.palette.mode];
    const dark = theme.palette.mode === 'dark';
    return {
        accent: c.rust,
        ink: dark ? c.text : '#3E2F25',
        inkSoft: dark ? c.textSecondary : c.text,
        // Light mode keeps the original unDraw whites and greys.
        muted: dark ? '#38434C' : '#E6E6E6',
        mutedStrong: dark ? '#4A5560' : '#CCCCCC',
        screen: dark ? '#2C363E' : '#FFFFFF',
        /** Thin outline strokes; light on dark so they stay visible. */
        outline: dark ? c.text : '#CCCCCC',
        screenSoft: dark ? '#323D46' : '#F2F2F2',
    };
};

/** Browser-drawn surfaces: selection, scrollbars, focus rings. */
export const globalStyles = (theme: Theme) => {
    const c = palette[theme.palette.mode];
    return {
        html: { colorScheme: theme.palette.mode },
        // Mobile Safari tints its status and URL bars with the body color.
        body: { backgroundColor: c.background, color: c.text },
        '::selection': {
            backgroundColor: alpha(c.blue, 0.28),
            color: c.text,
        },
        '*': {
            scrollbarColor: `${alpha(c.text, 0.35)} transparent`,
        },
        ':focus-visible': {
            outline: `2px solid ${c.blue}`,
            outlineOffset: 2,
        },
        a: { textUnderlineOffset: '0.2em' },
    };
};
