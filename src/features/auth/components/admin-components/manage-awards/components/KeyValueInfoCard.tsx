import { Box, Typography } from '@mui/material';

type Row = {
    label: string;
    value: string;
};

type KeyValueInfoCardProps = {
    readonly title: string;
    readonly rows: Row[];
    readonly footerNote?: string;
};

export default function KeyValueInfoCard({
    title,
    rows,
    footerNote,
}: KeyValueInfoCardProps) {
    return (
        <Box sx={cardSx}>
            <Typography sx={titleSx}>{title}</Typography>

            <Box sx={{ mt: 2 }}>
                {rows.map((row) => (
                    <Box key={row.label} sx={rowSx}>
                        <Typography sx={labelSx}>{row.label}</Typography>
                        <Typography sx={valueSx}>{row.value}</Typography>
                    </Box>
                ))}
            </Box>

            {footerNote && (
                <Typography sx={footerSx}>{footerNote}</Typography>
            )}
        </Box>
    );
}

const cardSx = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    p: 3,
    height: '100%',
};

const titleSx = {
    fontFamily: "DM Sans",
    fontSize: "18px",
    fontWeight: "600",
};

const rowSx = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    mb: 1,
};

const labelSx = {
    fontSize: '14px',
    color: '#374151',
};

const valueSx = {
    fontSize: '14px',
    color: '#111827',
    fontWeight: 500,
};

const footerSx = {
    fontSize: '13px',
    color: '#6B7280',
    mt: 2,
};
