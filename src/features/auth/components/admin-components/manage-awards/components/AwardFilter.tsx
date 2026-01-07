import { Box, Typography, Menu, MenuItem, Grid2 as Grid } from '@mui/material';
import { useState, MouseEvent } from 'react';
import FilterCaret from '@/assets/FilterCaret.svg';

type AwardFilterProps = {
    readonly status: string;
    readonly updates: string;
    readonly onStatusChange: (value: string) => void;
    readonly onUpdatesChange: (value: string) => void;
    readonly onReset: () => void;
};

const STATUS_OPTIONS = [
    { label: 'All', value: 'all' },
    { label: 'Published', value: 'published' },
    { label: 'Drafts', value: 'draft' },
];

const UPDATE_OPTIONS = [
    { label: 'All', value: 'all' },
    { label: 'Update Available', value: 'update_available' },
    { label: 'Already Pushed', value: 'already_pushed' },
    { label: 'No Updates', value: 'no_updates' },
];

export default function AwardFilter({
    status,
    updates,
    onStatusChange,
    onUpdatesChange,
    onReset,
}: AwardFilterProps) {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [currentFilter, setCurrentFilter] =
        useState<'status' | 'updates' | null>(null);

    const open = Boolean(anchorEl);
    const showReset = status !== 'all' || updates !== 'all';

    const handleOpen = (
        e: MouseEvent<HTMLButtonElement>,
        filter: 'status' | 'updates',
    ) => {
        setAnchorEl(e.currentTarget);
        setCurrentFilter(filter);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setCurrentFilter(null);
    };

    const handleSelect = (value: string) => {
        currentFilter === 'status'
            ? onStatusChange(value)
            : onUpdatesChange(value);
        handleClose();
    };

    const options =
        currentFilter === 'status' ? STATUS_OPTIONS : UPDATE_OPTIONS;

    return (
        <Box
            sx={{
                background: '#fff',
                borderRadius: '16px',
                boxShadow: '0px 4px 20px rgba(0,0,0,0.08)',
                p: 3,
            }}
        >
            <Grid container spacing={3} >
                {/* Status */}
                <Grid size={6} >
                    <Typography fontSize={14} fontWeight={500} mb={1}>
                        Status
                    </Typography>
                    <button
                        className="btn btn-white btn-input filter-selectbox"
                        onClick={(e) => handleOpen(e, 'status')}
                    >
                        <span>
                            {STATUS_OPTIONS.find(o => o.value === status)?.label}
                        </span>
                        <img src={FilterCaret} alt="caret" />
                    </button>
                </Grid>

                {/* Awards Updates */}
                <Grid size={6}>
                    <Typography fontSize={14} fontWeight={500} mb={1}>
                        Awards Updates
                    </Typography>
                    <button
                        className="btn btn-white btn-input filter-selectbox"
                        onClick={(e) => handleOpen(e, 'updates')}
                    >
                        <span>
                            {UPDATE_OPTIONS.find(o => o.value === updates)?.label}
                        </span>
                        <img src={FilterCaret} alt="caret" />
                    </button>
                </Grid>

                {/* Reset */}

                <Grid size={12}>
                    <Typography
                        fontSize={14}
                        fontWeight={500}
                        color="#1E88E5"
                        sx={{ cursor: 'pointer' }}
                        onClick={showReset ? onReset : () => { }}

                    >
                        Reset Filter
                    </Typography>
                </Grid>

            </Grid>

            {/* Dropdown */}
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                disableScrollLock
                transitionDuration={0}
                sx={{
                    '& .MuiPaper-root': {
                        borderRadius: '12px',
                        minWidth: anchorEl?.offsetWidth ?? 220,
                        boxShadow: '0px 4px 10px rgba(0,0,0,0.15)',
                    },
                }}
            >
                {options.map(opt => (
                    <MenuItem
                        key={opt.value}
                        onClick={() => handleSelect(opt.value)}
                        sx={{
                            fontSize: 14,
                            '&:hover': {
                                color: '#01ADEF',
                                backgroundColor: 'rgba(1,173,239,0.1)',
                            },
                        }}
                    >
                        {opt.label}
                    </MenuItem>
                ))}
            </Menu>
        </Box>
    );
}
