export const LINKEDIN = 'https://www.linkedin.com/in/tim-chu-980881a4';

export const GITHUB = 'https://github.com/tic30';

export const RESUME = 'https://drive.google.com/file/d/1bXDjJxRLXtQFc9ffnoZv-sCnxcFigy1Q';

export const globalStyle = {
    h1: {
        fontWeight: 'bold',
    },
    h2: {
        fontWeight: 'bold',
    },
};

export const indeedProjects = [
    {
        name: 'microfe',
        title: 'Micro Frontend @ Indeed',
        description:
            'Design, construct and migrate to Webpack 5 based micro frontend, with GraphQL fragment first architecture.',
        btnText: 'Read more',
        link: '#/projects/microfe',
        img: '/imgs/indeed-oh.png',
    },
    {
        name: 'storybook',
        title: 'Storybook and Chromatic for large org',
        description:
            'Comprehensive visual testing and documentation of UI components using Storybook and Chromatic can work efficiently across teams in large organizations.',
        link: '#/projects/storybook',
        img: '/imgs/storybook.png',
    },
];

// Placeholder cards for exercising the projects roller in `npm run dev` only.
// They have no route: clicking one just spins it to the middle.
export const dockTestEntries = [
    { name: 'test-design-system', title: 'Design System Tokens', img: '/imgs/design-system.png' },
    { name: 'test-a11y', title: 'Accessibility Audit', img: '/imgs/a11y.png' },
    { name: 'test-testing', title: 'Visual Regression Suite', img: '/imgs/testing.png' },
    { name: 'test-apollo', title: 'Apollo Devtools Addon', img: '/imgs/apollo-addon.png' },
    { name: 'test-no-image', title: 'Untitled Side Project' },
    { name: 'test-long-title', title: 'A Very Long Project Title That Needs Wrapping' },
];
