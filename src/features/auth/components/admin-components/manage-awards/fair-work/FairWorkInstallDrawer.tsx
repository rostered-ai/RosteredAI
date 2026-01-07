import { Box, Typography, Grid2 as Grid } from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import CommonTable from '@/components/ui/admin-common-table/admin-common-table';
import greenTick from '@/assets/greenTick.svg';
import KeyValueInfoCard from '../components/KeyValueInfoCard';
import BreaksInfoCard from '../components/BreaksInfoCard';
import { useEffect, useState } from "react";
import { ColumnDef, FairWorkInstallDrawerProps } from "../type";

const cardSx = {
    borderRadius: '16px',
    p: 2.5,
    backgroundColor: '#FFF',
};

const tickRowSx = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mt: 1.5,
};

const tableWrapperSx = {
    width: '100%',
    maxHeight: 260,
    overflowX: 'auto',
    overflowY: 'auto',
    border: '1px solid #E4E4E4',
    borderRadius: '14px',
    '&::-webkit-scrollbar': {
        display: 'none',
    },
};

const payRateColumns: ColumnDef[] = [
    { id: 'level', label: 'Employee Classification', sortable: true, customRender: (row) => row.level },
    { id: 'weekly', label: 'Minimum weekly rate (full-time)', sortable: true, customRender: (row) => row.weekly },
    { id: 'hourly', label: 'Minimum hourly rate', sortable: true, customRender: (row) => row.hourly },
];

const payRateData = [
    { level: 'Level 1', weekly: '$945.10', hourly: '$24.87' },
    { level: 'Level 2', weekly: '$982.50', hourly: '$25.86' },
    { level: 'Level 3', weekly: '$1020.30', hourly: '$26.85' },
    { level: 'Level 4', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 5', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 6', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 7', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 8', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 9', weekly: '$1032.30', hourly: '$27.17' },
    { level: 'Level 10', weekly: '$1032.30', hourly: '$27.17' },
];

const allowanceColumns: ColumnDef[] = [
    { id: 'allowance', label: 'Allowance' },
    { id: 'conditions', label: 'Conditions' },
    { id: 'when', label: 'When' },
    { id: 'rate', label: 'Rate' },
];

const allowanceData = [
    {
        allowance: 'Heat allowance',
        conditions: '40 to 46 degrees',
        when: 'Every Day',
        rate: '$0.56',
    },
    {
        allowance: 'Heat allowance',
        conditions: '46+ degrees',
        when: 'Every Day',
        rate: '$0.67',
    },
];

const expenseColumns: ColumnDef[] = [
    { id: 'allowance', label: 'Allowance' },
    { id: 'rate', label: 'Rate' },
    { id: 'payable', label: 'Payable' },
];

const expenseData = [
    {
        allowance: 'Uniform allowance (per shift)',
        rate: '$1.23',
        payable: 'Per Shift',
    },
    {
        allowance: 'Uniform allowance (per week)',
        rate: '$6.24',
        payable: 'Per Week',
    },
];


export default function FairWorkInstallDrawer({
    open,
    onClose,
    awardData,
    getData = false
}: Readonly<FairWorkInstallDrawerProps>) {
    const actions = [
        { label: 'Cancel', variant: 'dark', onClick: onClose },
        {
            label: 'Install And Configure',
            variant: 'primary',
            onClick: () => {
                console.log('INSTALL AWARD', awardData);
                onClose();
            },
        },
    ];

    const htmlContent = `<div>
    <p>
    Award will update annually every financial year, or when any changes need to be made.
</p>

<h2>Employment Levels</h2>
<ul>
    <li>Apprentice</li>
    <li>Casual</li>
    <li>Casual Cleaner</li>
    <li>Casual Cleaner Shiftworker</li>
    <li>Casual Shiftworker</li>
    <li>Full Time</li>
    <li>Full Time Shiftworker</li>
    <li>Part Time</li>
    <li>Part Time Shiftworker</li>
    <li>Salaried</li>
</ul>

<h2>Employee Classifications</h2>
<ul>
    <li>Junior Cooking Apprentice 1st Year After 2014 Completed Year 12</li>
    <li>Junior Cooking Apprentice 1st Year After 2014 Not Completed Year 12</li>
    <li>Junior Cooking Apprentice 2nd Year After 2014 Completed Year 12</li>
    <li>Junior Cooking Apprentice 2nd Year After 2014 Not Completed Year 12</li>
    <li>Junior Cooking Apprentice 3rd Year After 2014 Completed Year 12</li>
    <li>Junior Cooking Apprentice 3rd Year After 2014 Not Completed Year 12</li>

    <li>Junior Dental Technician Apprentice 1st Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 1st Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 2nd Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 2nd Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 3rd Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 3rd Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 4th Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 4th Year After 2015 Not Completed Year 12</li>

    <li>Junior Gardening and Landscaping Apprentice 1st Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 1st Year After 2015 Not Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 2nd Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 2nd Year After 2015 Not Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 3rd Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 3rd Year After 2015 Not Completed Year 12</li>

    <li>Junior Dental Technician Apprentice 1st Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 1st Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 2nd Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 2nd Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 3rd Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 3rd Year After 2015 Not Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 4th Year After 2015 Completed Year 12</li>
    <li>Junior Dental Technician Apprentice 4th Year After 2015 Not Completed Year 12</li>
    
     <li>Junior Gardening and Landscaping Apprentice 1st Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 1st Year After 2015 Not Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 2nd Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 2nd Year After 2015 Not Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 3rd Year After 2015 Completed Year 12</li>
    <li>Junior Gardening and Landscaping Apprentice 3rd Year After 2015 Not Completed Year 12</li>

    <li>Support Services Level 1</li>
    <li>Support Services Level 2</li>
</ul>
    </div>`

    const [pagination, setPagination] = useState<any>({
        payRates: { page: 0, rowsPerPage: 5, totalRows: payRateData.length },
        allowances: { page: 0, rowsPerPage: 5, totalRows: allowanceData.length },
        expenses: { page: 0, rowsPerPage: 5, totalRows: expenseData.length },
    });

    const handlePageChange = (table: string, newPage: number) => {
        setPagination((prev: any) => ({
            ...prev,
            [table]: { ...prev[table], page: newPage },
        }));
    };

    const handleRowsPerPageChange = (table: string, event: React.ChangeEvent<HTMLInputElement>) => {
        setPagination((prev: any) => ({
            ...prev,
            [table]: { ...prev[table], rowsPerPage: Number.parseInt(event.target.value, 10), page: 0 },
        }));
    };

    const getPayRates = () => {
        const start = pagination.payRates.page * pagination.payRates.rowsPerPage;
        const end = start + pagination.payRates.rowsPerPage;
        return payRateData.slice(start, end);
    };
    const getAllowances = () => {
        const start = pagination.allowances.page * pagination.allowances.rowsPerPage;
        const end = start + pagination.allowances.rowsPerPage;
        return allowanceData.slice(start, end);
    };
    const getExpenses = () => {
        const start = pagination.expenses.page * pagination.expenses.rowsPerPage;
        const end = start + pagination.expenses.rowsPerPage;
        return expenseData.slice(start, end);
    };

    useEffect(() => {
        if (getData) {
            const payRates = getPayRates();
            const allowances = getAllowances();
            const expenses = getExpenses();
            setPagination((prev: any) => ({
                ...prev,
                payRates,
                allowances,
                expenses,
            }));
        }

    }, [pagination])

    return (
        <PrimaryOffCanvas
            title={`New Updates: ${awardData.awardName}`}
            width="2130px"
            side="right"
            open={open}
            onClose={onClose}
            actions={actions}
        >
            <Box sx={{ display: 'flex', height: '100%' }}>
                {/* ================= LEFT ================= */}
                <Box
                    sx={{
                        width: '38%',
                        backgroundColor: '#fff',
                        overflowY: 'auto',
                        px: 3,
                        py: 3,
                        borderRight: '1px solid #e5e7eb',
                        '&::-webkit-scrollbar': {
                            display: 'none',
                        },
                        msOverflowStyle: 'none',
                        scrollbarWidth: 'none',
                    }}
                >
                    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
                </Box>


                {/* ================= RIGHT ================= */}
                <Box sx={{
                    width: '62%', overflowY: 'auto', px: 3, py: 3, '&::-webkit-scrollbar': {
                        display: 'none',
                    },
                }}>
                    {/* ---- INFO CARDS ---- */}
                    <Grid container spacing={2} mb={3}>
                        <Grid size={6}>
                            <KeyValueInfoCard
                                title="Ordinary Business Hours"
                                rows={[
                                    { label: 'Monday:', value: '6:00 AM to 6:30 PM' },
                                    { label: 'Tuesday:', value: '6:00 AM to 6:30 PM' },
                                    { label: 'Wednesday:', value: '6:00 AM to 6:30 PM' },
                                    { label: 'Thursday:', value: '6:00 AM to 6:30 PM' },
                                    { label: 'Friday:', value: '6:00 AM to 6:30 PM' },
                                    { label: 'Saturday:', value: 'None' },
                                    { label: 'Sunday:', value: 'None' },
                                ]}
                                footerNote="Ordinary hours span 7 consecutive days"
                            />
                        </Grid>

                        <Grid size={6}>
                            <KeyValueInfoCard
                                title="Maximum Shift Length"
                                rows={[
                                    { label: 'Monday:', value: '8 hrs' },
                                    { label: 'Tuesday:', value: '8 hrs' },
                                    { label: 'Wednesday:', value: '8 hrs' },
                                    { label: 'Thursday:', value: '8 hrs' },
                                    { label: 'Friday:', value: '8 hrs' },
                                    { label: 'Saturday:', value: 'N/A' },
                                    { label: 'Sunday:', value: 'N/A' },
                                ]}
                                footerNote="Overtime after 38 hours/week. Minimum 10 hours between shifts."
                            />
                        </Grid>

                        <Grid size={6}>
                            <Box sx={cardSx}>
                                <Typography fontWeight={600}>Manage Award Conditions</Typography>
                                <Box sx={tickRowSx}>
                                    <span>Outside Regular Hours</span>
                                    <img src={greenTick} alt="enabled" />
                                </Box>
                                <Box sx={tickRowSx}>
                                    <span>Worked more than Contracted Weekly Hours</span>
                                    <img src={greenTick} alt="enabled" />
                                </Box>
                            </Box>
                        </Grid>

                        <Grid size={6}>
                            <Box sx={cardSx}>
                                <Typography fontWeight={600}>Majority Hours Calculation</Typography>
                                <Box sx={tickRowSx}>
                                    <span>Majority hours calculation is enabled</span>
                                    <img src={greenTick} alt="enabled" />
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>

                    {/* ---- BREAKS ---- */}
                    <Box sx={{ ...cardSx, mb: 3 }}>
                        <BreaksInfoCard
                            title="Breaks for Children's Services (MA000120)"
                            subtitle="Rostered.ai interprets the most compliant breaks for Children's Services (MA000120) to be:"
                            rules={[
                                'A shift of 4.0 hours or more will have a paid 10 minute break',
                                'A shift of 5.0 hours or more will have an additional unpaid 30 minute break',
                                'A shift of 7.0 hours or more will have an additional paid 10 minute break',
                            ]}
                        />
                    </Box>

                    {/* ---- TABLES ---- */}
                    <Typography mb={1} sx={{ fontFamily: "DM Sans", fontSize: "18px", fontWeight: "600" }}>
                        Pay Rates
                    </Typography>
                    <Box sx={tableWrapperSx}>
                        <CommonTable columns={payRateColumns} data={payRateData} idKey="level" page={pagination.payRates.page}
                            rowsPerPage={pagination.payRates.rowsPerPage}
                            totalRows={pagination.payRates.totalRows}
                            onPageChange={() => handlePageChange}
                            onRowsPerPageChange={() => handleRowsPerPageChange} />
                    </Box>

                    <Typography mt={3} mb={1} sx={{ fontFamily: "DM Sans", fontSize: "18px", fontWeight: "600" }}>
                        Wage-related allowances
                    </Typography>
                    <Box sx={tableWrapperSx}>
                        <CommonTable columns={allowanceColumns} data={allowanceData} idKey="allowance"
                            page={pagination.allowances.page}
                            rowsPerPage={pagination.allowances.rowsPerPage}
                            totalRows={pagination.allowances.totalRows}
                            onPageChange={() => handlePageChange}
                            onRowsPerPageChange={() => handleRowsPerPageChange} />
                    </Box>

                    <Typography mt={3} mb={1} sx={{ fontFamily: "DM Sans", fontSize: "18px", fontWeight: "600" }}>
                        Expense-related allowances
                    </Typography>
                    <Box sx={tableWrapperSx}>
                        <CommonTable columns={expenseColumns} data={expenseData} idKey="allowance"
                            page={pagination.expenses.page}
                            rowsPerPage={pagination.expenses.rowsPerPage}
                            totalRows={pagination.expenses.totalRows}
                            onPageChange={() => handlePageChange}
                            onRowsPerPageChange={() => handleRowsPerPageChange} />

                    </Box>
                </Box>
            </Box>
        </PrimaryOffCanvas>
    );
}
