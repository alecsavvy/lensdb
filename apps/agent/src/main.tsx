import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { resolveConfig } from "./config";

resolveConfig().then((config) => {
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <App config={config} />
    </React.StrictMode>
  );
});
