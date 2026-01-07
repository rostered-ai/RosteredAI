import { useState } from 'react';

export const useDialogs = () => {
    const [openArchive, setOpenArchive] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);

    return {
        openArchive,
        openDelete,
        openArchiveDialog: () => setOpenArchive(true),
        closeArchiveDialog: () => setOpenArchive(false),
        openDeleteDialog: () => setOpenDelete(true),
        closeDeleteDialog: () => setOpenDelete(false),
    };
};
