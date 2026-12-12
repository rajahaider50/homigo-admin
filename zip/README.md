# ZIP source drop folder

Upload future source archives here when a project update is too large for the chat upload limit.

## Recommended format

- Add one `.zip` archive per update.
- Keep the archive rooted at the project folder or include a clear `package.json` at its root.
- Use a descriptive filename such as `homigo-admin-2026-12-12.zip`.
- Do not include `.env`, `.env.local`, passwords, private keys, Firebase service-account JSON files, or Vercel tokens.

When you share the GitHub file link, the update workflow can download the selected ZIP, inspect its source, run the build, and deploy the approved version to Vercel.
