## Function: `searchCompanies`

Find companies by industry, country, size, revenue or funding. Each record costs one credit.

**Parameters:**

- `filters` (object, required): e.g. `name`, `keywords`, `countries`, `industries`, `employees`, `revenue_usd`, `total_funding_usd`, `last_funding_within`
- `limit` (number, optional): 1 to 100, 25 by default
- `cursor` (string, optional): `next_cursor` of the previous page

**Return Value:**

`Promise<{ data: FsomeCompany[]; count: number; has_more: boolean; next_cursor?: string | null }>`

**Example:**

```typescript
const page = await fsome.searchCompanies({
  filters: { countries: ['Germany'], employees: { min: 50, max: 500 } },
});
```
