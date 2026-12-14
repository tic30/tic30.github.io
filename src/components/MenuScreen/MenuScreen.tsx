import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    alpha,
    Box,
    styled,
    Switch,
    type Theme,
    Typography,
    Unstable_TrapFocus as FocusTrap,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { HashLink } from 'react-router-hash-link';
import { type SystemStyleObject } from '@mui/system';
import PersonIcon from '@mui/icons-material/Person';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import SummarizeIcon from '@mui/icons-material/Summarize';
import CoffeeIcon from '@mui/icons-material/Coffee';
import DeveloperBoardIcon from '@mui/icons-material/DeveloperBoard';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import { AnimatePresence, motion } from 'motion/react';
import useScrollDirection from '../../hooks/useScrollDirection';
import { GITHUB, LINKEDIN, RESUME } from '../../constants';
import { palette } from '../../theme';

const MaterialUISwitch = styled(Switch)(({ theme }) => {
    const c = palette[theme.palette.mode];
    return {
        // MUI clips the root; let the thumb's focus ring and hover halo show.
        overflow: 'visible',
        width: 62,
        height: 34,
        padding: 7,
        '& .MuiSwitch-switchBase': {
            margin: 1,
            padding: 0,
            transform: 'translateX(6px)',
            '&.Mui-checked': {
                color: c.text,
                transform: 'translateX(22px)',
                '& .MuiSwitch-thumb:before': {
                    backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
                        c.background,
                    )}" d="M4.2 2.5l-.7 1.8-1.8.7 1.8.7.7 1.8.6-1.8L6.7 5l-1.9-.7-.6-1.8zm15 8.3a6.7 6.7 0 11-6.6-6.6 5.8 5.8 0 006.6 6.6z"/></svg>')`,
                },
                '& + .MuiSwitch-track': {
                    opacity: 1,
                    backgroundColor: alpha(c.blue, 0.45),
                },
            },
        },
        '& .MuiSwitch-thumb': {
            backgroundColor: theme.palette.mode === 'dark' ? c.blue : '#FFFFFF',
            boxShadow: theme.shadows[2],
            transition: theme.transitions.create('box-shadow', { duration: 150 }),
            width: 32,
            height: 32,
            '&::before': {
                content: "''",
                position: 'absolute',
                width: '100%',
                height: '100%',
                left: 0,
                top: 0,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
                    c.rust,
                )}" d="M9.305 1.667V3.75h1.389V1.667h-1.39zm-4.707 1.95l-.982.982L5.09 6.072l.982-.982-1.473-1.473zm10.802 0L13.927 5.09l.982.982 1.473-1.473-.982-.982zM10 5.139a4.872 4.872 0 00-4.862 4.86A4.872 4.872 0 0010 14.862 4.872 4.872 0 0014.86 10 4.872 4.872 0 0010 5.139zm0 1.389A3.462 3.462 0 0113.471 10a3.462 3.462 0 01-3.473 3.472A3.462 3.462 0 016.527 10 3.462 3.462 0 0110 6.528zM1.665 9.305v1.39h2.083v-1.39H1.666zm14.583 0v1.39h2.084v-1.39h-2.084zM5.09 13.928L3.616 15.4l.982.982 1.473-1.473-.982-.982zm9.82 0l-.982.982 1.473 1.473.982-.982-1.473-1.473zM9.305 16.25v2.083h1.389V16.25h-1.39z"/></svg>')`,
            },
        },
        // The real <input> is invisible, so hover and focus draw on the thumb.
        '&:hover .MuiSwitch-thumb': {
            boxShadow: `${theme.shadows[2]}, 0 0 0 6px ${alpha(c.blue, 0.2)}`,
        },
        '& .MuiSwitch-switchBase.Mui-focusVisible .MuiSwitch-thumb': {
            outline: `2px solid ${c.blue}`,
            outlineOffset: 2,
        },
        '& .MuiSwitch-switchBase:hover': {
            backgroundColor: 'transparent',
        },
        '& .MuiSwitch-track': {
            opacity: 1,
            backgroundColor: theme.palette.mode === 'dark' ? alpha(c.gold, 0.6) : '#AAB4BE',
            borderRadius: 20 / 2,
        },
    };
});

const menuList: MenuItemType[] = [
    {
        icon: <PersonIcon />,
        text: 'About Me',
        link: '/#self-intro',
    },
    {
        icon: <DesignServicesIcon />,
        text: 'My work',
        link: '/#work',
        subMenuItems: [
            {
                title: 'Projects',
                pageUrl: '/projects/microfe',
                icon: <DeveloperBoardIcon />,
            },
            {
                title: 'Blogs',
                pageUrl: '/#blogs',
                icon: <AutoStoriesIcon />,
            },
        ],
    },
    {
        icon: <CoffeeIcon />,
        text: 'Connect',
        subMenuItems: [
            {
                icon: <SummarizeIcon />,
                title: 'Resume',
                pageUrl: RESUME,
                external: true,
            },
            {
                icon: <LinkedInIcon />,
                title: 'LinkedIn',
                pageUrl: LINKEDIN,
                external: true,
            },
            {
                icon: <GitHubIcon />,
                title: 'GitHub',
                pageUrl: GITHUB,
                external: true,
            },
        ],
    },
];

export interface SubMenuItemType {
    icon?: React.ReactNode;
    title: React.ReactNode;
    pageUrl: string;
    external?: boolean;
}
export interface MenuItemType {
    icon?: React.ReactNode;
    text: React.ReactNode;
    link?: string;
    subMenuItems?: SubMenuItemType[];
    external?: boolean;
}
export interface MenuScreenType {
    scrollAreaRef: React.RefObject<HTMLDivElement | null>;
    toggleDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const MenuScreen: React.FC<MenuScreenType> = ({ scrollAreaRef, toggleDarkMode }) => {
    const menuTriggerRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    // Which collapsed-rail submenu is shown, by pointer and by keyboard focus.
    const [hoveredSubmenu, setHoveredSubmenu] = useState<number | null>(null);
    const [focusedSubmenu, setFocusedSubmenu] = useState<number | null>(null);
    const isSubmenuShown = (id: number): boolean =>
        open || hoveredSubmenu === id || focusedSubmenu === id;
    const isSmUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('sm'));
    // Collapsed on mobile only the hamburger shows; the rest is clipped out
    // of view, so it also leaves the tab order and the accessibility tree.
    const isHiddenOnMobile = !isSmUp && !open;
    const scrollDir = useScrollDirection(scrollAreaRef);
    const theme = useTheme();
    // Light mode keeps the nav's original white / near-black backgrounds.
    const isLight = theme.palette.mode === 'light';
    const navBg = {
        base: isLight ? '#FFFFFF' : theme.palette.background.default,
        invert: isLight ? 'rgba(20, 20, 20, 0.9)' : theme.palette.background.invert,
        ink: isLight ? '#212121' : theme.palette.text.primary,
    };

    useEffect(() => {
        const sections = document.querySelectorAll('section');
        const scrollListener = () => {
            sections.forEach((current) => {
                const sectionHeight = current.offsetHeight;
                const sectionTop = current.offsetTop - 100;
                const sectionId = current.getAttribute('id');
                if (
                    (scrollAreaRef.current?.scrollTop ?? window.pageYOffset) > sectionTop &&
                    (scrollAreaRef.current?.scrollTop ?? window.pageYOffset) <=
                        sectionTop + sectionHeight
                ) {
                    document
                        .querySelector('.header-menu a[href*="' + sectionId + '"]')
                        ?.classList.add('active');
                } else {
                    document
                        .querySelector('.header-menu a[href*="' + sectionId + '"]')
                        ?.classList.remove('active');
                }
            });
        };
        const scrollRef = scrollAreaRef.current;
        scrollRef?.addEventListener('scroll', scrollListener);

        return () => scrollRef?.removeEventListener('scroll', scrollListener);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const innerSx = useMemo(
        () => ({
            flexDirection: open ? 'row' : 'column',
            alignItems: 'center',
            borderRadius: 2,
            p: open ? '0.5rem 0.35rem' : 1,
            mb: open ? 3 : 1,
            height: open ? '2.5rem' : '3.5rem',
            width: open ? 'auto' : '4.25rem',
            justifyContent: open ? 'flex-start' : 'center',
            textDecoration: 'none',
            color: theme.palette.text.primary,
            '&:hover': {
                cursor: 'pointer',
            },
            '&, &:focus': {
                display: 'flex',
            },
            span: {
                fontSize: open ? '1rem' : '0.75rem',
            },
            '&:hover, &.active, &:focus': {
                backgroundColor:
                    theme.palette.mode === 'dark' && open
                        ? theme.palette.background.light
                        : navBg.base,
                boxShadow: theme.palette.mode === 'dark' ? 0 : 3,
                '> svg, > span': {
                    color: theme.palette.text.primary,
                },
            },
        }),
        [open, isSmUp, theme.palette.mode], // eslint-disable-line react-hooks/exhaustive-deps
    );

    // Keeps focus on the trigger in both directions. A tap on iOS does not
    // focus a div, so the trap's own restore would send focus back to
    // whatever had it before the menu opened.
    const toggleMenu = (): void => {
        setOpen(!open);
        menuTriggerRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
        if (e.code === 'Space' || e.code === 'Enter') {
            toggleMenu();
        }
    };

    // Escape closes the expanded menu and hands focus back to the trigger.
    const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
        if (open && e.key === 'Escape') {
            setOpen(false);
            menuTriggerRef.current?.focus();
        }
    };

    const handleMenuItemClick = (): void => {
        setOpen(false);
        menuTriggerRef.current?.focus();
    };

    /**
     * Element and ARIA props for a top-level item. Linked items are links.
     * An item without a link only groups its submenu: on the collapsed rail
     * it is a disclosure button; in the expanded menu, where every submenu
     * is already shown, it is a plain label.
     */
    const menuItemProps = (item: MenuItemType, id: number) => {
        if (item.link) {
            return { component: HashLink, to: item.link, onClick: handleMenuItemClick };
        }
        if (open) {
            return { component: 'div' } as const;
        }
        return {
            component: 'button',
            type: 'button',
            'aria-expanded': isSubmenuShown(id),
            'aria-controls': `menu-submenu-item-${id}`,
            // Focus already shows the submenu; a click toggles it.
            onClick: () => setFocusedSubmenu((cur) => (cur === id ? null : id)),
        } as const;
    };

    const buttonResetSx = {
        border: 0,
        background: 'none',
        font: 'inherit',
        // Links keep the browser's content-box sizing; buttons default to
        // border-box, which would make this item smaller than its siblings.
        boxSizing: 'content-box',
    } as const;

    // A label is not interactive, so it drops the items' hover and focus look.
    const labelSx = {
        '&:hover': { cursor: 'default' },
        '&:hover, &.active, &:focus': {},
    } as const;

    const menuItemSx = (item: MenuItemType) => {
        if (item.link) return innerSx;
        return open ? { ...innerSx, ...labelSx } : { ...innerSx, ...buttonResetSx };
    };

    const wrapperMobileStyle = {
        overflowX: 'hidden',
        // Open: scroll when the items outgrow the screen, and keep the last
        // one clear of the home indicator.
        overflowY: open ? 'auto' : 'hidden',
        pb: open ? `calc(${theme.spacing(1)} + env(safe-area-inset-bottom))` : 1,
        height: open ? '100%' : '4.5rem',
        width: '100%',
        marginTop: scrollDir === 'DOWN' ? '-4.5rem' : 0,
    } as SystemStyleObject;

    const wrapperSmUpStyle = {
        blockSize: '100vh',
        overflowX: open ? 'hidden' : 'visible',
        overflowY: open ? 'auto' : 'unset',
        width: open ? '24rem' : '6.25rem',
    } as SystemStyleObject;

    const hambergurSmUpStyle = {
        '&:hover': {
            background: navBg.ink,
            '> div': {
                background: open ? navBg.ink : navBg.base,
            },
            '> div::after': {
                background: navBg.base,
            },
        },
    } as SystemStyleObject;

    return (
        // Keeps Tab and Shift+Tab inside the menu while it is expanded.
        // Every close path focuses the trigger itself (toggleMenu, Escape, item
        // clicks), so the trap's restore is off.
        <FocusTrap open={open} disableRestoreFocus>
            <Box
                className="header-menu"
                onKeyDown={handleMenuKeyDown}
                sx={{
                    position: 'absolute',
                    display: 'flex',
                    flexDirection: 'column',
                    top: 0,
                    left: 0,
                    boxSizing: 'border-box',
                    background: open ? navBg.base : 'transparent',
                    p: 1,
                    transition: '0.2s',
                    flexShrink: 0,
                    zIndex: 10,
                    boxShadow: open ? 5 : 'none',
                    ...(isSmUp ? wrapperSmUpStyle : wrapperMobileStyle),
                }}
            >
                <Box
                    ref={menuTriggerRef}
                    tabIndex={0}
                    onKeyDown={handleKeyDown}
                    onClick={toggleMenu}
                    sx={{
                        cursor: 'pointer',
                        position: 'relative',
                        zIndex: 13,
                        boxSizing: 'border-box',
                        height: '4.5rem',
                        width: 'calc(100% + 1rem)',
                        transition: 'width 0.2s',
                        mt: -1,
                        ml: -1,
                        mb: 2,
                        p: 3,
                        ...(isSmUp
                            ? hambergurSmUpStyle
                            : // Mobile: a translucent bar across the full width.
                              { background: alpha(navBg.base, 0.5) }),
                        '&:hover': {
                            background: theme.palette.background.light,
                        },
                        // The trigger fills the menu's clipped box edge to edge, so
                        // an outside ring would be cut off; draw it inside instead.
                        '&:focus-visible': {
                            outlineOffset: -4,
                        },
                    }}
                >
                    <Box
                        sx={{
                            width: '20px',
                            height: '2px',
                            margin: '8px 8px 16px',
                            position: 'relative',
                            transition: 'background-color 320ms ease-in-out',
                            '&::before, &::after': {
                                content: '" "',
                                display: 'block',
                                width: '120%',
                                height: '2px',
                                backgroundColor: navBg.invert,
                                position: 'absolute',
                                transition:
                                    'transform 320ms ease-in-out, background-color 200ms ease-in-out',
                            },
                            '&::before': {
                                transformOrigin: 'top right',
                                transform: open ? 'rotate(45deg) translate(4px, 14px)' : '',
                            },
                            '&::after': {
                                transformOrigin: 'bottom right',
                                top: '8px',
                                transform: open ? 'rotate(-45deg) translate(4px, -14px)' : '',
                            },
                        }}
                    />
                </Box>
                <Box sx={{ flexGrow: 1 }} inert={isHiddenOnMobile}>
                    <AnimatePresence>
                        {menuList.map((item, id) => (
                            <Box
                                key={`menu-item-${id}`}
                                sx={{ position: 'relative' }}
                                onMouseEnter={() => setHoveredSubmenu(id)}
                                onMouseLeave={() => setHoveredSubmenu(null)}
                                onFocus={() => setFocusedSubmenu(id)}
                                onBlur={(e) => {
                                    if (!e.currentTarget.contains(e.relatedTarget)) {
                                        setFocusedSubmenu(null);
                                    }
                                }}
                                onKeyDown={(e) => {
                                    // Escape folds a rail submenu back to its trigger.
                                    if (!open && e.key === 'Escape' && focusedSubmenu === id) {
                                        e.currentTarget
                                            .querySelector<HTMLElement>(
                                                ':scope > a, :scope > button',
                                            )
                                            ?.focus();
                                        setFocusedSubmenu(null);
                                    }
                                }}
                            >
                                <Box {...menuItemProps(item, id)} sx={menuItemSx(item)}>
                                    <Box
                                        component={motion.div}
                                        layout="position"
                                        transition={{ duration: 0.2 }}
                                        sx={open ? { mx: 2 } : {}}
                                    >
                                        {item.icon}
                                    </Box>
                                    <Typography
                                        id={`menu-item-label-${id}`}
                                        layout="position"
                                        component={motion.span}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {item.text}
                                    </Typography>
                                </Box>
                                {item.subMenuItems && (
                                    <Box
                                        id={`menu-submenu-item-${id}`}
                                        role="group"
                                        aria-labelledby={`menu-item-label-${id}`}
                                        sx={{
                                            position: open ? 'relative' : 'absolute',
                                            left: open ? 0 : 'calc(100% - 1rem)',
                                            pl: '2rem',
                                            top: 0,
                                            display: isSubmenuShown(id) ? 'flex' : 'none',
                                            zIndex: 1,
                                            mb: 3,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexGrow: 1,
                                                flexDirection: 'column',
                                                pl: open ? '0.4rem' : 0,
                                                '> a': {
                                                    backgroundColor: open ? 'none' : navBg.base,
                                                    color: theme.palette.text.primary,
                                                    fontSize: '0.875rem',
                                                    py: open ? 1 : 2,
                                                    px: 3,
                                                    mb: 1,
                                                    whiteSpace: 'nowrap',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    borderRadius: 2,
                                                    boxShadow:
                                                        !open && theme.palette.mode === 'light'
                                                            ? 3
                                                            : 'none',
                                                    textDecoration: 'none',
                                                },
                                                '> a > *:not(:last-child)': {
                                                    mr: 2,
                                                },
                                                '> a:hover, > a:focus': {
                                                    background: open
                                                        ? theme.palette.background.light
                                                        : navBg.invert,
                                                    color: open
                                                        ? theme.palette.text.primary
                                                        : navBg.base,
                                                    boxShadow:
                                                        theme.palette.mode === 'dark' ? 0 : 3,
                                                },
                                            }}
                                        >
                                            {item.subMenuItems.map((page, id) =>
                                                page.external ? (
                                                    <Box
                                                        key={`menu-submenu-item-${id}`}
                                                        component="a"
                                                        href={page.pageUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        {page.icon}
                                                        <Typography component="span">
                                                            {page.title}
                                                        </Typography>
                                                    </Box>
                                                ) : (
                                                    <Box
                                                        key={`menu-submenu-item-${id}`}
                                                        component={HashLink}
                                                        to={page.pageUrl}
                                                        onClick={handleMenuItemClick}
                                                    >
                                                        {page.icon}
                                                        <Typography component="span">
                                                            {page.title}
                                                        </Typography>
                                                    </Box>
                                                ),
                                            )}
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        ))}
                    </AnimatePresence>
                </Box>
                <Box
                    inert={isHiddenOnMobile}
                    sx={{
                        py: 2,
                        pl: 1,
                        pr: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                    }}
                >
                    <MaterialUISwitch
                        checked={theme.palette.mode === 'dark'}
                        slotProps={{ input: { 'aria-label': 'Dark mode' } }}
                        onClick={() => toggleDarkMode((m) => !m)}
                    />
                    {open ? (
                        <Typography
                            component="a"
                            href="/llms.txt"
                            variant="body2"
                            sx={{
                                color: theme.palette.text.secondary,
                                textDecoration: 'none',
                                whiteSpace: 'nowrap',
                                ':hover, :focus-visible': {
                                    color: theme.palette.text.primary,
                                    textDecoration: 'underline',
                                },
                            }}
                        >
                            For AI agents: llms.txt
                        </Typography>
                    ) : null}
                </Box>
            </Box>
        </FocusTrap>
    );
};

export default MenuScreen;
