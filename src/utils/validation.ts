import { z } from "zod";

// ─── Shared primitives ────────────────────────────────────────────────────────

const MoneySchema = z.number().nonnegative("Amount must be non-negative");

const ProjectIdSchema = z.string().min(1, "Project ID is required");

// ─── Project Management ───────────────────────────────────────────────────────

export const ProjectSummaryInputSchema = z.object({
  /** Filter to a single project; omit to fetch all active projects */
  projectId: ProjectIdSchema.optional(),
  dateRange: z
    .object({
      from: z.string().datetime({ offset: true }).optional(),
      to: z.string().datetime({ offset: true }).optional(),
    })
    .optional(),
  /** Whether to include projects in "complete" status (default: false) */
  includeCompleted: z.boolean().default(false),
});

export const ProjectSummaryOutputSchema = z.object({
  projects: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      /** One of: design | fabrication | permitting | shipping | installation | complete */
      status: z.string(),
      /** List of missing items blocking progress (e.g. "permit pending", "no installer assigned") */
      missingInfo: z.array(z.string()),
      upcomingDeadlines: z.array(
        z.object({
          description: z.string(),
          /** ISO 8601 date string (YYYY-MM-DD) */
          dueDate: z.string(),
        }),
      ),
      /** Up to 5 concrete, prioritised next actions for the project manager */
      nextActions: z.array(z.string()),
      /** 2-3 sentence plain-English status summary */
      summary: z.string(),
    }),
  ),
  /** ISO 8601 timestamp of when this snapshot was generated */
  generatedAt: z.string(),
});

// ─── Quoting / Proposals ──────────────────────────────────────────────────────

export const QuoteRequestSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  projectDescription: z.string().min(1, "Project description is required"),
  /** One entry per installation address or site */
  locations: z.array(z.string()).min(1, "At least one location is required"),
  /** e.g. ["channel letters", "cabinet sign", "pylon sign"] */
  signTypes: z.array(z.string()).min(1, "At least one sign type is required"),
  materials: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export const QuoteOutputSchema = z.object({
  draftSubject: z.string(),
  draftBody: z.string(),
  lineItems: z.array(
    z.object({
      description: z.string(),
      quantity: z.number().int().positive(),
      unitPrice: MoneySchema,
      total: MoneySchema,
    }),
  ),
  totalAmount: MoneySchema,
  /** ISO 8601 date — 30 days from quote generation */
  validUntil: z.string(),
  /** Always true — drafts require human approval before sending */
  reviewRequired: z.literal(true),
});

// ─── Billing / Invoicing ──────────────────────────────────────────────────────

export const InvoiceCheckInputSchema = z.object({
  projectId: ProjectIdSchema,
  quoteAmount: MoneySchema,
  purchaseOrderAmount: MoneySchema,
  jobRecordAmount: MoneySchema,
  clientName: z.string().min(1, "Client name is required"),
  /** Milestones used to split the invoice into line items */
  completedMilestones: z.array(z.string()).optional(),
});

export const DiscrepancySchema = z.object({
  field: z.string(),
  expected: z.number(),
  actual: z.number(),
  difference: z.number(),
  severity: z.enum(["warning", "error"]),
  message: z.string(),
});

export const InvoiceOutputSchema = z.object({
  projectId: z.string(),
  clientName: z.string(),
  discrepancies: z.array(DiscrepancySchema),
  hasDiscrepancies: z.boolean(),
  draftInvoice: z
    .object({
      invoiceNumber: z.string(),
      amount: MoneySchema,
      lineItems: z.array(
        z.object({
          description: z.string(),
          amount: MoneySchema,
        }),
      ),
      notes: z.string().optional(),
    })
    .optional(),
  /** Always true when discrepancies exist or no milestones are provided */
  requiresHumanReview: z.boolean(),
  reviewNotes: z.array(z.string()),
});

// ─── Shipping ─────────────────────────────────────────────────────────────────

const AddressSchema = z.object({
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  country: z.string().default("US"),
});

const PackageSchema = z.object({
  weightLbs: z.number().positive(),
  lengthIn: z.number().positive(),
  widthIn: z.number().positive(),
  heightIn: z.number().positive(),
  description: z.string(),
});

export const ShipmentRequestSchema = z.object({
  projectId: ProjectIdSchema,
  /** 'auto' lets the agent select UPS/FedEx based on size and weight */
  carrier: z.enum(["ups", "fedex", "ltl", "auto"]).default("auto"),
  origin: AddressSchema,
  destination: AddressSchema,
  packages: z.array(PackageSchema).min(1, "At least one package is required"),
  serviceLevel: z.enum(["ground", "express", "freight"]).default("ground"),
});

export const ShipmentOutputSchema = z.object({
  projectId: z.string(),
  carrier: z.string(),
  trackingNumber: z.string().optional(),
  estimatedDelivery: z.string().optional(),
  cost: MoneySchema.optional(),
  status: z.enum(["pending", "created", "in_transit", "delivered", "error"]),
  labelUrl: z.string().url().optional(),
  notes: z.string().optional(),
});

// ─── Installer / Subcontractor ────────────────────────────────────────────────

export const InstallerSearchSchema = z.object({
  projectId: ProjectIdSchema,
  city: z.string().min(1, "City is required"),
  /** 2-letter US state code */
  state: z.string().length(2, "State must be 2-letter code"),
  signTypes: z.array(z.string()).min(1, "Sign types required"),
  /** ISO 8601 date of the planned installation */
  scheduledDate: z.string().optional(),
  notes: z.string().optional(),
});

export const InstallerOutreachOutputSchema = z.object({
  projectId: z.string(),
  installers: z.array(
    z.object({
      name: z.string(),
      contact: z.string(),
      region: z.string(),
      specialties: z.array(z.string()),
      /** Draft outreach email body for human review before sending */
      emailDraft: z.string(),
    }),
  ),
  outreachSentCount: z.number().int().nonnegative(),
  /** ISO 8601 date — 5 business days from now */
  followUpDate: z.string(),
});

// ─── Permit Research ──────────────────────────────────────────────────────────

export const PermitResearchInputSchema = z.object({
  projectId: ProjectIdSchema,
  city: z.string().min(1, "City is required"),
  state: z.string().length(2, "State must be 2-letter code"),
  signTypes: z.array(z.string()).min(1, "Sign types required"),
  locationDescription: z.string().optional(),
});

export const PermitResearchOutputSchema = z.object({
  projectId: z.string(),
  jurisdiction: z.string(),
  summary: z.string(),
  checklist: z.array(
    z.object({
      item: z.string(),
      status: z.enum(["required", "optional", "not_applicable", "unknown"]),
      notes: z.string().optional(),
    }),
  ),
  sizeRestrictions: z.array(
    z.object({
      signType: z.string(),
      maxSqFt: z.number().optional(),
      maxHeightFt: z.number().optional(),
      notes: z.string().optional(),
    }),
  ),
  permitRequired: z.boolean(),
  sourceUrls: z.array(z.string()).optional(),
  /** Mandatory disclaimer — always present in outputs */
  disclaimerNote: z.string(),
});

// ─── Workflow / Document Submission ──────────────────────────────────────────

export const WorkflowSubmissionInputSchema = z.object({
  projectId: ProjectIdSchema,
  clientName: z.string().min(1),
  locationCity: z.string().min(1),
  locationState: z.string().length(2),
  documentTypes: z.array(
    z.enum([
      "sign_drawing",
      "permit_application",
      "landlord_submission",
      "installation_report",
    ]),
  ),
  recipientEmail: z.string().email().optional(),
  portalUrl: z.string().url().optional(),
  notes: z.string().optional(),
});

export const WorkflowSubmissionOutputSchema = z.object({
  projectId: z.string(),
  documents: z.array(
    z.object({
      originalName: z.string(),
      /** Renamed according to the company's internal file-naming convention */
      renamedFile: z.string(),
      documentType: z.string(),
      /** False when a required prerequisite document is missing */
      ready: z.boolean(),
    }),
  ),
  /** Draft email body for landlord/property-manager submissions */
  emailDraft: z.string().optional(),
  /** Step-by-step instructions for portal-based submissions */
  portalInstructions: z.string().optional(),
  validationErrors: z.array(z.string()),
  readyToSubmit: z.boolean(),
});

// ─── Inferred TypeScript types ────────────────────────────────────────────────

export type ProjectSummaryInput = z.infer<typeof ProjectSummaryInputSchema>;
export type ProjectSummaryOutput = z.infer<typeof ProjectSummaryOutputSchema>;
export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;
export type QuoteOutput = z.infer<typeof QuoteOutputSchema>;
export type InvoiceCheckInput = z.infer<typeof InvoiceCheckInputSchema>;
export type Discrepancy = z.infer<typeof DiscrepancySchema>;
export type InvoiceOutput = z.infer<typeof InvoiceOutputSchema>;
export type ShipmentRequest = z.infer<typeof ShipmentRequestSchema>;
export type ShipmentOutput = z.infer<typeof ShipmentOutputSchema>;
export type InstallerSearch = z.infer<typeof InstallerSearchSchema>;
export type InstallerOutreachOutput = z.infer<
  typeof InstallerOutreachOutputSchema
>;
export type PermitResearchInput = z.infer<typeof PermitResearchInputSchema>;
export type PermitResearchOutput = z.infer<typeof PermitResearchOutputSchema>;
export type WorkflowSubmissionInput = z.infer<
  typeof WorkflowSubmissionInputSchema
>;
export type WorkflowSubmissionOutput = z.infer<
  typeof WorkflowSubmissionOutputSchema
>;

// ─── Validation helper ────────────────────────────────────────────────────────

export interface ValidationResult<T> {
  success: true;
  data: T;
  errors?: never;
}

export interface ValidationError {
  success: false;
  data?: never;
  errors: string[];
}

export type ValidationOutcome<T> = ValidationResult<T> | ValidationError;

/**
 * Validates `data` against a Zod schema.
 *
 * Returns a discriminated union — check `result.success` before accessing
 * `result.data` or `result.errors`.
 *
 * @param schema - The Zod schema to validate against
 * @param data - The value to validate
 *
 * @example
 * const result = validate(QuoteRequestSchema, rawInput);
 * if (!result.success) throw new Error(result.errors.join('; '));
 * const quote = result.data; // fully typed
 */
export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): ValidationOutcome<T> {
  const result = schema.safeParse(data);
  if (result.success) return { success: true, data: result.data };
  const errors = result.error.errors.map(
    (e) => `${e.path.join(".")}: ${e.message}`,
  );
  return { success: false, errors };
}

// ─── Re-exports for convenience ───────────────────────────────────────────────

export const schemas = {
  ProjectSummaryInputSchema,
  ProjectSummaryOutputSchema,
  QuoteRequestSchema,
  QuoteOutputSchema,
  InvoiceCheckInputSchema,
  DiscrepancySchema,
  InvoiceOutputSchema,
  ShipmentRequestSchema,
  ShipmentOutputSchema,
  InstallerSearchSchema,
  InstallerOutreachOutputSchema,
  PermitResearchInputSchema,
  PermitResearchOutputSchema,
  WorkflowSubmissionInputSchema,
  WorkflowSubmissionOutputSchema,
} as const;
