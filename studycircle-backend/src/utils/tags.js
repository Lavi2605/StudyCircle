// naive keyword-based auto-tagging for resources
const TAGS = {
  DSA: ['array','linked list','tree','graph','algorithm','sorting','searching','dynamic programming','dp'],
  Maths: ['math','calculus','algebra','geometry','probability','statistics'],
  AI: ['machine learning','neural','deep learning','ai','ml','nlp','vision'],
  DBMS: ['database','sql','mongodb','normalization','er diagram'],
  OS: ['operating system','process','thread','concurrency','deadlock','scheduling'],
  Networks: ['tcp','udp','network','osi','ip','routing','http','dns']
};

export const autoTag = (text) => {
  const lower = (text || '').toLowerCase();
  const tags = new Set();
  for (const [tag, keys] of Object.entries(TAGS)) {
    if (keys.some(k => lower.includes(k))) tags.add(tag);
  }
  return Array.from(tags);
};
