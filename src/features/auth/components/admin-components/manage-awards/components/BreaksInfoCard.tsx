import { Box, Typography } from '@mui/material';

type BreaksInfoCardProps = {
    readonly title: string;
    readonly subtitle: string;
    readonly rules: string[];
};

export default function BreaksInfoCard({
    title,
    subtitle,
    rules,
}: BreaksInfoCardProps) {
    return (
        <Box sx={cardSx}>
            <Typography sx={titleSx}>{title}</Typography>

            <Typography sx={subtitleSx}>{subtitle}</Typography>

            <Box sx={{ mt: 2 }}>
                {rules.map((rule) => (
                    <Typography key={rule} sx={ruleSx}>
                        {rule}
                    </Typography>
                ))}
            </Box>
        </Box>
    );
}

const cardSx = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
};

const titleSx = {
    fontSize: '16px',
    fontWeight: 600,
    color: '#111827',
};

const subtitleSx = {
    fontSize: '14px',
    color: '#374151',
    mt: 1,
};

const ruleSx = {
    fontSize: '14px',
    color: '#111827',
    mb: 1,
};
