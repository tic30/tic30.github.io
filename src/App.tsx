import React, { useEffect, useRef, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import {
    ThemeProvider,
    Box,
    GlobalStyles,
    useMediaQuery,
    type Theme,
    styled,
    useTheme,
} from '@mui/material';
import Home from './pages/Home';
import Footer from './components/Footer';
import MenuScreen from './components/MenuScreen';
import { globalStyle } from './constants';
import { PageFlip } from './components/PageFlip';
import { StockTrack } from './widgets/StockTrack';
import { darkTheme, globalStyles, lightTheme, siteBackground } from './theme';
const Projects = React.lazy(() => import('./components/Projects'));
const Storybook = React.lazy(() => import('./pages/Storybook'));
const IndeedMicroFE = React.lazy(() => import('./pages/IndeedMicroFE'));

const StyledMainContent = styled(Box)(({ theme }) => ({
    width: '100%',
    overflowY: 'auto',
    ...siteBackground(theme),
}));

const PageContent: React.FC<{
    toggleDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}> = ({ toggleDarkMode }) => {
    const scrollAreaRef = useRef<HTMLDivElement | null>(null);
    const theme = useTheme();
    const isSmUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('sm'));

    return (
        <>
            <Box
                sx={{
                    display: 'flex',
                    position: 'fixed',
                    width: '100%',
                    // dvh follows Safari's visible height as its URL bar shows
                    // and hides; vh is the tallest case and runs under the bar.
                    height: '100dvh',
                    overflow: 'hidden',
                    flexDirection: isSmUp ? 'row' : 'column',
                    color: theme.palette.text.primary,
                    // Safari tints its status bar with this fixed box's color.
                    backgroundColor: theme.palette.background.default,
                    ...globalStyle,
                }}
            >
                <MenuScreen scrollAreaRef={scrollAreaRef} toggleDarkMode={toggleDarkMode} />
                <StyledMainContent ref={scrollAreaRef}>
                    <PageFlip
                        render={(loc) => (
                            <Routes location={loc}>
                                <Route path="/" element={<Home />} />
                                <Route path="/projects" element={<Projects />}>
                                    <Route
                                        path="microfe"
                                        element={<IndeedMicroFE scrollAreaRef={scrollAreaRef} />}
                                    />
                                    <Route
                                        path="storybook"
                                        element={<Storybook scrollAreaRef={scrollAreaRef} />}
                                    />
                                    <Route
                                        index
                                        path="*"
                                        element={<Navigate to="microfe" replace />}
                                    />
                                </Route>
                                <Route path="/stocktrack" element={<StockTrack />} />
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        )}
                    />
                    <Footer scrollAreaRef={scrollAreaRef} />
                </StyledMainContent>
            </Box>
        </>
    );
};

const App: React.FC = () => {
    const [darkMode, toggleDarkMode] = useState(
        () =>
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches,
    );

    useEffect(() => {
        const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (link) link.href = darkMode ? '/favicon_dark.svg' : '/favicon.svg';
    }, [darkMode]);

    useEffect(() => {
        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (e: MediaQueryListEvent) => toggleDarkMode(e.matches);
        mql.addEventListener('change', handler);
        return () => mql.removeEventListener('change', handler);
    }, []);

    return (
        <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
            <GlobalStyles styles={globalStyles} />
            <Router>
                <PageContent toggleDarkMode={toggleDarkMode} />
            </Router>
        </ThemeProvider>
    );
};

export default App;
