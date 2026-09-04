# RapidPadel

I want a online paddle store that offers all paddle products and paddle acessories

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://paddlepalace-online.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/052cef12-c7f8-418d-9ddc-eb11997df057).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Hosting on cPanel

The site is deployed to cPanel shared hosting as a **static SPA**. That host runs
Apache and PHP 8.4 with no Node.js, so it cannot execute the TanStack Start SSR
handler — the build prerenders the app shell to `index.html` and the router takes
over in the browser. Nothing here needs a server: every route reads from the
Shopify Storefront API client-side and there are no server functions.

`vite.config.ts` keeps both targets alive. Inside Lovable's sandbox the build is
untouched (nitro + Cloudflare worker, as before); everywhere else — locally and in
CI — nitro is skipped and SPA prerendering is switched on.

```sh
npm run build     # -> dist/client: index.html, hashed assets, .htaccess
```

`public/.htaccess` ships with that output and is what makes deep links work: it
rewrites any path that is not a real file to `index.html`, forces HTTPS on public
hosts, and sets cache headers.

### Running it the way cPanel will

`containers/cpanel/` builds a podman image that deliberately mirrors the host —
Apache 2.4 + PHP 8.4, no Node.js (the build asserts this), `DocumentRoot` at
`/home/rapidpadel/public_html`, Apache running as the account user, and
`AllowOverride All` so the real `.htaccess` does the routing.

```sh
npm run cpanel        # build the site, then start the container
npm run cpanel:open   # forward localhost:8080 to it (keep running)
npm run cpanel:logs   # follow Apache's access/error log
npm run cpanel:down   # stop it
```

`dist/client` is bind-mounted read-only, so after the first start a plain
`npm run build` is enough to see changes - no rebuild or restart.

#### Why `cpanel:open` is needed

Podman publishes the container's port inside the WSL VM, but WSL2's localhost
relay does not forward it to Windows on this setup - not with netavark's nftables
DNAT (rootful, which opens no listening socket at all) and not with pasta's real
socket (rootless). Switching WSL to `networkingMode=mirrored` does not help
either: it activates the Hyper-V firewall, which then blocks podman's own SSH
control channel and breaks podman entirely.

The one port WSL does forward is the machine's SSH port, which podman itself
depends on. `npm run cpanel:open` tunnels `localhost:8080` over that channel. It
reads the SSH port from `podman system connection list` rather than hardcoding it,
because the port changes when the machine restarts. Leave it running while you
work; without it, reach the site on the VM's address instead:

```sh
podman machine ssh "ip -4 addr show eth0 | grep -oP '(?<=inet\s)\d+(\.\d+){3}'"
```

The `.htaccess` HTTPS redirect deliberately exempts loopback and RFC1918 hosts, so
both `localhost` and that private IP work over plain HTTP.

### Deployment

`.github/workflows/deploy-cpanel.yml` builds on every push to `main` and uploads
`dist/client` into the account's `public_html` over FTPS. It can also be run
manually from the Actions tab, with an optional clean-slate upload to recover from
a corrupted deploy. Uploads are incremental — the action keeps a manifest on the
server and transfers only changed files.

The job needs four repository secrets:

| Secret                  | Purpose                            |
| ----------------------- | ---------------------------------- |
| `CPANEL_FTP_SERVER`     | FTP hostname of the cPanel account |
| `CPANEL_FTP_USERNAME`   | FTP user                           |
| `CPANEL_FTP_PASSWORD`   | FTP password                       |
| `CPANEL_FTP_SERVER_DIR` | Remote target, e.g. `public_html/` |

`dev` is the working branch; merge into `main` to release.
