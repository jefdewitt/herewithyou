/** Reads a request body, giving up as soon as it's too big. Returns `null` in that case. */
export async function readLimitedText({
  maxBytes,
  request,
}: {
  maxBytes: number
  request: Request
}): Promise<null | string> {
  const reader = request.body?.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ''

  if (!reader) {
    return ''
  }

  while (true) {
    const { done, value } = await reader.read()

    if (done) {
      return text + decoder.decode()
    }

    size += value.byteLength

    if (size > maxBytes) {
      await reader.cancel()
      return null
    }

    text += decoder.decode(value, { stream: true })
  }
}
