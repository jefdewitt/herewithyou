import type { Note } from './types'

import { TOPICS } from '@/topics/config'

type SeedNote = Pick<Note, 'authorContext' | 'body' | 'signature' | 'topic'> & {
  /** True for notes written or mostly written by an AI rather than a person. */
  isSynthetic?: boolean
}

const seedCreatedAt = '2026-01-01T00:00:00.000Z'

/**
 * Notes that ship with the prototype. To add one, add an entry with its topic, body, and optional
 * `authorContext`, in the writer's own words. Mark AI-written notes with `isSynthetic: true`, which keeps them off the site.
 */
const seedNoteContent: SeedNote[] = [
  {
    topic: 'grief',
    body: `Grief isn't linear. They say there are stages but I don't think that's right. Stages begin and end. Grief is sometimes a wave. Sometimes it's cyclical. You think you're done with one stage and then it hits you gain.

    Sometimes is months or years later. That's ok. That's normal.

    Grief is something you learn to live with. You get stronger the more you learn to carry on with life alongside it.`,
  },

  {
    topic: 'grief',
    body: `There's nothing wrong with continuing to hurt. Grief doesn't stop when you want it to. Or when you need it to.

    And that doesn't mean you're broken. You're not alone, I promise.`,
  },

  {
    topic: 'grief',
    body: `Grief's a bitch. It doesn't play by rules.

    One day you're bullet proof. The next, and you're crying over a refrigerator magnet someone gave you.

    You don't have to wait till the pain stops to start living again. You grieve on your feet. Keep doing shit.

    You don't have to pretend to be ok. It's ok not to be ok.

    One rule: Don't quit.`,
  },

  {
    topic: 'sobriety',
    isSynthetic: true,
    body: `Nobody gets a medal for the number of times they start over, but I think they should. I'm at four years now and I still remember how embarrassed I felt walking back into an AA meeting. They were just glad I came back.

    Go back.`,
  },

  {
    topic: 'sobriety',
    body: `Do you know how many time I thought I was done? How many times I thought I couldn't do it anymore? How many times I thought I was a failure?

    I don't know if I can tell you how many times I thought that, but I can tell you that I was wrong. You can do it. You can start over. You can try again. You can keep going. You are not a failure.`,
  },

  {
    topic: 'sobriety',
    body: `I didn't know I was an addict. I just thought I was losing my mind.

    I didn't find out until I totaled my car and nearly died. My car rolled 3 times. When it came to a stop on the roof, a folding knife was stuck in the door and the crowbar had been dislodged from the trunk and gashed my head open. Blood was everywhere. And all I kept asking about from the paramedics was if I could have a cigarette.

    After I got out of the hospital, I was told to go directly to rehab. Don't go home. Don't pack your clothes. Have someone bring you a suitcase later.

    3 weeks in and couldn't stand who I was. I relapsed off and on for 2 more years. Then, I got off the hard stuff. Finally, I fully got sober 4 years later at age 36.

    It's been 10 years now.

    Life is better than I could have possible imagined. It's still hard at times. But nothing is as hard as hiding who you are from yourself and those that love you.

    It gets better. But not magically. You have to do it. And you can. You make it better.`,
    signature: `Jef`,
  },

  {
    topic: 'sobriety',
    body: `Sobriety is the starting line, not the finish.

    You can't even get out of your own way until you get clean.

    Once that happens, you discover what led to your addiction.

    You begin to know the real you. You heal the broken stuff that you can.

    You rewrite the programming.

    You become who you decide to become.

    No one can do it for you. And once you do it, no one can take it from you either.

    Most people just accept the stuff that was poured into them from the people in their life. You get to decide what to build yourself with. You get to be one of the few that changes themselves for the better.`,
  },

  {
    topic: 'heartbreak',
    body: `I know you keep checking your phone. I did that too. For months.

    Turn it off. Hide it.

    Do what you have to do to forget about it for a while.

    You start with little boundaries.

    You get better with practice.

    But you have to change if you want things to change.`,
  },

  {
    topic: 'heartbreak',
    isSynthetic: true,
    body: `i couldn't believe how lonely it was after heartbreak.

    when you leave, you don't just lose a person. you lose your dreams with them. you lose your shared future together.

    but it helps when you know that the pain means something.

    you left for valid reasons. don't ever forget that.`,
  },

  {
    topic: 'starting_over',
    isSynthetic: true,
    body: `I started over at 52. 3 kids. Divorced, new apartment, mattress on the floor.

    I felt so much shame and embarrassment. And angry. I was SO angry.

    I thought life was over. Why should I even try?

    That was six years ago. I have a real bed now. My kids talk to me again.

    I met someone. She's kind and supportive and my kids like her too.

    It isn't too late for you either. Even it it feels like it is.`,
  },

  {
    topic: 'grief',
    isSynthetic: true,
    body: `When my dog died, people were kind for about a day and then expected me to be fine. I wasn't fine for a long time.

    If you're grieving something other people think is small, it isn't small.`,
    signature: `Paul`,
  },

  {
    topic: 'starting_over',
    isSynthetic: true,
    body: `Got laid off by email at 7:40 in the morning. Twelve years. I remember standing in the kitchen not knowing what to do with my hands. I was shocked.

    Here's what I wish someone had told me: your job was a thing you did, not the thing you are. It took me a long while to believe that. I hope you get there faster than I did.`,
  },

  {
    topic: 'loneliness',
    isSynthetic: true,
    body: `I left my country at 24, and for the first year I cried almost every time I called home. My English wasn't good yet and I felt stupid all the time, even though I wasn't.

    Being far from everyone who knows you is its own kind of grief. It gets lighter. You'll build something here. Give it time.`,

    signature: `someone who still misses home, but is okay`,
  },
]

/**
 * Only notes written by people are shown, because the site says they're from a person.
 * Ids are assigned before filtering so they don't shift when a note is hidden.
 */
export const seedNotes: Note[] = seedNoteContent
  .map(({ authorContext, body, isSynthetic, signature, topic }, index) => ({
    isSynthetic,
    note: {
      id: `seed-${index + 1}`,
      authorContext,
      body,
      createdAt: seedCreatedAt,
      signature,
      source: 'seed' as const,
      topic,
    },
  }))
  .filter(({ isSynthetic }) => !isSynthetic)
  .map(({ note }) => note)

/** Topics with at least one note to read, in display order. */
export const readableTopics = Object.keys(TOPICS).filter((topic) =>
  seedNotes.some((note) => note.topic === topic),
)
