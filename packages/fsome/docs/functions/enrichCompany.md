## Function: `enrichCompany`

Look one company up. One credit when found, none when not.

**Parameters:**

- `domain` (string) or `linkedin_url` (string)

**Return Value:**

`Promise<FsomeCompany | null>`: null when nothing matches

**Example:**

```typescript
const company = await fsome.enrichCompany({ domain: 'example.com' });
```
