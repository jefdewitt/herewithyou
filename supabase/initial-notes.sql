-- The notes the site launched with, word for word. Run once, after the migrations.
-- They're added as pending, so each one still has to be approved in the dashboard.

insert into public.notes (category, author_context, body) values
  ('grief', null,
'Grief isn''t linear. They say there are stages but I don''t think that''s right. Stages begin and end. Grief is sometimes a wave. Sometimes it''s cyclical. You think you''re done with one stage and then it hits you gain.

Sometimes is months or years later. That''s ok. That''s normal.

Grief is something you learn to live with. You get stronger the more you learn to carry on with life alongside it.'),

  ('grief', null,
'There''s nothing wrong with continuing to hurt. Grief doesn''t stop when you want it to. Or when you need it to.

And that doesn''t mean you''re broken. You''re not alone, I promise.'),

  ('grief', null,
'Grief''s a bitch. It doesn''t play by rules.

One day you''re bullet proof. The next, and you''re crying over a refrigerator magnet someone gave you.

You don''t have to wait till the pain stops to start living again. You grieve on your feet. Keep doing shit.

You don''t have to pretend to be ok. It''s ok not to be ok.

One rule: Don''t quit.'),

  ('sobriety', null,
'Do you know how many time I thought I was done? How many times I thought I couldn''t do it anymore? How many times I thought I was a failure?

I don''t know if I can tell you how many times I thought that, but I can tell you that I was wrong. You can do it. You can start over. You can try again. You can keep going. You are not a failure.'),

  ('sobriety', '— Jef',
'I didn''t know I was an addict. I just thought I was losing my mind.

I didn''t find out until I totaled my car and nearly died. My car rolled 3 times. When it came to a stop on the roof, a folding knife was stuck in the door and the crowbar had been dislodged from the trunk and gashed my head open. Blood was everywhere. And all I kept asking about from the paramedics was if I could have a cigarette.

After I got out of the hospital, I was told to go directly to rehab. Don''t go home. Don''t pack your clothes. Have someone bring you a suitcase later.

3 weeks in and couldn''t stand who I was. I relapsed off and on for 2 more years. Then, I got off the hard stuff. Finally, I fully got sober 4 years later at age 36.

It''s been 10 years now.

Life is better than I could have possible imagined. It''s still hard at times. But nothing is as hard as hiding who you are from yourself and those that love you.

It gets better. But not magically. You have to do it. And you can. You make it better.'),

  ('sobriety', null,
'Sobriety is the starting line, not the finish.

You can''t even get out of your own way until you get clean.

Once that happens, you discover what led to your addiction.

You begin to know the real you. You heal the broken stuff that you can.

You rewrite the programming.

You become who you decide to become.

No one can do it for you. And once you do it, no one can take it from you either.

Most people just accept the stuff that was poured into them from the people in their life. You get to decide what to build yourself with. You get to be one of the few that changes themselves for the better.'),

  ('heartbreak', null,
'I know you keep checking your phone. I did that too. For months.

Turn it off. Hide it.

Do what you have to do to forget about it for a while.

You start with little boundaries.

You get better with practice.

But you have to change if you want things to change.')
on conflict do nothing;
