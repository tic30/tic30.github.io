import React, { useMemo, useState } from 'react';
import { Box, Paper, useMediaQuery, useTheme } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { dockTestEntries, indeedProjects } from '../../constants';
import { panelShadow } from '../../theme';
import {
    type Orientation,
    ProjectRoller,
    type RollerColors,
    type RollerEntry,
} from './ProjectRoller';

const rollerEntries: RollerEntry[] = [
    ...indeedProjects.map((p) => ({
        name: p.name,
        title: p.title,
        img: p.img,
        to: `/projects/${p.name}`,
    })),
    ...(import.meta.env.DEV ? dockTestEntries : []),
    ...Array.from({ length: 2 }, (_, i) => ({
        name: `coming-${i}`,
        title: 'Coming soon…',
        placeholder: true,
    })),
];

const RollerDock: React.FC<{ currentPage?: string; orientation: Orientation }> = ({
    currentPage,
    orientation,
}) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const activeIndex = rollerEntries.findIndex((e) => e.name === currentPage);
    const [center, setCenter] = useState(Math.max(activeIndex, 0));
    // Spin the routed project to the middle whenever the route changes.
    const [prevActive, setPrevActive] = useState(activeIndex);
    if (prevActive !== activeIndex) {
        setPrevActive(activeIndex);
        if (activeIndex >= 0) setCenter(activeIndex);
    }
    const colors = useMemo<RollerColors>(
        () => ({
            surface: theme.palette.background.paper,
            text: theme.palette.text.primary,
            accent: theme.palette.secondary.main,
            font: String(theme.typography.fontFamily),
        }),
        [theme],
    );

    return (
        <Box
            component="nav"
            aria-label="Projects"
            sx={{
                position: 'relative',
                ...(orientation === 'vertical'
                    ? { width: { sm: 220, md: 280 }, height: '80vh', mt: '10vh' }
                    : { width: '100%', height: '9rem', mt: '4.5rem' }),
                borderRadius: 4,
                '&:focus-within': {
                    outline: `2px solid ${theme.palette.primary.main}`,
                    outlineOffset: orientation === 'vertical' ? 4 : -2,
                },
            }}
        >
            <ProjectRoller
                entries={rollerEntries}
                activeIndex={activeIndex}
                centerIndex={center}
                onCenterChange={setCenter}
                onOpen={(i) => {
                    const to = rollerEntries[i].to;
                    if (to) navigate(to);
                }}
                colors={colors}
                reducedMotion={reducedMotion}
                orientation={orientation}
            />
            {/* Keyboard and screen-reader access: focusing a link spins it in. */}
            <Box component="ul" sx={visuallyHidden}>
                {rollerEntries
                    .filter((e) => !e.placeholder)
                    .map((e) => {
                        const i = rollerEntries.indexOf(e);
                        return (
                            <li key={e.name}>
                                {e.to ? (
                                    <Link
                                        to={e.to}
                                        aria-current={i === activeIndex ? 'page' : undefined}
                                        onFocus={() => setCenter(i)}
                                    >
                                        {e.title}
                                    </Link>
                                ) : (
                                    <button type="button" onFocus={() => setCenter(i)}>
                                        {e.title}
                                    </button>
                                )}
                            </li>
                        );
                    })}
            </Box>
        </Box>
    );
};

const Dock: React.FC = () => {
    const theme = useTheme();
    const location = useLocation();
    const currentPage = location.pathname.split('/').at(-1);
    const isSmUp = useMediaQuery(theme.breakpoints.up('sm'));

    return (
        <Box
            sx={{
                position: ['static', 'sticky'],
                top: 0,
                zIndex: 1,
                height: ['auto', '100vh'],
                pl: ['0', '6.25rem'],
                pb: ['1rem', '0'],
                flexShrink: 0,
            }}
        >
            <RollerDock
                currentPage={currentPage}
                orientation={isSmUp ? 'vertical' : 'horizontal'}
            />
        </Box>
    );
};

const Projects: React.FC = () => (
    <Box sx={{ display: 'flex', flexDirection: ['column', 'row'] }}>
        <Dock />
        <Paper
            sx={{
                position: 'relative',
                zIndex: 1,
                mt: [0, 2],
                pt: 4,
                pb: 10,
                border: 'none',
                borderRadius: 0,
                borderStartStartRadius: [0, '2rem', '5rem'],
                borderEndStartRadius: [0, '2rem', '5rem'],
                boxShadow: panelShadow,
                flexGrow: 1,
                // Same translucent panel as the home page sections.
                backgroundColor: 'background.light',
                backgroundImage: 'none',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
            }}
        >
            <Outlet />
        </Paper>
    </Box>
);

export default Projects;
