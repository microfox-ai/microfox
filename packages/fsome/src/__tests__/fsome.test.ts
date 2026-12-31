import { describe, expect, it, vi } from 'vitest';
import { createFsomeSDK, FsomeApiError } from '../index';

const answer = (body: unknown, status = 200) => {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(JSON.stringify(body), { status }),
  );
  const sdk = createFsomeSDK({
    apiKey: 'test-key',
    fetch: fetchMock as unknown as typeof fetch,
  });
  const sent = () => {
    const [url, init] = fetchMock.mock.calls[0]!;
    return { url, init, body: init.body && JSON.parse(String(init.body)) };
  };
  return { sdk, fetchMock, sent };
};

describe('FsomeSdk', () => {
  it('needs a key', () => {
    vi.stubEnv('FSOME_API_KEY', '');
    expect(() => createFsomeSDK()).toThrow('FSOME_API_KEY');
    vi.unstubAllEnvs();
  });

  it('searches contacts with the given filters', async () => {
    const { sdk, sent } = answer({
      data: [{ id: 1, name: 'Jane Doe', mobile: null }],
      count: 1,
      has_more: true,
      next_cursor: 'c',
    });
    const page = await sdk.searchContacts({
      filters: { levels: ['vp'], company_countries: ['Germany'] },
      limit: 5,
    });
    expect(page.data[0]?.name).toBe('Jane Doe');
    expect(page.next_cursor).toBe('c');
    expect(sent().url).toBe('https://fsome.com/api/v2/contacts/search');
    expect(sent().body).toEqual({
      filters: { levels: ['vp'], company_countries: ['Germany'] },
      limit: 5,
    });
    expect(new Headers(sent().init.headers).get('authorization')).toBe(
      'Bearer test-key',
    );
  });

  it('refuses a wrong filter value before any request', () => {
    const { sdk, fetchMock } = answer({});
    expect(() =>
      sdk.searchContacts({ filters: { levels: ['boss' as 'vp'] } }),
    ).toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the right address for companies, funding rounds and usage', async () => {
    const empty = { data: [], count: 0, has_more: false, next_cursor: null };
    const companies = answer(empty);
    await companies.sdk.searchCompanies({ filters: { name: 'Example' } });
    expect(companies.sent().url).toMatch(/\/companies\/search$/);
    const rounds = answer(empty);
    await rounds.sdk.searchFundingRounds({
      filters: { announced_within: 'past30' },
    });
    expect(rounds.sent().url).toMatch(/\/funding_rounds\/search$/);
    const usage = answer({ credits: { plan: 'Example' }, limits: {} });
    expect((await usage.sdk.getUsage()).credits.plan).toBe('Example');
    expect(usage.sent().init.method).toBe('GET');
  });

  it('enriches, and gives null when nothing matches', async () => {
    const hit = answer({ found: true, id: 1, name: 'Example Inc.' });
    expect(
      await hit.sdk.enrichCompany({ domain: 'example.com' }),
    ).toMatchObject({ name: 'Example Inc.' });
    expect(hit.sent().body).toEqual({
      domain: 'example.com',
      allow_empty: true,
    });
    const miss = answer({ found: false });
    expect(await miss.sdk.enrichContact({ email: 'a@example.com' })).toBeNull();
  });

  it('gives the status and the reason of an error', async () => {
    const { sdk } = answer({ detail: 'Unknown key' }, 401);
    const error = await sdk.getUsage().catch(e => e);
    expect(error).toBeInstanceOf(FsomeApiError);
    expect(error.status).toBe(401);
    expect(error.message).toContain('Unknown key');
    expect(error.message).not.toContain('test-key');
  });
});
