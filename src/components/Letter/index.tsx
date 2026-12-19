import React from 'react'

export const LETTER_SALUTATION = 'For whoever needs this,'

/** Renders a note on paper. Blank lines in the body become paragraphs. */
export function Letter({
  body,
  ref,
  signature,
  ...rest
}: {
  body: string
  ref?: React.Ref<HTMLElement>
  signature?: string
} & React.HTMLAttributes<HTMLElement>) {
  const paragraphs = body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim().length > 0)

  return (
    <article className="hwy-letter" ref={ref} {...rest}>
      <LetterSheet />
      <p className="hwy-letter__salutation">{LETTER_SALUTATION}</p>
      <div className="hwy-letter__body">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <div className="hwy-letter__close">
        {signature ? <p className="hwy-letter__signature">— {signature}</p> : null}
        <svg aria-hidden="true" className="hwy-letter__heart" fill="none" viewBox="0 0 32 32">
          <path d="M16.4 28.2C11.2 22.6 3.4 16.9 3.1 9.6 2.9 4.2 9.3 1.9 12.6 5.6c1.6 1.8 2.6 3.4 3.3 5.3.9-2.7 2.7-5.2 5.2-6.6 3.8-2.1 8.1.4 7.9 5-.3 6.9-7 13-12.2 19.3" />
        </svg>
      </div>
    </article>
  )
}

/** An empty sheet that holds the letter's place until a note has loaded. */
export function LetterPlaceholder() {
  return (
    <div aria-hidden="true" className="hwy-letter hwy-letter--placeholder">
      <LetterSheet />
    </div>
  )
}

/** The paper itself: grain, shadow and a turned-up corner. Purely decorative. */
function LetterSheet() {
  return <span aria-hidden="true" className="hwy-letter__sheet" />
}
