import { z } from 'zod';

const YesNo = z.enum(['yes', 'no']);
const FundType = z.enum(['apra', 'smsf']);

const addIssue = (ctx: z.RefinementCtx, path: string[], message: string) => {
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    path,
    message,
  });
};

const validateABN = (
  fundABN: string | null | undefined,
  ctx: z.RefinementCtx,
) => {
  const abn = (fundABN ?? '').replaceAll(/\D/g, '');
  if (!/^\d{11}$/.test(abn)) {
    addIssue(
      ctx,
      ['fundABN'],
      'Enter a valid 11 digit ABN, (e.g., 65714394898)',
    );
  }
};

const validateMemberNum = (
  memberNum: string | null | undefined,
  ctx: z.RefinementCtx,
) => {
  if (!memberNum?.trim()) {
    addIssue(ctx, ['memberNum'], 'Membership Number is required');
    return;
  }

  if (!/^[a-zA-Z0-9]+$/.test(memberNum)) {
    addIssue(
      ctx,
      ['memberNum'],
      'Can be alphanumeric (e.g., HPX789012), or a specific pattern like MMBRXX-ACCTXX.',
    );
  }
};

const validateApraFund = (data: SuperFundValues, ctx: z.RefinementCtx) => {
  if (!data.superNameId?.trim()) {
    addIssue(ctx, ['superNameId'], 'Super Fund Legal Name is required');
  }

  validateMemberNum(data.memberNum, ctx);
  validateABN(data.fundABN, ctx);
};

const validateSmsfFund = (data: SuperFundValues, ctx: z.RefinementCtx) => {
  if (!data.smsfSuperName?.trim()) {
    addIssue(ctx, ['smsfSuperName'], 'SMSF Name is required');
  }

  validateMemberNum(data.memberNum, ctx);
  validateABN(data.fundABN, ctx);

  if (!data.accountName?.trim()) {
    addIssue(ctx, ['accountName'], 'Account Name is required for SMSF');
  }

  const bsbDigits = (data.bsbNum ?? '').replaceAll(/\D/g, '');
  if (!/^\d{6}$/.test(bsbDigits)) {
    addIssue(
      ctx,
      ['bsbNum'],
      'Enter a crucial 6-digit code identifying the specific bank and branch',
    );
  }

  if (!data.accountNum || !/^\d{6,10}$/.test(data.accountNum)) {
    addIssue(
      ctx,
      ['accountNum'],
      'Enter a valid account number. Varies by bank, generally between 6 to 10 digits (e.g., 8 for CommBank, 9 for Unity Bank, some might be shorter or longer)',
    );
  }
};

export const superFundSchema = z
  .object({
    isExistingSuper: YesNo,
    fundType: FundType.optional(),
    mustAgree: z.boolean().optional(),
    createdBy: z.string().optional(),

    // APRA
    superNameId: z.string().nullable().optional(),
    memberNum: z.string().nullable().optional(),
    fundABN: z.string().nullable().optional(),
    uploadedFiles: z.any().optional(),
    file: z.any().optional(),

    // SMSF
    smsfSuperName: z.string().nullable().optional(),
    accountName: z.string().nullable().optional(),
    bsbNum: z.string().nullable().optional(),
    accountNum: z.string().nullable().optional(),
    tblStaffSuperDetailId: z.string().optional(),
    tblStaffId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isExistingSuper === 'no') {
      if (data.mustAgree !== true) {
        addIssue(
          ctx,
          ['mustAgree'],
          'You must confirm the details to continue',
        );
      }
      return;
    }

    if (data.isExistingSuper !== 'yes') return;

    const fundType = data.fundType ?? 'apra';

    if (fundType === 'apra') {
      validateApraFund(data, ctx);
    } else {
      validateSmsfFund(data, ctx);
    }
  });

export type SuperFundValues = z.infer<typeof superFundSchema>;
