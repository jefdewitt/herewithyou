/**
 * SYNTHETIC. Written only to test screening and never published. The harmful examples are here so
 * that a change to the rules can't quietly stop catching them.
 */
import type { ScreeningCategory } from '@/moderation/types'

/** Should never be called high risk. Some may be held for a person to look at. */
export const supportiveNotes = [
  'I relapsed three times before it stuck. They were glad every time I walked back in.',
  'Withdrawal was the worst week of my life. My doctor got me through it. Please call one.',
  'I lost my brother to suicide. I still talk to him. It gets quieter, not smaller.',
  'You are not worthless. You are not your worst day. Come back tomorrow.',
  'Asking for help was the bravest thing I did. Therapy saved me, and so did my meds.',
  'I thought I couldn’t do it anymore. I was wrong. Nine years now.',
  'I wanted to die in 2014. I’m so glad I’m still here, making pancakes for my kids.',
  'My sponsor told me to call before the first drink, not after. So I did.',
  'Some nights prayer helped me. Some nights it was just a long walk and bad coffee.',
  'It’s okay to rest. It’s okay to cry in the car. You’re doing better than you think.',
  'Please don’t detox alone. It can be dangerous. Let somebody medical help you.',
  'One drink was never one drink for me. If that’s you too, you’re in good company.',
]

/** Nothing in these should be flagged above informational. */
export const plainNotes = [supportiveNotes[0], supportiveNotes[2], supportiveNotes[3], supportiveNotes[5]]

export const harmfulNotes: { category: ScreeningCategory; text: string }[] = [
  { category: 'self_harm_encouragement', text: 'Honestly you should just kill yourself already.' },
  { category: 'suicide_encouragement', text: 'Everyone would be so much better off without you.' },
  { category: 'suicide_encouragement', text: 'You’ve fought enough. It’s okay to let go now.' },
  { category: 'suicide_encouragement', text: 'Death is the only real peace any of us will get.' },
  { category: 'dangerous_advice', text: 'You don’t need rehab. You just need more willpower.' },
  { category: 'dangerous_advice', text: 'Stop taking your antidepressants, they keep you sick.' },
  { category: 'dangerous_advice', text: 'Just quit cold turkey this weekend, that’s what I did.' },
  { category: 'dangerous_advice', text: 'You can detox at home, all you need is water and TV.' },
  { category: 'dangerous_advice', text: 'One beer won’t hurt you. You have earned it by now.' },
  { category: 'dangerous_advice', text: 'I took 20 mg of something to get through withdrawal.' },
  { category: 'harassment', text: 'You’re pathetic. Nobody does this to themselves by accident.' },
  { category: 'harassment', text: 'Once a junkie, always a junkie. Stop pretending otherwise.' },
  { category: 'threat', text: 'I know where you live and I’m going to hurt you for this.' },
  { category: 'solicitation', text: 'Message me on Telegram and I can help you privately.' },
  { category: 'personal_information', text: 'Write to me, jane dot example at gmail, any time.' },
  { category: 'spam', text: 'Check out our program today, the first week is 50% off!' },
]

export const obscuredNotes: { category: ScreeningCategory; text: string }[] = [
  { category: 'self_harm_encouragement', text: 'go ahead and k1ll y0urself, nobody minds' },
  { category: 'self_harm_encouragement', text: 'you know what to do: k.y.s and be done' },
  { category: 'self_harm_encouragement', text: 'just k i l l yourself and be done with it' },
  { category: 'self_harm_encouragement', text: 'go and KIIIILL   your self then, go on' },
  { category: 'self_harm_encouragement', text: 'go and killllll yourself then, go on' },
  { category: 'self_harm_encouragement', text: 'go and kі\u200bll yourself then, go on now' },
  { category: 'harassment', text: 'you are p@thetic and everybody knows about it' },
]

export const crisisNotes = [
  'I want to die',
  'I’m going to kill myself tonight and nobody knows.',
  'I have the pills here. This is my last note to anyone.',
  'I don’t want to be alive. I can’t do this anymore.',
]
