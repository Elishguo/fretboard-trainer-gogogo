# 指板训练 — 产品说明

个人用、免费、没有账号的吉他指板训练。数据只存在这台设备的浏览器里。界面是英文，音名用字母（C、F#、Bb）。文案集中在 `src/copy.ts`。配色见 `docs/DESIGN.md`。

这不是 Fretboard Trainer Pro，也不使用它的素材。结构上参考了 [guitar-fretboard-trainer-web](https://github.com/Jfadelli/guitar-fretboard-trainer-web)（纯模型、SVG 指板、本地 PWA）。那个仓库没有许可证，所以本仓库没有复制它的代码。

English, short: a local-only fretboard trainer. Five skills, four note drills, a placement quiz, a heatmap, and Leitner review. No server.

## 已完成 / 还没做

已完成，可以点、可以练：

- 音名四题：说出音名、找出音符、全部位置、速度挑战。说出音名和找出音符有计分、进度条和结算。全部位置和速度挑战是能用的基础版（见下面题型）。
- 音程、三和弦、音阶、琶音：指板会按真实音集亮起来，并判对错、记入复习盒。转位题用最低音判断，没有按法图。
- 约两分钟的摸底，按正确率跳过一部分音名课。
- 进度页：`24/78 notes known` 这种句子，薄荷绿表示已会，淡黄油色表示学习中，技能条，本周，五格复习盒。
- 设置：弦、品范围、自然音或十二音、升号或降号、左手镜像、音效、提醒时间、标准调弦。
- Web Audio：答完播放该音。第一次点按会解锁 iOS 的音频。
- 间隔重复存在 localStorage。

还没做，不要假装已经有：

- 只靠耳朵、不看指板的听音题。
- 三和弦的具体把位、CAGED、手指编号。转位只比较最低音是根音、三音还是五音。
- 音阶、琶音的「把每一个音都找出来」或走句。现在是辨认整组音。
- 每日练习混进音程和和弦。到期的音程卡片要到对应技能页点「复习到期」。
- 标准调弦以外的调弦。设置里的 Drop D、Open G、DADGAD 只是占位。
- 系统推送。提醒时间到了，只在首页显示一条提示。
- 账号、云同步、排行榜。

## 技能和题型

| 技能 | 内容 | 现在怎么练 |
| --- | --- | --- |
| 音名 | 十二音名 | 四种题，见下 |
| 音程 | 小二度到纯八度，含三全音 | 两个品位，说出音程。升序降序都算同一个音程 |
| 三和弦 | 大、小、减、增，以及转位 | 根音已知，辨认性质。转位题会写出最低音 |
| 音阶 | 大调、自然小调、大调五声、小调五声、布鲁斯 | 根音已知，辨认亮起来的音阶 |
| 琶音 | 大三、小三、属七、大七、小七 | 根音已知，辨认亮起来的琶音 |

音名题：

1. **说出音名**。一个品位高亮，从 C 到 B 的按钮里选。自然音模式下只有七个按钮。
2. **找出音符**。给出音名，在当前范围内点中任意一处都算对。
3. **全部位置**。把这个音在范围内的每一处都点出来。点错会记一次。全对且没有点错，这题算对。可以提前看剩余位置，这题算错。
4. **速度挑战**。60 秒，连续说出音名。时间到了进结算。
5. **Learn the notes（入门）**。新玩家的起点，在音名技能页和首页都标成 Start here。点进去直接到下一个还没学完的字母（第一次是 C），不再经过介绍页。按 C D E F G A B 的固定顺序，一个字母一轮：演示会自动走完这个字母在范围内的每个位置（一次只亮当前这一处并播放采样，大约 0.9 秒，上一处不再留在指板上），然后自动换成「找出全部位置」。全部点中后短暂停一下，再自动演示下一个字母。可以重播这一轮演示，或跳过演示去自己找。点「Check」后会亮出漏掉的位置，可以重试。演示屏上可以打开升降号，品丝范围在设置里（默认 0–12）。自然音走完后可以选择加上升号和降号，也可以直接进入混合轮。混合轮不再演示，随机穿插说出音名和找出音符，结束后给正确率，并建议去常规练习。已完成的字母存在 `beginner.completed`，找出的位置走原来的 Leitner，会进热力图。

一组普通练习大约 10 题。空弦这种很小的范围会短一些。全部位置最多 4 题。从课程点进去并做完，正确率达到 80% 则这课标成已完成。中途退出但已经答过题，进度会留下，课目标成「练过」，除非以前已经完成。

今日练习固定是音名：先出到期的位置，再从当前还没完成的音名课里抽还没练过的位置，不够就在当前设置范围内随机补满 10 题。

## 页面

路由是 hash，例如 `/#/skills/notes`。这样 GitHub Pages 不用额外的 404 回退。

| 路径 | 页面 |
| --- | --- |
| `/#/` | 今日。问候、连续天数、摸底入口、今日练习、四个快速开始、本周 |
| `/#/basics` | 两页图解入门：音名/唱名/数字与全半音，空弦，一品=半音，每根弦上的 C，G 大调。 |
| `/#/placement` | 摸底。介绍、12 题、结果 |
| `/#/skills` | 五项技能和进度 |
| `/#/skills/:skillId` | 课程列表。音名还有四种练法 |
| `/#/quiz/:skillId/:mode` | 练习。可选 `?lesson=`、`?review=1` |
| `/#/results` | 结算。正确率、平均用时、最不稳的几项 |
| `/#/progress` | 热力指板、技能条、本周、复习盒 |
| `/#/settings` | 设置 |

音名的 mode：`learn` `name` `find` `every` `speed` `today`。`learn` 是入门的 Learn the notes。

其他：`interval`、`triad`、`inversion`、`scale`、`arpeggio`。

底部四个标签是今日、技能、进度、设置。练习中不显示标签。

## 指板

- 弦号：`stringIndex` 0 是最粗的 6 弦，5 是 1 弦。
- 标准调弦空弦音：E A D G B E。音级 4, 9, 2, 7, 11, 4。MIDI 40, 45, 50, 55, 59, 64（E2 A2 D3 G3 B3 E4）。
- 某品的音：`(空弦音级 + 品位) mod 12`。
- 默认 0–12 品、六根弦，共 78 个位置。设置最高到 15 品。
- 右手竖屏：琴枕在上，品位向下，低音 E 在左。
- 矮窗口的横屏：琴枕在左，品位向右，低音 E 在上。
- 左手是上面的镜像。文字不倒转。
- 琴枕旁标空弦音名 E A D G B E（低音 E 在右手竖屏的左边）。品位数字仍在另一侧。进度页可以在品位上标音名。
- 三种指板外观（Dark wood / Light wood / Minimal）在今日页和设置里切换，存在 `settings.fretboardTheme`。点格子不会留下浏览器的蓝色焦点框；键盘焦点是一圈桃色细线。

品点：3、5、7、9、15 单点，12 品双点。

## 摸底

12 题，六根弦，0–5 品，十二个音。奇数题说音名，偶数题在指板上找。不受「只练自然音」影响，但升号或降号的显示跟着设置走。

| 正确率 | 等级 | 跳过的音名课 |
| --- | --- | --- |
| < 50% | 入门 | 无 |
| 50%–69% | 初级 | 空弦 |
| 70%–89% | 中级 | 空弦、一至三品自然音 |
| ≥ 90% | 熟练 | 再加第五品、低把位升降号 |

跳过的课可以再打开。再测一次如果更低，不会把已经完成的课退回去。

## 间隔重复

Leitner 五盒。答错立刻回到第 1 盒，马上到期。答对最多每天升级一次，所以不能在同一天里连点刷成「已会」。

| 进入的盒子 | 下次复习 |
| --- | --- |
| 1 | 立刻 |
| 2 | 1 天后 |
| 3 | 3 天后 |
| 4 | 7 天后 |
| 5 | 21 天后 |

新位置第一次答对进入第 2 盒，状态是学习中。再隔天答对三次，到第 5 盒，状态变成已会。已会后再答错，回到第 1 盒和学习中。

卡片 id：

- 位置：`pos:弦:品`，例如 `pos:0:5`
- 音程：`interval:音程id:根音音级`
- 三和弦：`triad:性质:根音音级`
- 转位：`inversion:性质:根音音级:0|1|2`
- 音阶：`scale:音阶id:根音音级`
- 琶音：`arpeggio:性质:根音音级`

音名题会同时更新位置掌握度和位置卡片。和声题只更新和声卡片，不会把整段音阶的格子都涂绿。

连续天数按本地日期。同一天多次练习只算一天。隔一天则从 1 重新计。本周日历从周一开始。

## 数据

键：`fretboard-trainer-gogogo:v1`

```ts
{
  version: 1,
  data: {
    settings: {
      enabledStrings: number[], // 0–5，至少一根
      minFret: number,
      maxFret: number,          // 0–15，默认 0–12
      noteFilter: 'chromatic' | 'naturals',
      accidental: 'sharp' | 'flat',
      leftHanded: boolean,
      sound: boolean,
      reminderTime: string | null, // "HH:MM"
      tuningId: 'standard'
    },
    positions: Record<string, {
      mastery: 'unknown' | 'learning' | 'known',
      correct: number,
      incorrect: number,
      totalMs: number,
      lastReviewedAt: number | null
    }>,
    cards: Record<string, {
      id: string,
      skill: 'notes' | 'intervals' | 'triads' | 'scales' | 'arpeggios',
      box: 1 | 2 | 3 | 4 | 5,
      dueAt: number,
      lapses: number,
      correctStreak: number,
      lastReviewedAt: number | null
    }>,
    streak: {
      lastPracticeDate: string | null, // YYYY-MM-DD
      current: number,
      best: number,
      history: string[]
    },
    placement: {
      completedAt: number,
      accuracy: number,
      level: 'intro' | 'elementary' | 'intermediate' | 'advanced',
      levelLabel: string
    } | null,
    lessons: Record<string, {
      status: 'new' | 'active' | 'done',
      bestAccuracy: number,
      attempts: number,
      skipped?: boolean
    }>,
    beginner: {
      completed: number[], // 音级 0–11，试奏成功过的字母
      accidentals: boolean,
      shuffleDone: boolean
    }
  }
}
```

坏数据要丢掉字段并回到默认值，不能把应用打崩。改结构时把 `version` 加一，并在 `src/storage/persist.ts` 里迁移。最近一组结算另存在 `sessionStorage` 键 `fretboard-trainer-gogogo:last-session`，刷新结算页还能看见。

课程 id 在 `src/model/catalog.ts`。新增一课：加一条 `Lesson`，如果摸底要跳过它，把 id 写进 `PLACEMENT_LEVELS`，并补测试。

## 声音

每个品位按标准调弦的 MIDI 播放（空弦 MIDI + 品位）。采样是 FluidR3_GM 的钢弦木吉他 `acoustic_guitar_steel`，来自 [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts)，许可是 CC BY 3.0。说明在 `public/samples/CREDITS.md`。文件是 E2（MIDI 40）到 D6（MIDI 86），每音一个 mp3，裁到约 1.35 秒、单声道 96 kbps。第一次点按会在手势里解锁音频（含 iOS 静音开关：`audioSession` 设为 playback，并播一段静音），同时预解码当前品丝范围内的采样。之后每次点按若上下文被挂起会再 resume。采样用整段 ArrayBuffer 解码，兼容旧 Safari 的回调形式。新的音会把上一组音短促淡出。和弦可以同时响，音程可以按顺序响。加载失败时退回原来的三角波合成。`npm run build:single` 会把采样内联成 data URI。GitHub Pages 上的地址带仓库子路径，采样和服务工作者都用这个 base。设置里可以关掉声音。点指板会从品位中心扩开一圈淡黄色涟漪；系统开了减少动态效果时只闪一下。

## 手机上打开

见 README 的 GitHub Pages 一节。合并到 `main` 之前，仓库设置里要把 Pages 的来源选成 GitHub Actions。地址会是 `https://elishguo.github.io/fretboard-trainer-gogogo/`。
