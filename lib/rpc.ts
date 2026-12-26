const ATTEMPTS = 5;

function neverConnected(error: unknown): boolean {
  const cause = (error as { cause?: { code?: string } } | null)?.cause;
  return ["UND_ERR_CONNECT_TIMEOUT", "ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED"].includes(cause?.code ?? "");
}

/** Retries only when the connection never opened, so a transaction can't be sent twice. */
export const steadyFetch: typeof fetch = async (input, init) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      if (attempt === ATTEMPTS || !neverConnected(error)) throw error;
    }
  }
};
