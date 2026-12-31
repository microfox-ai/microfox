import { z } from 'zod';

const list = z.array(z.string()).optional();
const range = z
  .object({ min: z.number().optional(), max: z.number().optional() })
  .optional();
const within = z
  .enum(['past30', 'past90', 'past1y', 'past2y', 'past5y'])
  .optional();
const text = z.string().nullish();
const amount = z.number().nullish();

/** Filters of a contact search. The API accepts more; unknown ones are sent as they are. */
export const contactFiltersSchema = z.looseObject({
  job_titles: list.describe('Job titles, e.g. ["Head of Sales"]'),
  levels: z
    .array(z.enum(['board', 'c_level', 'vp', 'director', 'manager', 'staff']))
    .optional(),
  departments: list.describe('Departments, e.g. ["Sales"]'),
  person_countries: list,
  company_domains: list.describe('Company websites, e.g. ["example.com"]'),
  company_names: list,
  company_countries: list,
  industries: list,
  employees: range.describe('Company size'),
  last_funding_within: within,
  has_email: z.boolean().optional(),
  has_mobile: z.boolean().optional(),
});

/** Filters of a company search. */
export const companyFiltersSchema = z.looseObject({
  name: z.string().optional(),
  keywords: list,
  countries: list,
  industries: list,
  employees: range,
  revenue_usd: range,
  total_funding_usd: range,
  last_funding_within: within,
});

/** Filters of a funding round search. */
export const fundingRoundFiltersSchema = z.looseObject({
  company_name: z.string().optional(),
  company_countries: list,
  investment_types: list.describe('Round types, e.g. ["series_a"]'),
  amount_usd: range,
  announced_within: within,
});

const paging = {
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().optional().describe('next_cursor of the previous page'),
};
export const searchContactsParamsSchema = z.object({
  filters: contactFiltersSchema,
  ...paging,
});
export const searchCompaniesParamsSchema = z.object({
  filters: companyFiltersSchema,
  ...paging,
});
export const searchFundingRoundsParamsSchema = z.object({
  filters: fundingRoundFiltersSchema,
  ...paging,
});

export const enrichContactParamsSchema = z.union([
  z.object({ email: z.string().min(3) }),
  z.object({ linkedin_url: z.string().min(1) }),
  z.object({ name: z.string().min(1), domain: z.string().min(1) }),
]);
export const enrichCompanyParamsSchema = z.union([
  z.object({ domain: z.string().min(1) }),
  z.object({ linkedin_url: z.string().min(1) }),
]);

export const contactSchema = z.looseObject({
  id: z.number(),
  name: text,
  job_title: text,
  level: text,
  department: text,
  email: text,
  personal_email: text,
  mobile: text,
  work_mobile: text,
  work_phone: text,
  location: text,
  linkedin_url: text,
  company_id: amount,
  company_name: text,
  company_website: text,
});

export const companySchema = z.looseObject({
  id: z.number(),
  name: text,
  website: text,
  description: text,
  industry: text,
  employees: text.describe('Size range, e.g. "51-100"'),
  revenue_range: text.describe('Yearly revenue range, e.g. "$10M-$50M"'),
  founded_on: text,
  operating_status: text,
  funding_stage: text,
  total_funding_usd: amount,
  linkedin_url: text,
});

export const fundingRoundSchema = z.looseObject({
  id: z.number(),
  name: text,
  company_id: amount,
  company_name: text,
  company_country: text,
  investment_type: text,
  amount_usd: amount,
  announced_on: text,
  lead_investors: text,
});

const page = <T extends z.ZodType>(row: T) =>
  z.looseObject({
    data: z.array(row),
    count: z.number(),
    has_more: z.boolean(),
    next_cursor: text,
  });
export const contactPageSchema = page(contactSchema);
export const companyPageSchema = page(companySchema);
export const fundingRoundPageSchema = page(fundingRoundSchema);

export const usageSchema = z.looseObject({
  credits: z.looseObject({ plan: text }),
  limits: z.looseObject({}),
});

export type SearchContactsParams = z.input<typeof searchContactsParamsSchema>;
export type SearchCompaniesParams = z.input<typeof searchCompaniesParamsSchema>;
export type SearchFundingRoundsParams = z.input<
  typeof searchFundingRoundsParamsSchema
>;
export type EnrichContactParams = z.input<typeof enrichContactParamsSchema>;
export type EnrichCompanyParams = z.input<typeof enrichCompanyParamsSchema>;
export type FsomeContact = z.infer<typeof contactSchema>;
export type FsomeCompany = z.infer<typeof companySchema>;
export type FsomeFundingRound = z.infer<typeof fundingRoundSchema>;
export type FsomeUsage = z.infer<typeof usageSchema>;
