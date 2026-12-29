// Sample household used by the demo.
// effort = rough weight of a task (planning a trip counts for more than taking out the trash).

const PEOPLE = {
  claire: { name: 'Claire', side: 'right' },
  phil: { name: 'Phil', side: 'left' }
};

const RINGS = {
  daily: { label: 'Daily tasks', position: 'inner' },
  weekly: { label: 'Weekly & money', position: 'middle' },
  mental: { label: 'Mental load', position: 'outer' }
};

const DEFAULT_STATE = {
  agreed: 55, // Claire's agreed share of the work, in %
  nextId: 100,
  dismissed: [],
  tasks: [
    { id: 1, title: 'Cooked dinner 4 nights', ring: 'daily', owner: 'phil', effort: 4, source: 'Tapped', confirmed: true },
    { id: 2, title: 'Cooked dinner 3 nights', ring: 'daily', owner: 'claire', effort: 3, source: 'Tapped', confirmed: true },
    { id: 3, title: 'Dishes most nights', ring: 'daily', owner: 'claire', effort: 2, source: 'Tapped', confirmed: true },
    { id: 4, title: 'Walked Bruno every morning', ring: 'daily', owner: 'phil', effort: 1, source: 'Tapped', confirmed: true },

    { id: 5, title: 'Paid electricity bill', ring: 'weekly', owner: 'phil', effort: 1, source: 'Auto · Splitwise', confirmed: true },
    { id: 6, title: 'Grocery run', ring: 'weekly', owner: 'claire', effort: 2, source: 'Auto · Splitwise', confirmed: true },
    { id: 7, title: 'Laundry', ring: 'weekly', owner: 'phil', effort: 2, source: 'Tapped', confirmed: true },
    { id: 8, title: 'Cleaned the bathroom', ring: 'weekly', owner: 'claire', effort: 2, source: 'Tapped', confirmed: true },
    { id: 9, title: 'Monthly budget check-in', ring: 'weekly', owner: 'claire', effort: 1.5, source: 'Tapped', confirmed: true },
    { id: 10, title: 'Trash & recycling', ring: 'weekly', owner: 'phil', effort: 1, source: 'Tapped', confirmed: true },

    { id: 11, title: 'Kids’ school forms & deadlines', ring: 'mental', owner: 'claire', effort: 3, source: 'Auto · Email', confirmed: true },
    { id: 12, title: 'Booked vet appointment for Bruno', ring: 'mental', owner: 'claire', effort: 2, source: 'Auto · Calendar', confirmed: true },
    { id: 13, title: 'Noticed we’re out of detergent, ordered more', ring: 'mental', owner: 'claire', effort: 1, source: 'Tapped', confirmed: false },
    { id: 14, title: 'Remembered Aunt Rosa’s anniversary card', ring: 'mental', owner: 'claire', effort: 1, source: 'Tapped', confirmed: true },
    { id: 15, title: 'Planned weekend with friends', ring: 'mental', owner: 'phil', effort: 1.5, source: 'Auto · Calendar', confirmed: true },
    { id: 16, title: 'Renewed car insurance', ring: 'mental', owner: 'phil', effort: 1, source: 'Auto · Email', confirmed: true },
    { id: 17, title: 'Mom’s birthday gift (Dec 14)', ring: 'mental', owner: null, effort: 2, source: 'Auto · Calendar', confirmed: false }
  ]
};

// Past months for the timeline: Claire's share per ring [daily, weekly, mental]
const HISTORY = [
  { month: 'Jul', shares: [0.50, 0.52, 0.55], note: 'Even' },
  { month: 'Aug', shares: [0.48, 0.54, 0.57], note: 'Even' },
  { month: 'Sep', shares: [0.52, 0.57, 0.66], note: 'Phil starts new job', flag: true },
  { month: 'Oct', shares: [0.55, 0.60, 0.74], note: 'Leaning' },
  { month: 'Nov', shares: [0.54, 0.60, 0.79], note: 'Leaning' }
];
