## Function: `searchContacts`

Find people at work by title, level, department, country or company. Each record costs one credit.

**Parameters:**

- `filters` (object, required): e.g. `job_titles`, `levels`, `departments`, `person_countries`, `company_domains`, `industries`, `employees`, `has_email`, `has_mobile`
- `limit` (number, optional): 1 to 100, 25 by default
- `cursor` (string, optional): `next_cursor` of the previous page

**Return Value:**

`Promise<{ data: FsomeContact[]; count: number; has_more: boolean; next_cursor?: string | null }>`

**Example:**

```typescript
const page = await fsome.searchContacts({
  filters: { levels: ['vp'], departments: ['Sales'], has_email: true },
  limit: 10,
});
```
