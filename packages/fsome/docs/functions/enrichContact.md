## Function: `enrichContact`

Look one person up. One credit when found, none when not.

**Parameters:**

- `email` (string), or `linkedin_url` (string), or `name` and `domain` (strings) together

**Return Value:**

`Promise<FsomeContact | null>`: null when nobody matches

**Example:**

```typescript
const person = await fsome.enrichContact({
  name: 'Jane Doe',
  domain: 'example.com',
});
```
