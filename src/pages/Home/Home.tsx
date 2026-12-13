import { Container, Box, Typography } from '@mui/material';
import Hero from '../../components/Hero';
import HeroIllustration from '../../components/Hero/HeroIllustration';
import EverpurePage from '../../components/EverpurePage';
import EverpureIllustration from '../../components/EverpurePage/EverpureIllustration';
import MfeIllustration from '../../components/EverpurePage/MfeIllustration';
import McpIllustration from '../../components/EverpurePage/McpIllustration';
import { illustrationVars } from '../../components/Misc/illustrationVars';
import IndeedPage from '../../components/IndeedPage';
import OtherWorks from '../../components/OtherWorks';
import Blogs from '../../components/Blogs';
import { sectionHeaderSX } from './Home.style';
import { panelShadow } from '../../theme';

const Home: React.FC = () => {
    return (
        <Box
            sx={{
                paddingTop: [8, 4],
                paddingLeft: ['0', '6.25rem'],
                backgroundSize: 'cover',
                backgroundRepeat: 'no-repeat',
                backgroundAttachment: 'fixed',
                backgroundPosition: 'left top',
            }}
        >
            <Box
                component="section"
                id="self-intro"
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    paddingBlockStart: [2, 2, 4],
                    paddingBlockEnd: 8,
                }}
            >
                <Hero
                    visual={
                        <Box sx={(theme) => ({ display: 'flex', ...illustrationVars(theme) })}>
                            <HeroIllustration />
                        </Box>
                    }
                />
            </Box>
            {/* One raised panel behind the work and blogs sections, so no seam
                shows between them. */}
            <Box
                sx={{
                    backgroundColor: 'background.light',
                    boxShadow: panelShadow,
                    borderStartStartRadius: ['2rem', '2rem', '5rem'],
                    borderEndStartRadius: ['2rem', '2rem', '5rem'],
                }}
            >
                <Box component="section" id="work">
                    <Container sx={sectionHeaderSX} maxWidth="xl">
                        <Typography variant="h2">My work</Typography>
                    </Container>
                    <Container maxWidth="xl" sx={{ overflow: 'hidden' }}>
                        <EverpurePage
                            illustrations={{
                                rag: <EverpureIllustration />,
                                mfe: <MfeIllustration />,
                                mcp: <McpIllustration />,
                            }}
                        />
                        <IndeedPage />
                        <OtherWorks />
                    </Container>
                </Box>
                <Box component="section" id="blogs" sx={{ pb: '7rem' }}>
                    <Container maxWidth="xl">
                        <Blogs />
                    </Container>
                </Box>
            </Box>
        </Box>
    );
};

export default Home;
