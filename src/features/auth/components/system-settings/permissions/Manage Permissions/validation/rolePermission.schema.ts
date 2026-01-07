import { z } from 'zod';

/* ----------------------------------------
 * Permission item (common fields)
 * -------------------------------------- */
const PermissionBaseSchema = z.object({
  permissionId: z.string(),
  tblModuleId: z.string(),
  slug: z.string(),
  tooltip: z.string(),
  canManage: z.boolean(),
  canView: z.boolean(),
  canDelete: z.boolean(),
  canDisplay: z.boolean(),
});

/* ----------------------------------------
 * Child permission schema
 * -------------------------------------- */
const PermissionChildSchema = PermissionBaseSchema.extend({
  pageSection: z.string().optional(),
});

/* ----------------------------------------
 * Parent permission schema
 * -------------------------------------- */
const PermissionSchema = PermissionBaseSchema.extend({
  module: z.string().optional(),
  children: z.array(PermissionChildSchema).optional(),
});

/* ----------------------------------------
 * Role form schema
 * -------------------------------------- */
export const RolePermissionSchema = z
  .object({
    role: z
      .string()
      .trim()
      .min(1, 'Role name is required')
      .min(2, 'Role name must be at least 2 characters')
      .max(100, 'Role name cannot exceed 100 characters'),

    description: z
      .string()
      .max(500, 'Description cannot exceed 500 characters')
      .optional()
      .or(z.literal('')),

    permissions: z.array(PermissionSchema),
  })
  .superRefine((data, ctx) => {
    const hasPermission = data.permissions.some((module) => {
      const parentChecked =
        module.canManage ||
        module.canView ||
        module.canDelete ||
        module.canDisplay;

      const childChecked = module.children?.some(
        (child) =>
          child.canManage ||
          child.canView ||
          child.canDelete ||
          child.canDisplay,
      );

      return parentChecked || childChecked;
    });

    if (!hasPermission) {
      ctx.addIssue({
        path: ['permissions'],
        message: 'At least one permission must be selected',
        code: z.ZodIssueCode.custom,
      });
    }
  });

/* ----------------------------------------
 * Export type (optional but recommended)
 * -------------------------------------- */
export type RolePermissionFormValues = z.infer<typeof RolePermissionSchema>;
