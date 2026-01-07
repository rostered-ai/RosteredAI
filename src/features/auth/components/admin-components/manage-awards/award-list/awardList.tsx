import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import debounce from 'lodash.debounce';
import FairWorkForm from '../fair-work/fairWorkForm';
import FairWorkInstallDrawer from '../fair-work/FairWorkInstallDrawer';
import greenTrueTick from '@/assets/greenTrueTick.svg';
import grayTrueTick from '@/assets/grayTrueTick.svg';
import AwardFilter from "../components/AwardFilter";

type AwardStatus = 'Published' | 'Draft';
type AwardUpdate = 'Updates Available' | 'No Updates' | 'Published';

type AwardRow = {
    id: string;
    awardName: string;
    awardCode: string;
    industry: string;
    lastUpdated: string;
    status: AwardStatus;
    updates: AwardUpdate;
};

const demoData: AwardRow[] = [
    {
        id: '1',
        awardName: 'Aged Care Award',
        awardCode: 'MA000018',
        industry: 'Aged care sector',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
        status: 'Published',
        updates: 'Updates Available',
    },
    {
        id: '2',
        awardName: 'Health Professionals and Support Services (MA000027)',
        awardCode: 'MA000019',
        industry: 'Banking, Finance, and Insurance',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
        status: 'Draft',
        updates: 'No Updates',
    },
    {
        id: '3',
        awardName: 'Health Professionals and Support Services (MA000027) - Copy',
        awardCode: 'MA000046',
        industry: 'Airlines/general aviation',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
        status: 'Published',
        updates: 'Published',
    },
];

const columns: {
    id: any;
    label: string;
    sortable?: boolean;
    customRender?: (row: AwardRow) => JSX.Element | string;
}[] = [
        {
            id: 'awardName',
            label: 'Award Name',
            sortable: true,
            customRender: (row) => (
                <span className="wrap-text">{row.awardName}</span>
            ),
        },
        {
            id: 'awardCode',
            label: 'Code',
            sortable: true,
        },
        {
            id: 'industry',
            label: 'Industry',
            sortable: true,
        },
        {
            id: 'lastUpdated',
            label: 'Last Updated',
            sortable: true,
        },
        {
            id: 'status',
            label: 'Status',
            sortable: true,
            customRender: (row) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img src={row.status === 'Published' ? greenTrueTick : grayTrueTick} alt="update-available" />
                    <span>{row.status}</span>
                </div>
            ),
        },
        {
            id: 'updates',
            label: 'Updates',
            sortable: true,
            customRender: (row) => {
                if (row.updates === 'Updates Available') {
                    return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ color: '#16C47F', fontWeight: 500 }}>
                                Updates Available
                            </span>
                        </div>
                    );
                }

                return <span>{row.updates}</span>;
            },
        },
    ];

const AwardList = () => {
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [order, setOrder] = useState<'asc' | 'desc'>('desc');
    const [orderBy, setOrderBy] = useState<keyof AwardRow>('awardName');
    const [data, setData] = useState<AwardRow[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [statusFilter, setStatusFilter] = useState('all');
    const [updateFilter, setUpdateFilter] = useState('all');

    const [openDrawer, setOpenDrawer] = useState<{
        install: boolean;
        view: boolean;
        selectedAward: AwardRow | null;
    }>({
        install: false,
        view: false,
        selectedAward: null,
    });


    useEffect(() => {
        loadData(searchTerm);
    }, [searchTerm, page, rowsPerPage, order, orderBy]);

    const loadData = (term: string) => {
        setIsLoading(true);

        const filtered = demoData.filter(
            (item) =>
                item.awardName.toLowerCase().includes(term.toLowerCase()) ||
                item.awardCode.toLowerCase().includes(term.toLowerCase()) ||
                item.industry.toLowerCase().includes(term.toLowerCase()),
        );

        setData(filtered);
        setIsLoading(false);
    };

    const debouncedSearch = debounce((value: string) => {
        setSearchTerm(value);
        setPage(1);
    }, 500);


    const canUpdateInstall = (row: AwardRow) =>
        row.status === 'Published' && row.updates === 'Updates Available';

    const canDuplicateViewHistory = (row: AwardRow) =>
        row.status === 'Published';

    const canEditPublishDelete = (row: AwardRow) =>
        row.status === 'Draft' && row.updates === 'No Updates';

    /* ================= ACTIONS ================= */

    const actions = [
        {
            key: 'updateInstall',
            text: 'Update Install',
            mode: 'edit',
            disable: (row: AwardRow) => !canUpdateInstall(row),
            action: (row: AwardRow) => {
                setOpenDrawer({
                    install: true,
                    view: false,
                    selectedAward: row,
                });
            },
        },
        {
            key: 'duplicate',
            text: 'Duplicate',
            mode: 'edit',
            disable: (row: AwardRow) => !canDuplicateViewHistory(row),
            action: () => { },
        },
        {
            key: 'view',
            text: 'View',
            mode: 'view',
            disable: (row: AwardRow) => !canDuplicateViewHistory(row),
            action: (row: AwardRow) => {
                setOpenDrawer({
                    view: true,
                    install: false,
                    selectedAward: row,
                });
            },
        },
        {
            key: 'edit',
            text: 'Edit',
            mode: 'edit',
            disable: (row: AwardRow) => !canEditPublishDelete(row),
            action: () => { },
        },
        {
            key: 'versionHistory',
            text: 'Version History',
            mode: 'view',
            disable: (row: AwardRow) => !canDuplicateViewHistory(row),
            action: () => { },
        },
        {
            key: 'delete',
            text: 'Delete',
            mode: 'delete',
            disable: (row: AwardRow) => !canEditPublishDelete(row),
            action: () => { },
        },
    ];


    return (
        <>
            <TableFilterSection
                isFilter={true}
                isBulkAction={false}
                onSearchChange={debouncedSearch}
                searchPlaceholderText="Search by award name, code, category"
                filterComponent={
                    <AwardFilter
                        status={statusFilter}
                        updates={updateFilter}
                        onStatusChange={setStatusFilter}
                        onUpdatesChange={setUpdateFilter}
                        onReset={() => {
                            setStatusFilter('all');
                            setUpdateFilter('all');
                        }}
                    />
                }
            />

            <CommonTable
                isLoader={isLoading}
                columns={columns}
                data={data}
                idKey="id"
                page={page}
                rowsPerPage={rowsPerPage}
                totalRows={data.length}
                order={order}
                orderBy={orderBy}
                onPageChange={(event, newPage) => setPage(newPage)}
                onRowsPerPageChange={(newRowsPerPage) => {
                    setPage(1);
                    setRowsPerPage(newRowsPerPage);
                }}
                onRequestSort={(property) => {
                    const isAsc = orderBy === property && order === 'asc';
                    setOrder(isAsc ? 'desc' : 'asc');
                    setOrderBy(property);
                }}
                actions={actions}
            />

            {openDrawer.install && openDrawer.selectedAward && (
                <FairWorkForm
                    open={openDrawer.install}
                    awardData={openDrawer.selectedAward}
                    onClose={() =>
                        setOpenDrawer({
                            install: false,
                            view: false,
                            selectedAward: null,
                        })
                    }
                />
            )}

            {openDrawer.view && openDrawer.selectedAward && (
                <FairWorkInstallDrawer
                    open={openDrawer.view}
                    awardData={openDrawer.selectedAward}
                    onClose={() =>
                        setOpenDrawer({
                            view: false,
                            install: false,
                            selectedAward: null,
                        })
                    }
                />
            )}
        </>
    );
};

export default AwardList;
