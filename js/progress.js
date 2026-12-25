/* What is being built, shown as batteries on the home page.
   steps: how many steps the work has. done: how many are finished.
   hold:  true when the next step has not started, so nothing charges.
   Take a system off the list once it is finished. */
var SB_PROGRESS = {
  updated: '2026-12-25',
  items: [
    { en: 'Online co-op', zh: '联机合作', steps: 5, done: 1 },
    { en: 'Workshop mods', zh: '创意工坊', steps: 4, done: 1 },
    { en: 'Achievements', zh: '成就', steps: 3, done: 0 },
    { en: 'New melee moves', zh: '近战新动作', steps: 4, done: 1, hold: true }
  ]
};
