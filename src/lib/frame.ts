export interface PreviewApi {
  render(js: string, opts?: { dark?: boolean; play?: boolean }): Promise<{ error: string | null }>
  forceStates(on: boolean): void
  root: HTMLElement
}

type TqWindow = Window & { __tq?: PreviewApi }

/** Resolves once preview.html inside the iframe has booted. */
export function waitForFrame(iframe: HTMLIFrameElement): Promise<PreviewApi> {
  return new Promise((resolve) => {
    const check = () => {
      const api = (iframe.contentWindow as TqWindow | null)?.__tq
      if (api) resolve(api)
      else setTimeout(check, 20)
    }
    check()
  })
}

/** Serialise renders per frame so a slow one can't land after a newer one. */
export function queue() {
  let chain: Promise<unknown> = Promise.resolve()
  return <T,>(fn: () => Promise<T>): Promise<T> => {
    const next = chain.then(fn, fn)
    chain = next.catch(() => {})
    return next
  }
}
