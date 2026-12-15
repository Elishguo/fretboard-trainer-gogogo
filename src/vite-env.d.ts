/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_EMBED_SAMPLES?: string;
}

declare module 'virtual:guitar-samples' {
  export const samples: Record<string, string>;
}
declare const __BRAND_LOGO__: string;
