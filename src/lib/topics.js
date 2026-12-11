import { topics, dayByNumber, dayForDate, requiredItems } from './plan.js';

export const STATUSES = ['Not started', 'Learning', 'Learned', 'Revised'];

export function topicsForDate(date) {
  const d = dayForDate(date);
  return d ? topics.filter((t) => t.days.includes(d.day)) : [];
}

// Required items (core + required tasks) for the given day numbers of a topic.
export function topicItems(topic, nums = topic.days) {
  return nums.flatMap((n) => {
    const d = dayByNumber(n);
    return d ? requiredItems(d.date) : [];
  });
}

// User status if set, otherwise Learning once any required item is ticked.
export function effectiveStatus(data, topic, done) {
  const s = data.topics[topic.id] && data.topics[topic.id].status;
  if (s) return s;
  return topicItems(topic).some((i) => done[i.id]) ? 'Learning' : 'Not started';
}

// Review of one week. Only days up to `today` are judged.
export function weekReview(done, week, today) {
  const inWeek = (n) => {
    const d = dayByNumber(n);
    return Boolean(d) && d.date >= week.from && d.date <= week.to;
  };
  const completed = [];
  const notCompleted = [];
  for (const t of topics) {
    const nums = t.days.filter((n) => inWeek(n) && dayByNumber(n).date <= today);
    if (!nums.length) continue;
    const left = topicItems(t, nums).filter((i) => !done[i.id]).length;
    const entry = { topic: t, day: nums[0], date: dayByNumber(nums[0]).date, left };
    (left === 0 ? completed : notCompleted).push(entry);
  }
  const newTopics = topics
    .filter((t) => inWeek(Math.min(...t.days)))
    .map((t) => ({ topic: t, day: Math.min(...t.days) }))
    .sort((a, b) => a.day - b.day);
  const unfinished = notCompleted.reduce((s, x) => s + x.left, 0);
  return { completed, notCompleted, newTopics, unfinished };
}
