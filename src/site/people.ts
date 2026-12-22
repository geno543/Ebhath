// The team, as listed on the previous site. Names and roles are in messages/en.json under
// `people.<id>`. Only profile links that belong to the person are kept.
export const people: { id: string; place: 'eg' | 'ph' | 'tz'; group: 'teach' | 'run'; link?: string }[] = [
  { id: 'founder', place: 'eg', group: 'teach' },
  { id: 'jake', place: 'ph', group: 'teach' },
  { id: 'olive', place: 'tz', group: 'teach' },
  { id: 'dahman', place: 'eg', group: 'run', link: 'https://www.linkedin.com/in/muhammed-dahman-34868927a/' },
  { id: 'abdelaziz', place: 'eg', group: 'run', link: 'https://www.linkedin.com/in/abdelaziz-ahmed-830a692b3/' },
  { id: 'emam', place: 'eg', group: 'run', link: 'https://www.linkedin.com/in/omar-emam-b71421306/' },
  { id: 'negm', place: 'eg', group: 'run', link: 'https://www.linkedin.com/in/omar-negm-9b805726b/' },
  { id: 'abdelrahim', place: 'eg', group: 'run', link: 'https://www.linkedin.com/in/mohamed-ramadan-551a17272/' },
  { id: 'atia', place: 'eg', group: 'run' },
  { id: 'talaat', place: 'eg', group: 'run' },
];
