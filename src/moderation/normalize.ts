const lookalikes: Record<string, string> = {
  // Cyrillic and Greek letters that pass for Latin ones
  а: 'a', е: 'e', і: 'i', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', ѕ: 's', к: 'k', ӏ: 'l',
  α: 'a', ε: 'e', ι: 'i', ο: 'o', υ: 'u', κ: 'k', ν: 'v',
}

const substitutes: Record<string, string> = {
  '!': 'i', $: 's', '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a',
}

/** Evens out case, spacing, accents and punctuation, so rules only need to be written one way. */
export function normalizeText(text: string): string {
  return (
    text
      .normalize('NFKD')
      // Accents, then characters nobody can see
      .replace(/\p{M}/gu, '')
      .replace(/\p{Cf}/gu, '')
      .toLowerCase()
      .replace(/['‘’‛ʼ`´]/g, '')
      .replace(/[“”„]/g, '"')
      .replace(/[‐‑‒–—―]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/**
 * Undoes common ways of hiding a word: "k1ll", "k.y.s", "k i l l", "kiiiill", Cyrillic letters.
 * Returns two readings, because a stretched letter may stand for one ("kiiill") or two ("killll").
 */
export function revealObscuredWords(normalizedText: string): string[] {
  const text = normalizedText
    .replace(/[^\u0000-\u024f]/g, (character) => lookalikes[character] ?? character)
    // Only inside words with letters, so years and amounts are left alone
    .replace(/(?<![\w@$!])(?=[\w@$!]*[a-z])[a-z\d@$!]+(?![\w@$])/g, (word) => {
      const end = word.search(/!+$/)
      const core = end === -1 ? word : word.slice(0, end)

      return core.replace(/[!$@013457]/g, (character) => substitutes[character])
    })
    // "k i l l" and "k.y.s"
    .replace(/(?<![a-z\d])[a-z](?:[\s.*_-]{1,3}[a-z]){2,}(?![a-z\d])/g, (letters) =>
      letters.replace(/[^a-z]/g, ''),
    )
    // "k-i-l-l" is handled above; this is "ki.ll" and "ki_ll"
    .replace(/(?<=[a-z])[._*|]+(?=[a-z])/g, '')

  return [text.replace(/([a-z])\1{2,}/g, '$1'), text.replace(/([a-z])\1{2,}/g, '$1$1')]
}
