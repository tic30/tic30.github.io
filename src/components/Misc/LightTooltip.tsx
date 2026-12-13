import { styled } from '@mui/material/styles';
import Tooltip, { type TooltipProps, tooltipClasses } from '@mui/material/Tooltip';

const LightTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip classes={{ popper: className }} arrow placement="bottom-start" {...props} />
))(({ theme }) => {
    // Light mode keeps the original white popup.
    const bg = theme.palette.mode === 'dark' ? theme.palette.background.default : '#FFFFFF';
    return {
        [`& .${tooltipClasses.tooltip}`]: {
            backgroundColor: bg,
            color: theme.palette.text.primary,
            boxShadow: theme.shadows[3],
            fontSize: '1rem',
            lineHeight: 1.5,
            borderRadius: 8,
            padding: 16,
        },
        [`& .${tooltipClasses.arrow}::before`]: {
            backgroundColor: bg,
            boxShadow: theme.shadows[3],
        },
    };
});

export default LightTooltip;
