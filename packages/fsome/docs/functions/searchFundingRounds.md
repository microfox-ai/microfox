## Function: `searchFundingRounds`

Find funding rounds by date, type, amount or country. Each record costs one credit.

**Parameters:**

- `filters` (object, required): `company_name`, `company_countries`, `investment_types`, `amount_usd`, `announced_within`
- `limit` (number, optional): 1 to 100, 25 by default
- `cursor` (string, optional): `next_cursor` of the previous page

**Return Value:**

`Promise<{ data: FsomeFundingRound[]; count: number; has_more: boolean; next_cursor?: string | null }>`

**Example:**

```typescript
const page = await fsome.searchFundingRounds({
  filters: { announced_within: 'past30', investment_types: ['series_a'] },
});
```
