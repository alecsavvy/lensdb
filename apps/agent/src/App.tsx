import { useEffect, useState } from "react";
import { Config } from "./config";

interface AgentStatus {
  agent: string;
  version: string;
  connections: unknown[];
  environments: unknown[];
}

interface Props {
  config: Config;
}

export default function App({ config }: Props) {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${config.apiBase}/api/status`)
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setError("agent offline"));
  }, [config.apiBase]);

  return (
    <div style={{ fontFamily: "monospace", padding: "2rem" }}>
      <h1>LensDB</h1>
      <p style={{ opacity: 0.5 }}>surface: {config.surface}</p>
      <p style={{ opacity: 0.5 }}>api: {config.apiBase}</p>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {status && <pre>{JSON.stringify(status, null, 2)}</pre>}
      {!status && !error && <p>connecting to agent...</p>}
    </div>
  );
}
