import {
    IconButton,
    Menu,
    MenuItem,
    ListItemText,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useState } from 'react';

type ActionItem = {
    readonly label: string;
    readonly disabled?: boolean;
    readonly danger?: boolean;
    readonly onClick?: () => void;
};

type ActionMenuProps = {
    readonly actions: ActionItem[];
};

function ActionMenu({ actions }: ActionMenuProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const open = Boolean(anchorEl);

    const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(e.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <>
            <IconButton size="small" onClick={handleOpen}>
                <MoreVertIcon />
            </IconButton>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                {actions.map((action) => (
                    <MenuItem
                        key={action.label}
                        disabled={action.disabled}
                        onClick={() => {
                            handleClose();
                            action.onClick?.();
                        }}
                        sx={{
                            color: action.danger ? 'error.main' : 'text.primary',
                        }}
                    >
                        <ListItemText>{action.label}</ListItemText>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

export default ActionMenu;
