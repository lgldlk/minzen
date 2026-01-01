/// <reference types="vite/client" />

interface Window {
  __TAURI__?: {
    invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
    event: {
      listen: (event: string, handler: (event: unknown) => void) => Promise<() => void>;
    };
  };
}
