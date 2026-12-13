import React from 'react';
import { Box, Chip, Paper, Stack, Typography, useMediaQuery } from '@mui/material';
import { topStorySx, storiesSx, storyDivider } from './IndeedPage.style';
import { type Theme } from '@mui/system';
import { indeedProjects } from '../../constants';
import BlogCard from '../Blogs/BlogCard';
import { chipColors } from '../../theme';

type ChipColor = 'primary' | 'secondary' | 'warning';

const indeedStories: { title: string; chips: string[]; chipColor: ChipColor; content: string }[] = [
    {
        title: 'Maintain UI Component Library @Indeed',
        chips: ['Community'],
        chipColor: 'primary',
        content:
            'I maintain one of the mostly adopted Indeed internal UI libraries. It is community based and I am there to encourage and guide contributors. We made sure each library has clear documentation and passes the highest standard of code quality, performance and accessibility check.',
    },
    {
        title: 'Improve engineering efficiency',
        chips: ['Productivity'],
        chipColor: 'secondary',
        content:
            'As a developer, I constantly look for ways to improve code quality and dev experience. I adopt patterns, technologies and introduce tools to help speed up the engineering process, increase test coverage, create test plans, automate pipelines, track errors and monitor performance.',
    },
    {
        title: 'Explore, learn and grow together',
        chips: ['Leadership'],
        chipColor: 'warning',
        content:
            'I actively research on useful new gadgets in open source community and bring them to the company. Meanwhile, I organize ad hoc training and knowledge sharing sessions to onboard new members, learn from each other and share insights towards the future of front end.',
    },
];

const IndeedPage: React.FC = () => {
    const isSmUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'));
    const paperSx = {
        ...topStorySx.outer,
        ...(isSmUp
            ? {}
            : {
                  p: 2,
                  flexDirection: 'column',
              }),
    };
    const imgSx = {
        ...topStorySx.img,
        ...(isSmUp
            ? {}
            : {
                  maxWidth: '100%',
              }),
    };

    return (
        <>
            <Typography variant="h4" sx={{ pb: 4 }}>
                UX Developer @ Indeed
            </Typography>
            <Typography sx={{ mb: 5 }}>
                I worked at Indeed as a UX Developer, with a role of front end contributor and
                design-engineering coordinator in the team. My work supported the front end product
                iterations, guided the development of reusable UI component library, and grew our
                community by leading innovations and coordinating across functions and teams.
            </Typography>
            <Paper sx={paperSx}>
                <Box>
                    <Typography variant="h5" sx={{ mb: 4 }}>
                        Build the platform for{' '}
                        <Box component="span" sx={{ color: 'text.success' }}>
                            every employer
                        </Box>
                    </Typography>
                    <Typography sx={{ mb: 3 }}>
                        In employer team, I focus on presenting{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            easy to use
                        </Box>{' '}
                        flow and features for employers to post a job and manage postings.
                    </Typography>
                    <Typography sx={{ mb: 3 }}>
                        I build onboarding pages that boost initial{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            engagement
                        </Box>{' '}
                        from small, medium businesses and enterprises.
                    </Typography>
                    <Typography>
                        I craft story-telling features in employers' job dashboard to increase
                        employers'{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            awareness
                        </Box>{' '}
                        of Indeed features and help them quickly{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            navigate
                        </Box>{' '}
                        to the right action to get the most hires.
                    </Typography>
                </Box>
                <Box
                    component="img"
                    src="/imgs/indeed-illstration1.png"
                    alt="indeed"
                    aria-hidden
                    sx={imgSx}
                />
            </Paper>
            <Paper sx={paperSx}>
                <Box
                    component="img"
                    src="/imgs/indeed-illstration2.png"
                    alt="indeed"
                    aria-hidden
                    sx={{
                        ...imgSx,
                        ...(isSmUp
                            ? {}
                            : {
                                  order: 1,
                                  mx: -2,
                                  maxWidth: 'calc(100% + 2rem)',
                              }),
                    }}
                />
                <Box>
                    <Typography variant="h5" sx={{ mb: 4 }}>
                        <Box component="span" sx={{ color: 'text.success' }}>
                            One
                        </Box>{' '}
                        Experience
                    </Typography>
                    <Typography sx={{ mb: 3 }}>
                        Working in UX org, I push towards consistent user experience across Indeed
                        products.
                    </Typography>
                    <Typography sx={{ mb: 3 }}>
                        I advocate the adoption of the latest design and UI libraries across teams,
                        identify broken experiences and coordinate with engineers and other UX
                        Developers to fix them.
                    </Typography>
                    <Typography>
                        My believe is that the best way to build customer trust and brand
                        recognition is through{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            consistent
                        </Box>{' '}
                        visual presentation,{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            high quality
                        </Box>{' '}
                        content, and{' '}
                        <Box component="span" sx={{ color: 'text.warning' }}>
                            productive
                        </Box>{' '}
                        features.
                    </Typography>
                </Box>
            </Paper>
            <Typography variant="h5" sx={storyDivider}>
                Project showcases
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gap: 3,
                    mb: 5,
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                }}
            >
                {indeedProjects.map((p, id) => (
                    <BlogCard key={`blog-accordion-${id}`} blog={p} />
                ))}
            </Box>
            <Typography variant="h5" sx={storyDivider}>
                I've also been doing...
            </Typography>
            <Box
                sx={{
                    ...storiesSx.wrapper,
                    mb: 8,
                    ...(isSmUp
                        ? {}
                        : {
                              flexDirection: 'column',
                          }),
                }}
            >
                {indeedStories.map((story, i) => (
                    <Paper sx={storiesSx.paper} key={i}>
                        <Box sx={storiesSx.titleWrapper}>
                            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                                {story.chips.map((chip, id) => (
                                    <Chip
                                        key={`chip-${id}`}
                                        label={chip}
                                        size="small"
                                        sx={{
                                            bgcolor: chipColors[story.chipColor],
                                            color: chipColors.text,
                                        }}
                                    />
                                ))}
                            </Stack>
                            <Typography variant="h5">{story.title}</Typography>
                        </Box>
                        <Typography>{story.content}</Typography>
                    </Paper>
                ))}
            </Box>
        </>
    );
};

export default IndeedPage;
