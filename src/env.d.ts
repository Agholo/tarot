interface ImportMetaEnv {
  /** Google Analytics 4 measurement ID, e.g. G-XXXXXXXXXX. Leave unset to turn analytics off. */
  readonly VITE_GA_MEASUREMENT_ID?: string
  /** Address of the verdict Worker (see worker/). Leave unset to hide the AI verdict. */
  readonly VITE_VERDICT_URL?: string
  /** Set by Vite: the path the site is served from */
  readonly BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
