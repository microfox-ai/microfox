import { z } from 'zod';
import {
  companyPageSchema,
  companySchema,
  contactPageSchema,
  contactSchema,
  enrichCompanyParamsSchema,
  enrichContactParamsSchema,
  fundingRoundPageSchema,
  searchCompaniesParamsSchema,
  searchContactsParamsSchema,
  searchFundingRoundsParamsSchema,
  usageSchema,
  type EnrichCompanyParams,
  type EnrichContactParams,
  type FsomeCompany,
  type FsomeContact,
  type SearchCompaniesParams,
  type SearchContactsParams,
  type SearchFundingRoundsParams,
} from './schemas';

export interface FsomeSdkOptions {
  /** FSOME API key. Falls back to `FSOME_API_KEY`. */
  apiKey?: string;
  /** Override the API origin (tests). */
  baseUrl?: string;
  /** Override fetch (tests). */
  fetch?: typeof fetch;
}

export class FsomeApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'FsomeApiError';
  }
}

export class FsomeSdk {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: FsomeSdkOptions = {}) {
    const apiKey = options.apiKey ?? process.env.FSOME_API_KEY;
    if (!apiKey) {
      throw new Error('Pass an FSOME apiKey or set FSOME_API_KEY.');
    }
    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl ?? 'https://fsome.com').replace(/\/+$/, '');
    this.fetchImpl = options.fetch ?? fetch;
  }

  /** Find people at work. Each record costs one credit. */
  searchContacts(params: SearchContactsParams) {
    const body = searchContactsParamsSchema.parse(params);
    return this.request('/contacts/search', contactPageSchema, body);
  }

  /** Find companies. Each record costs one credit. */
  searchCompanies(params: SearchCompaniesParams) {
    const body = searchCompaniesParamsSchema.parse(params);
    return this.request('/companies/search', companyPageSchema, body);
  }

  /** Find funding rounds. Each record costs one credit. */
  searchFundingRounds(params: SearchFundingRoundsParams) {
    const body = searchFundingRoundsParamsSchema.parse(params);
    return this.request('/funding_rounds/search', fundingRoundPageSchema, body);
  }

  /** Look one person up. Null, and no credit, when nobody matches. */
  enrichContact(params: EnrichContactParams): Promise<FsomeContact | null> {
    const body = enrichContactParamsSchema.parse(params);
    return this.enrich('/contacts/enrich', contactSchema, body);
  }

  /** Look one company up. Null, and no credit, when nothing matches. */
  enrichCompany(params: EnrichCompanyParams): Promise<FsomeCompany | null> {
    const body = enrichCompanyParamsSchema.parse(params);
    return this.enrich('/companies/enrich', companySchema, body);
  }

  /** The plan, the credits left and the request limits. Free. */
  getUsage() {
    return this.request('/usage', usageSchema);
  }

  private async enrich<T extends z.ZodType>(
    path: string,
    schema: T,
    body: object,
  ): Promise<z.infer<T> | null> {
    const answer = await this.request(path, z.looseObject({}), {
      ...body,
      allow_empty: true,
    });
    return answer.found === true ? schema.parse(answer) : null;
  }

  private async request<T extends z.ZodType>(
    path: string,
    schema: T,
    body?: object,
  ): Promise<z.infer<T>> {
    const response = await this.fetchImpl(`${this.baseUrl}/api/v2${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        'X-FSOME-Client': 'microfox',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = json?.detail ?? json?.message ?? 'no details';
      throw new FsomeApiError(
        `FSOME API error ${response.status}: ${detail}`,
        response.status,
      );
    }
    return schema.parse(json);
  }
}

export const createFsomeSDK = (options?: FsomeSdkOptions) =>
  new FsomeSdk(options);
