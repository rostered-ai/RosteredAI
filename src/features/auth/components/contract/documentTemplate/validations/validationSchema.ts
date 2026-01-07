import dayjs from 'dayjs';
import { z } from 'zod';

export const sentContractEmployeeSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    contract_start_date: z
        .preprocess((val) => {
            if (val === undefined || val === null || val === '') return null;
            if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
            if (typeof val === 'string' || val instanceof Date) return new Date(val);
            return null;
        }, z.date().nullable())
        .refine(val => val !== null, { message: 'Start date is required' }),
    contract_finish_date: z
        .preprocess((val) => {
            if (val === undefined || val === null || val === '') return null;
            if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
            if (typeof val === 'string' || val instanceof Date) return new Date(val);
            return null;
        }, z.date().nullable())
        .refine(val => val !== null, { message: 'Finish date is required' }),
    issue_date: z
        .preprocess((val) => {
            if (val === undefined || val === null || val === '') return null;
            if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
            if (typeof val === 'string' || val instanceof Date) return new Date(val);
            return null;
        }, z.date().nullable())
        .refine(val => val !== null, { message: 'Issue date is required' }),
});