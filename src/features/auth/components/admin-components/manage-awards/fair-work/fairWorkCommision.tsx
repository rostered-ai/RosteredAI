import { useEffect, useState } from 'react';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import TableFilterSection from '@/components/ui/table-filter-section/table-filter-section';
import debounce from 'lodash.debounce';
import FairWorkForm from "./fairWorkForm";
import FairWorkInstallDrawer from "./FairWorkInstallDrawer";
import { FairWorkAward } from "../type";


const demoData: FairWorkAward[] = [
    {
        id: '1',
        awardName: 'Aged Care Award',
        awardCode: 'MA000018',
        industry: 'Aged care sector',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
    },
    {
        id: '2',
        awardName: 'Health Professionals and Support Services (MA000027)',
        awardCode: 'MA000019',
        industry: 'Banking, Finance, and Insurance',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
    },
    {
        id: '3',
        awardName: 'Health Professionals and Support Services (MA000027) - Copy',
        awardCode: 'MA000046',
        industry: 'Airlines/general aviation',
        lastUpdated: 'Jan 03 2025 - 12:18 PM',
    },
];

const columns: {
    id: any;
    label: string;
    sortable?: boolean;
    customRender?: (row: FairWorkAward) => JSX.Element | string;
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
    ];

const FairWorkCommision = () => {
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [order, setOrder] = useState<'asc' | 'desc'>('desc');
    const [orderBy, setOrderBy] = useState<keyof FairWorkAward>('awardName');
    const [data, setData] = useState<FairWorkAward[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedRows, setSelectedRows] = useState<string[]>([]);

    const [openDrawer, setOpenDrawer] = useState<{
        install: boolean;
        view: boolean;
        selectedAward: any;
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

    const actions = [
        {
            key: 'install',
            text: 'Install',
            mode: 'edit',
            action: (row: any) => {
                setOpenDrawer({
                    install: true,
                    view: false,
                    selectedAward: row,
                });
            },
        },
        {
            key: 'view',
            text: 'View',
            mode: 'view',
            action: (row: any) => {
                setOpenDrawer({
                    view: true,
                    install: false,
                    selectedAward: row,
                });
            },
        },
    ];

    const bulkActions = [
        {
            text: 'Send Email',
            action: () => { },
            mode: 'approve-leaves-bulk',
        },
        {
            text: 'Active Users',
            action: () => { },
            mode: 'approve-leaves-bulk',
        },
        {
            text: 'Deactive Users',
            action: () => { },
            mode: 'approve-leaves-bulk',
        },
        {
            text: 'Reset Password',
            action: () => { },
            mode: 'approve-leaves-bulk',
        },
        {
            text: 'Delete Account',
            action: () => { },
            mode: 'approve-leaves-bulk',
        },
    ];

    const handleSelectRow = (id: string) => {
        setSelectedRows((prev) =>
            prev.includes(id)
                ? prev.filter((rowId) => rowId !== id)
                : [...prev, id],
        );
    };

    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            setSelectedRows(data.map((row) => row.id));
        } else {
            setSelectedRows([]);
        }
    };


    return (
        <>
            <TableFilterSection
                isBulkAction
                actions={bulkActions}
                isFilter={false}
                onSearchChange={debouncedSearch}
                searchPlaceholderText="Search by award name, code, category"
            />

            <CommonTable
                isLoader={isLoading}
                columns={columns}
                data={data}
                idKey="id"
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                selectedRows={selectedRows}
                isBulkAction={true}
                bulkAction={bulkActions}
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
            {openDrawer.install && (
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

            {openDrawer.view && (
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

export default FairWorkCommision;
