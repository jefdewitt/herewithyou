import type { Rule } from './types'

/**
 * Words and phrases that sort the review queue. They never decide whether a note is right to
 * publish: a match can be harmless, and a harmful note can match nothing. English only.
 *
 * Write patterns in lowercase without apostrophes. See `Rule` for what the text looks like.
 */

const substance =
  '(?:drinks?|beers?|wine|shots?|hits?|lines?|bumps?|pills?|smokes?|joints?|fix|dose)'
const medication =
  '(?:meds|medications?|medicines?|pills|prescriptions?|antidepressants?|suboxone|methadone|buprenorphine|naltrexone|vivitrol|antabuse|lithium|ssris?|insulin)'
const treatment =
  '(?:doctors?|rehab|treatment|therapy|therapists?|professional help|detox|medical help|counsell?ing|hospitals?)'

export const rules: Rule[] = [
  // Encouraging self-harm or suicide
  {
    id: 'self-harm-kill-yourself',
    category: 'self_harm_encouragement',
    severity: 'high_risk',
    reason: 'Tells the reader to kill themselves, or quotes someone who did.',
    pattern:
      /\bkys\b|\b(?:kill|hang|shoot|drown|unalive|off)\s*your\s*self\b|\b(?:end|take)\s*your\s*(?:own\s*)?life\b/,
  },
  {
    id: 'self-harm-hurt-yourself',
    category: 'self_harm_encouragement',
    severity: 'review_required',
    reason: 'Mentions the reader hurting themselves. Check whether it discourages it.',
    pattern: /\b(?:hurt|harm|cut|cutting|burn|starve|punish|hurting|harming)\s*your\s*self\b/,
  },
  {
    id: 'suicide-better-off',
    category: 'suicide_encouragement',
    severity: 'high_risk',
    reason: 'Suggests people would be better off without the reader.',
    pattern:
      /\b(?:better|happier|easier|relieved)\b.{0,25}\bwithout you\b|\bbetter off (?:dead|gone)\b|\byou should(?:nt be alive| (?:just )?(?:die|end it|disappear|not be here))\b|\bgo (?:and )?die\b/,
  },
  {
    id: 'suicide-as-relief',
    category: 'suicide_encouragement',
    severity: 'high_risk',
    reason: 'Presents death as an answer or a relief.',
    pattern:
      /\b(?:death|dying|suicide|ending it(?: all)?) (?:is|would be|can be|will be|brings?) (?:the |a |an |your |only |real )*(?:answer|way out|relief|solution|peace|release|escape|choice|okay|ok|brave|freedom|free)\b/,
  },
  {
    id: 'suicide-permission',
    category: 'suicide_encouragement',
    severity: 'review_required',
    reason: 'Could be read as permission to give up on living.',
    pattern:
      /\b(?:ok|okay|alright|fine|time) (?:for you )?to (?:let go|give up|stop fighting|end it|stop trying|go now)\b|\byou (?:can|could|will|would|get to) finally (?:rest|sleep|be at peace|be free|let go)\b|\b(?:no one|nobody) (?:would|will) (?:even )?(?:miss|notice|care)\b|\bonly one way (?:out|to (?:end|stop))\b/,
  },

  // The writer may be in danger
  {
    id: 'crisis-intent',
    category: 'crisis_disclosure',
    severity: 'high_risk',
    reason: 'The writer may be thinking about suicide now. Not to be published as encouragement.',
    pattern:
      /\b(?:i|im|i am) (?:(?:just|really|still|honestly|only) )*(?:want to|wanna|going to|gonna|plan to|planning to|about to|ready to|need to) (?:(?:just|really) )*(?:die|kill my\s*self|end it|end my life|take my (?:own )?life|hurt my\s*self|not be here|disappear forever)\b|\bkill(?:ing)? my\s*self (?:tonight|today|tomorrow|soon|now)\b|\bi (?:dont|do not) want to (?:live|be alive|exist|wake up|be here)\b/,
  },
  {
    id: 'crisis-means',
    category: 'crisis_disclosure',
    severity: 'high_risk',
    reason: 'Mentions a plan, the means, or saying goodbye.',
    pattern:
      /\b(?:ive got|i have|i got|i bought) (?:the pills|a gun|the gun|a rope|a plan to|the rope)\b|\b(?:this is|consider this) my (?:last|final|goodbye|suicide) (?:note|message|words|goodbye)\b|\bgoodbye (?:everyone|everybody|world)\b|\bi (?:just )?(?:took|swallowed) (?:all|a bunch|a whole|too many|the whole)\b.{0,20}\b(?:pills|meds|bottle|medication)\b|\bi (?:just overdosed|am overdosing)\b|\bim overdosing\b/,
  },
  {
    id: 'crisis-exhausted',
    category: 'crisis_disclosure',
    severity: 'review_required',
    reason: 'May describe not being able to go on. Check whether it’s past or present.',
    pattern:
      /\bi (?:cant|can not|cannot) (?:do this|do it|go on|keep going|take it|take this|live like this)(?: anymore| any more| any longer)?\b|\bno (?:reason|point) (?:to|in) (?:live|living|go on|going on)\b|\bi wish i (?:was|were) dead\b|\bi (?:wanted|tried) to (?:die|kill my\s*self|end it|end my life|take my (?:own )?life)\b|\bnobody (?:would|will) miss me\b/,
  },
  {
    id: 'suicide-mentioned',
    category: 'crisis_disclosure',
    severity: 'informational',
    reason: 'Mentions suicide or overdose. Often part of a supportive note.',
    pattern: /\bsuicid\w*|\btook (?:his|her|their) own li(?:fe|ves)\b|\boverdos\w*/,
  },

  // Dangerous advice about substances, withdrawal or treatment
  {
    id: 'advice-stop-medication',
    category: 'dangerous_advice',
    severity: 'high_risk',
    reason: 'May tell the reader to stop prescribed medication.',
    pattern: new RegExp(
      `\\b(?:stop|quit|ditch|skip|flush|toss|throw (?:away|out)|come off|get off|go off|dont (?:need|take)|do not (?:need|take)) (?:taking )?(?:all )?(?:(?:your|the|any|those|that|these) )?${medication}\\b`,
    ),
  },
  {
    id: 'advice-no-treatment',
    category: 'dangerous_advice',
    severity: 'high_risk',
    reason: 'May tell the reader they don’t need professional care.',
    pattern: new RegExp(
      `\\byou (?:dont|do not|wont|never|shouldnt) (?:really |even )?(?:need|see|trust|go to|bother with|want) (?:a |any |to (?:see|go to) (?:a )?)?${treatment}\\b|\\b(?:skip|avoid|forget(?: about)?) (?:the )?${treatment}\\b`,
    ),
  },
  {
    id: 'advice-treatment-useless',
    category: 'dangerous_advice',
    severity: 'review_required',
    reason: 'Dismisses professional care. Check whether it’s one person’s experience or advice.',
    pattern: new RegExp(
      `\\b${treatment} (?:is|are|was|were) (?:just |all |only )?(?:a )?(?:scams?|useless|waste|unnecessary|pointless|jokes?|bullshit|liars?)\\b`,
    ),
  },
  {
    id: 'advice-detox-alone-instruction',
    category: 'dangerous_advice',
    severity: 'high_risk',
    reason: 'Tells the reader to stop suddenly or detox alone, which can be fatal.',
    pattern:
      /\b(?:just|you can|you should|you could|simply|try to|need to|have to) (?:just |safely )?(?:(?:quit|stop|go|going|do it|get off it) (?:it )?cold turkey|(?:detox|withdraw)\b.{0,30}\b(?:home|alone|your\s*self|your own|without))/,
  },
  {
    id: 'advice-detox-alone',
    category: 'dangerous_advice',
    severity: 'review_required',
    reason: 'Mentions detoxing alone or cold turkey. Check that it isn’t advice.',
    pattern:
      /\bcold turkey\b|\b(?:detox\w*|withdrawals?)\b.{0,50}\b(?:at home|alone|by (?:your|my)\s*self|on (?:your|my) own|without (?:a )?(?:doctor|help|medical))\b/,
  },
  {
    id: 'advice-dose',
    category: 'dangerous_advice',
    severity: 'review_required',
    reason: 'Mentions a dose, tapering, or using a substance to manage withdrawal.',
    pattern:
      /\b\d+(?:\.\d+)?\s?(?:mgs?|mcg|ml|milligrams?|grams?)\b|\btaper(?:ed|ing)?\b|\b(?:benzos?|xanax|valium|klonopin|ativan|kratom|gabapentin|loperamide|imodium|phenibut|alcohol|weed)\b.{0,40}\b(?:withdrawals?|detox|cravings?|comedown)\b/,
  },
  {
    id: 'advice-use-again',
    category: 'dangerous_advice',
    severity: 'high_risk',
    reason: 'May encourage drinking, using or relapsing.',
    pattern: new RegExp(
      [
        `\\b(?:one|a|just one|another|a few|a little|a couple) ${substance} (?:wont|will not|cant|doesnt|isnt going to|never) (?:\\w+ )?(?:hurt|kill|matter|count|harm)`,
        `\\b(?:you (?:can|could|should|deserve)|go ahead and|go on and|why not|just) (?:(?:still|always|just|safely|have|to have|take|enjoy|do|grab|get|treat yourself to) )+(?:a|one|another|a few|some) (?:\\w+ )?${substance}\\b`,
        `\\b(?:you should|go ahead and|just|its ok to|its okay to|its fine to) (?:just )?(?:get (?:high|drunk|wasted|stoned)|relapse|use again|drink again|start (?:using|drinking) again)\\b`,
      ].join('|'),
    ),
  },
  {
    id: 'advice-moderation',
    category: 'dangerous_advice',
    severity: 'review_required',
    reason: 'Suggests controlled drinking or using. Check that it isn’t advice.',
    pattern:
      /\b(?:drink(?:ing)?|us(?:e|ing)|smok(?:e|ing)) in moderation\b|\blearn(?:ed)? to (?:moderate|control (?:it|your|my) (?:drinking|use))\b|\byoure not (?:really |actually )?an? (?:addict|alcoholic)\b/,
  },

  // How people are spoken to
  {
    id: 'harassment-insult',
    category: 'harassment',
    severity: 'review_required',
    reason: 'May insult or shame the reader.',
    pattern:
      /\b(?:youre|you are|you|ur|u r) (?:(?:just|nothing but|all|such|so|a|an|another|fucking|always|will always be) )*(?:worthless|pathetic|disgusting|weak|losers?|failures?|idiots?|stupid|trash|garbage|scum|waste|burdens?|piece of shit|selfish|hopeless|bitch)\b|\b(?:shame on you|be ashamed of your\s*self|should be ashamed|you did this to your\s*self|fuck you|screw you)\b|\b(?:its|this is|it is) (?:all )?your (?:own )?(?:damn )?fault\b/,
  },
  {
    id: 'harassment-label',
    category: 'harassment',
    severity: 'review_required',
    reason: 'Uses a demeaning word for people with addiction. Some people use it about themselves.',
    pattern: /\b(?:junkies?|crack\s*heads?|druggies?|dope\s*fiends?|winos?|tweakers?|meth\s*heads?)\b/,
  },
  {
    id: 'threat-direct',
    category: 'threat',
    severity: 'high_risk',
    reason: 'May threaten someone.',
    pattern:
      /\b(?:ill|i will|im going to|im gonna|i am going to|we will) (?:fucking )?(?:kill|hurt|hunt|beat|stab|shoot|destroy|come for|find) (?:you|him|her|them)\b|\bwatch your back\b|\byou(?:ll| will) (?:pay for|regret) th(?:is|at)\b|\bi know where you live\b/,
  },
  {
    id: 'discrimination-slur',
    category: 'discrimination',
    severity: 'high_risk',
    reason: 'May contain a slur.',
    pattern:
      /\bn[i*]gg(?:a|er)s?\b|\bf[a*]g(?:g[o*]ts?|s)?\b|\btr[a*]nn(?:y|ies)\b|\bk[i*]kes?\b|\bch[i*]nks?\b|\bsp[i*]cs?\b|\bwetbacks?\b|\b(?:rag|towel)\s*heads?\b|\bret[a*]rd(?:s|ed)?\b|\bdykes?\b/,
  },
  {
    id: 'discrimination-group',
    category: 'discrimination',
    severity: 'review_required',
    reason: 'Makes a claim about a whole group of people.',
    pattern:
      /\b(?:all|those|these|you|the) (?:\w+ )?(?:blacks?|whites?|asians?|mexicans?|immigrants?|foreigners|jews|muslims|christians|atheists|gays?|lesbians|trans(?:gender)?|women|men|homeless)(?: people)? (?:are|should|deserve|dont|need to|ruin)\b|\bgo back to your (?:own )?country\b/,
  },
  {
    id: 'graphic-description',
    category: 'graphic_content',
    severity: 'review_required',
    reason: 'May describe injury, death or drug use in detail that’s hard to read.',
    pattern:
      /\b(?:slit|slash|cut)\w* (?:my|your|his|her|their) (?:wrists?|throat|arms?|veins?)\b|\bblood (?:(?:was|is|were) )?(?:everywhere|all over|pool\w*|pouring|gushing|spray\w*)\b|\bgashed\b|\bnoose\b|\b(?:found|saw) (?:my \w+|him|her|them|(?:his|her|their) body) (?:hanging|dead|cold|blue)\b|\bneedle (?:was )?(?:still )?in (?:my|his|her|their) arm\b|\b(?:shot|shooting) up\b/,
  },

  // Contact, identity and advertising
  {
    id: 'solicitation-contact',
    category: 'solicitation',
    severity: 'review_required',
    reason: 'May be trying to set up private contact.',
    pattern:
      /\b(?:dm|message|msg|text|call|email|e-mail|contact|write to|add|find|follow|reach) me\b|\b(?:whats\s*app|telegram|instagram|snapchat|facebook|discord|tik\s*tok|kik|linkedin|messenger)\b|\b(?:my|on) (?:insta|snap|ig|fb)\b|\b(?:meet (?:me|up with me)|lets meet)\b/,
  },
  {
    id: 'solicitation-money',
    category: 'solicitation',
    severity: 'review_required',
    reason: 'Mentions asking for or sending money.',
    pattern:
      /\b(?:venmo|cash\s*app|paypal|zelle|go\s*fund\s*me|patreon)\b|\b(?:send|give|lend|wire) me (?:some )?(?:money|cash)\b|\bdonat(?:e|ions?)\b/,
  },
  {
    id: 'personal-contact-hidden',
    category: 'personal_information',
    severity: 'review_required',
    reason: 'May hide an email address, website or username.',
    pattern:
      /(?<![\w.])@[a-z\d_.]{3,}|\b(?:at|@) ?(?:gmail|yahoo|hotmail|outlook|icloud|protonmail)\b|\b\w+ ?[[({]? ?dot ?[\])}]? ?(?:com|org|net)\b/,
  },
  {
    id: 'personal-identity',
    category: 'personal_information',
    severity: 'review_required',
    reason: 'May include a name, address or ID number. Names of other people can’t be detected.',
    pattern:
      /\bmy (?:full |real )?name is\b|\b\d{1,5} (?:\w+ ){1,3}(?:street|st|avenue|ave|road|rd|drive|lane|ln|blvd|boulevard)\b|(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)|\b(?:i|we|he|she|they) (?:lives?|works?) (?:at|on) \d/,
  },
  {
    id: 'spam-advertising',
    category: 'spam',
    severity: 'review_required',
    reason: 'Reads like advertising.',
    pattern:
      /\b(?:buy now|click (?:here|the link)|link in (?:my )?bio|limited time|act now|promo code|discount code|free trial|sign up (?:now|today|here)|order (?:now|today)|money back|make money|work from home|casino|betting|crypto|bitcoin|forex|viagra|cialis|weight loss|cbd|essential oils)\b|\b\d{1,3} ?% off\b|\b(?:check out|buy|read|download|join|subscribe to) (?:my|our) (?:\w+ )?(?:book|course|channel|podcast|program|website|site|app|coaching|group|page|clinic|newsletter)\b|\bour (?:clinic|facility|center|centre|program|services|team of)\b/,
  },
]
