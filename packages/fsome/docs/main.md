# FSOME SDK

TypeScript SDK for the FSOME Data API: business contacts, companies and funding rounds, with Zod schemas for every input and answer.

## Installation

```bash
npm install @microfox/fsome
```

## Environment Variables

- `FSOME_API_KEY`: an API key with the `read` and `enrich` scopes, created in your account at https://fsome.com. **(Required)**

## API Reference

- [createFsomeSDK](./constructors/createFsomeSDK.md)
- [searchContacts](./functions/searchContacts.md)
- [searchCompanies](./functions/searchCompanies.md)
- [searchFundingRounds](./functions/searchFundingRounds.md)
- [enrichContact](./functions/enrichContact.md)
- [enrichCompany](./functions/enrichCompany.md)
- [getUsage](./functions/getUsage.md)

The API accepts more filters than the schemas name; they are passed on as they are. See https://fsome.com/api-docs.
