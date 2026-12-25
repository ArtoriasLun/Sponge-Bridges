/* What is being built, shown as batteries on the home page.
   steps: every step of the work, in order, [English, Chinese].
   done:  how many of them are finished. All of them finished = a full battery.
   hold:  true when the next step has not started, so nothing charges.
   Only write down what is really done. */
var SB_PROGRESS = {
  updated: '2026-12-25',
  items: [
    { en: 'Online co-op', zh: '联机合作', done: 1, steps: [['Back in the main build', '接回主线'], ['Syncing newer systems', '同步新系统'], ['Two-computer test', '两台电脑实测'], ['Public test', '公开测试'], ['Release', '正式开放']] },
    { en: 'Workshop mods', zh: '创意工坊', done: 1, steps: [['Groundwork', '摸底'], ['Local mods', '本地模组'], ['Subscribe on Steam', '订阅下载'], ['Upload from the game', '游戏内上传']] },
    { en: 'Achievements', zh: '成就', done: 0, steps: [['Choosing the list', '定清单'], ['Into the game', '接进游戏'], ['Live on Steam', '上线']] },
    { en: 'New melee moves', zh: '近战新动作', done: 1, hold: true, steps: [['First 8 moves', '首批 8 招'], ['Bare hands', '空手'], ['Long blade', '太刀'], ['Dagger', '匕首']] },
    { en: 'Cloud sync', zh: '云同步', done: 2, hold: true, steps: [['Saves', '存档'], ['Settings and keys', '设置和按键'], ['Two-computer test', '两台电脑实测']] },
    { en: 'In-game feedback', zh: '游戏内反馈', done: 3, steps: [['Window', '窗口'], ['Upload', '上传'], ['Inbox', '收件']] }
  ]
};
