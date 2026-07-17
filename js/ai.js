/* Mock AI title generator */

const AI = (() => {
  const templates = {
    Professional: [
      'How {topic} Is Reshaping {audience} Strategies in 2026',
      'A Practical Framework for {topic} That {audience} Can Apply Today',
      'What {audience} Need to Know About {topic}',
      'The Business Case for Investing in {topic}',
      '{topic}: Key Insights for Modern {audience}',
      'From Plan to Publish: Mastering {topic} for {audience}',
    ],
    Casual: [
      'Let’s talk about {topic} (and why {audience} care)',
      '{topic} doesn’t have to be complicated — here’s the simple take',
      'Stuff {audience} actually need to know about {topic}',
      'My honest thoughts on {topic}',
      'Quick wins with {topic} for busy {audience}',
      'So you want better results with {topic}?',
    ],
    Witty: [
      '{topic}, but make it useful for {audience}',
      'Nobody asked, but here’s the truth about {topic}',
      '{audience} vs. {topic}: who wins?',
      'Stop overcomplicating {topic}. Seriously.',
      'The {topic} guide your future self will thank you for',
      '{topic} explained without the jargon (mostly)',
    ],
    Inspirational: [
      'Turning {topic} Into Your Next Breakthrough',
      'Why {audience} Who Embrace {topic} Go Further',
      'The Quiet Power of Getting {topic} Right',
      'Build Momentum With {topic} — Starting Today',
      'Your {topic} Journey Starts With One Clear Idea',
      'How {topic} Helps {audience} Create Work That Matters',
    ],
    Bold: [
      '{topic} Is Not Optional for {audience} Anymore',
      'Cut Through the Noise: Own {topic} Now',
      'The Uncomfortable Truth About {topic}',
      '{audience}: Stop Waiting — Start With {topic}',
      'Why Most {topic} Advice Fails (And What Works)',
      'Dominate Your Niche With Smarter {topic}',
    ],
    Friendly: [
      'A friendly guide to {topic} for {audience}',
      'Hey {audience} — let’s make {topic} easier',
      'Sharing what worked for us with {topic}',
      '{topic} tips we’d give a friend',
      'Come along: exploring {topic} together',
      'Helping {audience} feel confident about {topic}',
    ],
  };

  function pick(arr, n) {
    const copy = [...arr];
    const out = [];
    while (out.length < n && copy.length) {
      const i = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(i, 1)[0]);
    }
    return out;
  }

  function fill(template, topic, audience) {
    const aud = audience || 'creators';
    return template
      .replaceAll('{topic}', topic)
      .replaceAll('{audience}', aud);
  }

  /** @returns {Promise<string[]>} */
  function generateTitles({ topic, audience, tone, count = 5 }) {
    return new Promise((resolve) => {
      const delay = 700 + Math.random() * 900;
      setTimeout(() => {
        const pool = templates[tone] || templates.Professional;
        const extras = [
          `${topic}: A ${tone} Guide for ${audience || 'Your Audience'}`,
          `Everything ${audience || 'You'} Should Know About ${topic}`,
          `Rethinking ${topic} for Better Results`,
        ];
        const chosen = pick([...pool, ...extras], count);
        resolve(chosen.map((t) => fill(t, topic.trim(), (audience || '').trim())));
      }, delay);
    });
  }

  return { generateTitles };
})();
