## Stability Treuhand - Financial Dashboard

This app was created using https://getmocha.com.
Need help or want to join the community? Join our [Discord](https://discord.gg/shDEGBSe2d).

To run the devserver:
```
npm install
npm run dev
```

### Node version pinning (.nvmrc)
This repo includes an `.nvmrc` to pin Node. Use one of the following:
- nvm: `nvm use` (or `nvm install` once)
- fnm: `fnm use`
- Volta: add `"node": "$(cat .nvmrc)"` to `package.json#volta`

If you don’t use a version manager, install Node matching `.nvmrc` to avoid engine errors.

### Expose on your LAN
The dev server is configured with `server.host = true`, so it will bind to all interfaces. Start it and visit the LAN URL printed in the console (e.g. `http://192.168.x.x:5173`). If macOS prompts for network permissions, allow them.

You can also run: `npm run dev -- --host`

### HTTPS (secure context)
For features requiring a secure context (e.g. some APIs), enable HTTPS:
1) Install mkcert and trust a local CA:
   - macOS (Homebrew): `brew install mkcert nss && mkcert -install`
2) Create certs:
   - `mkdir -p certs`
   - `mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost.pem localhost 127.0.0.1 ::1`
3) Start with HTTPS enabled:
   - `HTTPS=true npm run dev -- --host`

Vite will use `certs/localhost-key.pem` and `certs/localhost.pem` when `HTTPS=true` is set.
