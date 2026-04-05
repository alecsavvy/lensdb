export type Surface = "desktop" | "vscode" | "browser-local" | "browser-cloud";

export interface Config {
  apiBase: string;
  surface: Surface;
}

declare global {
  interface Window {
    __TAURI__?: unknown;
    __VSCODE__?: unknown;
    __LENSDB_PORT__?: number;
  }
}

async function pingAgent(port: number): Promise<boolean> {
  try {
    const res = await fetch(`http://localhost:${port}/api/health`, {
      signal: AbortSignal.timeout(500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function resolveConfig(): Promise<Config> {
  // Tauri desktop — frontend is bundled, API is local Axum
  // port is exposed via /api/port which is proxied in dev, direct in prod
  if (window.__TAURI__) {
    const res = await fetch("/api/port").then((r) => r.json());
    return {
      apiBase: `http://localhost:${res.port}`,
      surface: "desktop",
    };
  }

  // VSCode extension webview — extension injects port via window.__LENSDB_PORT__
  if (window.__VSCODE__ && window.__LENSDB_PORT__) {
    return {
      apiBase: `http://localhost:${window.__LENSDB_PORT__}`,
      surface: "vscode",
    };
  }

  // Browser — try to discover agent via cloud handshake
  // for now just probe common range, real impl fetches port from cloud API
  // after user authenticates, cloud tells browser the registered agent port
  try {
    const res = await fetch("https://api.lensdb.dev/agent/port", {
      signal: AbortSignal.timeout(2000),
    }).then((r) => r.json());

    if (res.port && (await pingAgent(res.port))) {
      return {
        apiBase: `http://localhost:${res.port}`,
        surface: "browser-local",
      };
    }
  } catch {
    // no agent registered or cloud unreachable
  }

  // fallback — cloud only mode
  return {
    apiBase: "https://api.lensdb.dev",
    surface: "browser-cloud",
  };
}
