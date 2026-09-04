// Makes the cPanel replica reachable at http://localhost:<port> on Windows.
//
// Why this is needed: podman publishes container ports inside the WSL VM, but
// WSL2's localhost relay does not forward them to Windows here — not with
// netavark's nftables DNAT (rootful, no listening socket at all) and not with
// pasta's real socket (rootless). The one channel WSL does forward is the
// machine's SSH port, which podman itself relies on, so this tunnels over that.
//
// The SSH port changes when the machine restarts, so it is read from podman
// rather than hardcoded.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = process.env.CPANEL_PORT ?? "8080";

function fail(message) {
  console.error(`\n  ${message}\n`);
  process.exit(1);
}

let connections;
try {
  connections = JSON.parse(
    execFileSync("podman", ["system", "connection", "list", "--format", "json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );
} catch (error) {
  fail(
    `Could not ask podman for its machine connection.\n  Is the machine running? Try: podman machine start\n\n  ${error.message}`,
  );
}

const machine = connections.find((c) => c.IsMachine);
if (!machine) fail("No podman machine connection found. Try: podman machine start");

const uri = new URL(machine.URI);

console.log(`  Forwarding localhost:${PORT} -> ${machine.Name} (ssh ${uri.hostname}:${uri.port})`);
console.log(`  Open http://localhost:${PORT} — Ctrl+C to stop.\n`);

const ssh = spawn(
  "ssh",
  [
    "-i",
    machine.Identity,
    "-p",
    uri.port,
    "-N",
    "-L",
    `${PORT}:127.0.0.1:${PORT}`,
    `${uri.username}@${uri.hostname}`,
    // A throwaway known_hosts: the machine regenerates its key on re-init, and a
    // stale entry would block the tunnel with a host-key warning.
    "-o",
    `UserKnownHostsFile=${join(mkdtempSync(join(tmpdir(), "cpanel-fwd-")), "known_hosts")}`,
    "-o",
    "StrictHostKeyChecking=accept-new",
    // Fail loudly if the port is already taken instead of sitting there doing nothing.
    "-o",
    "ExitOnForwardFailure=yes",
    "-o",
    "ServerAliveInterval=30",
  ],
  { stdio: ["ignore", "inherit", "inherit"] },
);

ssh.on("exit", (code) => {
  if (code)
    console.error(
      `\n  Tunnel closed (ssh exit ${code}). Is something else already on port ${PORT}?\n`,
    );
  process.exit(code ?? 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => ssh.kill());
}
