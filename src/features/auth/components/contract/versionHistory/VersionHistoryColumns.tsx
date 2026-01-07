import React from 'react'
import { TableColumn } from '@/components/ui/admin-common-table/admin-common-table'

interface VersionHistoryData {
    id: number;
    actions: string;
    user: string;
    time: string;
    changes: JSX.Element;
}

export const VersionHistoryColumns: TableColumn<VersionHistoryData>[] = [
    {
        id: 'actions' as keyof VersionHistoryData,
        label: 'Actions',
        sortable: true,
        verticalAlign: 'top',
        customRender: (row: VersionHistoryData) => {
            return <div className="flex items-start"><span className="text-sm text-gray-800">{row?.actions}</span></div>
        }
    },
    {
        id: 'user' as keyof VersionHistoryData,
        label: 'User',
        sortable: true,
        verticalAlign: 'top',
        customRender: (row: VersionHistoryData) => {
            return <div className="flex items-start"><span className="text-sm text-gray-800">{row?.user}</span></div>
        }
    },
    {
        id: 'time' as keyof VersionHistoryData,
        label: 'Time',
        sortable: true,
        verticalAlign: 'top',
        customRender: (row: VersionHistoryData) => {
            return <div className="flex items-start"><span className="text-sm text-gray-800">{row?.time}</span></div>
        }
    },
    {
        id: 'changes' as keyof VersionHistoryData,
        label: 'Changes',
        sortable: true,
        verticalAlign: 'top',
        customRender: (row: VersionHistoryData) => {
            return <div className="flex items-start">{row?.changes}</div>
        }
    },
]