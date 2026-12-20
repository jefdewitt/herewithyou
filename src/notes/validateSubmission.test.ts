import { describe, expect, it } from 'vitest'

import { validateSubmission } from './validateSubmission'

const validate = (input: { authorContext?: string; body?: string; topic?: string }) =>
  validateSubmission({
    authorContext: '',
    body: 'SYNTHETIC: one hour at a time is plenty.',
    topic: 'sobriety',
    ...input,
  })

it('tidies a valid note without changing its words', () => {
  expect(
    validate({ authorContext: '  From someone\nfour years sober. ', body: ' Keep going.\r\n\r\nIt’s hard <3 until it isn’t.\u0000 ' }),
  ).toEqual({
    isValid: true,
    submission: {
      authorContext: 'From someone four years sober.',
      body: 'Keep going.\n\nIt’s hard <3 until it isn’t.',
      topic: 'sobriety',
    },
  })
})

describe('allows', () => {
  it.each([
    'Call or text 988 if tonight is bad. I did.',
    'I got sober on 2016-07-14 and again on 10/15/2018.',
    'The years 2016 2017 2018 were a blur to me.',
    'I was 100% sure I would fail.But I did not fail.',
    'If x < 5 and y > 3 then math still works for me.',
  ])('%s', (body) => {
    expect(validate({ body }).isValid).toBe(true)
  })
})

describe('refuses', () => {
  it.each([
    'Too short',
    'x'.repeat(2001),
    'Please go and read https://example.test/page today',
    'Please go and read www.example.test right now',
    'Everything is explained at my-site.com for you',
    'You can write to someone@example.com any time',
    'You can call me on 555-123-4567 any time',
    'You can call me on (555) 123 4567 any time',
    'You can call me on +44 7700 900123 any time',
    'You can call me on 07700 900123 any time ok',
    'You can call me at ５５５-１２３-４５６７ any time',
    'Keep going <script>alert(1)</script> my friend',
    'Keep going <img src=x onerror=alert(1) my friend',
    'Keep going &lt;b&gt;always&lt;/b&gt; my friend',
  ])('%s', (body) => {
    expect(validate({ body }).isValid).toBe(false)
    expect(validate({ authorContext: body.length > 30 ? body : 'x'.repeat(121) }).isValid).toBe(false)
  })

  it.each(['', 'anything', 'constructor'])('topic "%s"', (topic) => {
    expect(validate({ topic }).isValid).toBe(false)
  })
})

it('counts characters the way the database does', () => {
  expect(validate({ body: '🌅'.repeat(2000) }).isValid).toBe(true)
  expect(validate({ body: '🌅'.repeat(29) }).isValid).toBe(false)
})
