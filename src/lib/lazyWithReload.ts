import { lazy, type ComponentType } from "react";

/**
 * depois de uma publicação nova, quem ficou com a aba aberta ainda aponta pros
 * arquivos antigos, que não existem mais ("Failed to fetch dynamically imported
 * module"). aqui a página recarrega sozinha UMA vez pra pegar a versão nova.
 * a trava em sessionStorage impede loop: se a falha continuar depois do reload,
 * o erro segue pro boundary normal.
 */
const KEY = "nachesu:chunk-reload-at";
const LOCK_MS = 10 * 60 * 1000;

const CHUNK_ERROR_RE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError/i;

export function isChunkLoadError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? "");
  return CHUNK_ERROR_RE.test(msg);
}

/** true se ainda pode recarregar (e já registra a tentativa). */
export function claimChunkReload(storage: Pick<Storage, "getItem" | "setItem">, now = Date.now()): boolean {
  try {
    const last = Number(storage.getItem(KEY) ?? 0);
    if (last && now - last < LOCK_MS) return false;
    storage.setItem(KEY, String(now));
    return true;
  } catch {
    // sem storage não dá pra travar: melhor não recarregar do que entrar em loop
    return false;
  }
}

/** recarrega uma única vez. devolve false quando a trava já foi usada. */
export function reloadOnceForChunkError(error: unknown): boolean {
  if (typeof window === "undefined" || !isChunkLoadError(error)) return false;
  if (!claimChunkReload(window.sessionStorage)) return false;
  window.location.reload();
  return true;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithReload<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      // segura o suspense enquanto a página recarrega
      if (reloadOnceForChunkError(error)) return new Promise<{ default: T }>(() => {});
      throw error;
    }
  });
}
