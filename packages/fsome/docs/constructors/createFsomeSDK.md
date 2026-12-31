## Constructor: `createFsomeSDK`

Creates a client for the FSOME Data API.

**Parameters:**

- `apiKey` (string, optional): your FSOME API key. Falls back to `FSOME_API_KEY`.
- `baseUrl` (string, optional): another API origin, for tests.
- `fetch` (function, optional): another fetch, for tests.

**Example:**

```typescript
import { createFsomeSDK } from '@microfox/fsome';

const fsome = createFsomeSDK({ apiKey: process.env.FSOME_API_KEY });
```
