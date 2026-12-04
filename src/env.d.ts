interface ImportMetaEnv {
  /** Google Analytics 4 measurement ID, e.g. G-XXXXXXXXXX. Leave unset to turn analytics off. */
  readonly VITE_GA_MEASUREMENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
