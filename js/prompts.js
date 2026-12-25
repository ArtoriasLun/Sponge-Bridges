/* Dev prompts, short versions. id, picture, sample page (or none), and the text in both languages. */
var PROMPTS = [
{ id: 'balance', play: 'balance', zh: ['负重平衡', `做一个"背着货物走路，越贪越站不稳"的送货小游戏。俯视一块场地，箱子散在地上，全部送到一个终点。

平衡规则
- 有一个负重上限，没超过时完全不晃。超过以后才开始：用一个数表示倾斜，0 是正中，±1 失控，±1.4 摔倒；再用一个数表示倾斜的速度。
- 倾斜会自己变大：越歪越快，超重越多越快。
- 货物会往你走的方向拽，跑起来拽得更狠。每隔一两秒脚下绊一下，朝随机一边。
- 鼠标左键往左压，右键往右压（手柄用两个扳机），每个键给一个固定大小的力。加阻尼，别让它像钟摆一样甩。
- 蹲下几乎不晃，但慢一半以上。跑得快，但耗气力。

失控和摔倒
- 过了 ±1 会沿着刚才走的方向一直滑，方向键不管用，只能把重心压回来。
- 滑着撞到东西：受伤，掉最上面一箱，重心归零。
- 到 ±1.4 才真的倒：整摞货散一地，人趴一会儿，得自己一箱一箱捡回来。

场地
- 石头和木桩挡路；火和荆棘伤人；泥地会让脚下打滑；补给箱能回体力。
- 箱子有轻有重，重量直接写在箱子上。
- 场地是固定的，每次一样，玩几遍就能记住哪些箱子顺路。

难度
- 要送的总重量和时限要卡到：一次背一点肯定来不及，一次全背上肯定摔。
- 先只做规则，写一个没有画面的小程序，模拟几种玩家各跑几十遍：不管平衡、一直蹲着、只背轻货、第一次玩、记住路线的人。前三种永远过不了，第一次玩的几乎过不了，记住路线又手稳的必过。数字对了再接画面。`],
en: ['Balance', `Build a small delivery game about carrying too much. A field seen from above, crates lying about, one place to bring them.

Balance
- There is a weight limit. Under it nothing sways. Over it, one number is the lean: 0 is upright, ±1 is out of control, ±1.4 is a fall. A second number is how fast it is leaning.
- The lean grows by itself: faster the further it is, faster the more overloaded you are.
- The load drags the way you walk, harder at a run. Every second or two a foot catches, to a random side.
- Left mouse leans left, right mouse leans right (the triggers on a gamepad). Each gives one fixed push. Add damping so it never swings like a pendulum.
- Crouching hardly sways but is less than half as fast. Running is quick but costs breath.

Losing it
- Past ±1 you keep sliding the way you were walking. The walking keys do nothing; all you can do is lean it back.
- Hit something while sliding: you are hurt, the top crate comes off, and the lean goes back to zero.
- Only at ±1.4 do you go down. The whole stack scatters, you lie there a moment, and you pick it up crate by crate.

The field
- Rocks and logs block the way, fire and thorns hurt, mud makes you slip, supply boxes give health back.
- Crates are light or heavy, and the weight is written on them.
- The field is the same every time, so a few tries teach you which crates lie on the way.

Difficulty
- Set the total weight and the clock so that small loads are always too slow and taking everything always ends on the ground.
- Do the rules first. Write a small program with no graphics that plays several kinds of people a few dozen times each: ignoring the lean, always crouching, light loads only, first try, and somebody who knows the route. The first three must never pass, a first try almost never, and a steady player who knows the route always. Only then draw it.`] },
{ id: 'drive', play: 'drive', zh: ['开车手感', `做一套俯视或追尾视角的开车手感，要好上手，但不同的车明显不一样。

做法
- 把速度拆成"车头方向"和"侧向"两部分，分别处理。
- 侧向速度每帧衰减一部分，衰减快慢就是抓地力。拉手刹时抓地力降到三成，自然就会漂移。
- 转向力度随速度变化：低速转不动，中速最灵活，高速变迟钝。
- 每辆车只用六个数描述：加速、极速、转向、抓地、重量、碰撞半径。

撞击
- 撞墙：只抵消撞向墙的那部分速度，再弹回一点，保留沿墙滑行。
- 撞散落物：物体飞出去，车按"物体重量 ÷ 车重"损失一点速度。

镜头
- 镜头方向要比车头慢半拍，速度越快拉得越远；镜头进墙时立刻拉近，离开后慢慢放回。

一关
- 限时送完固定的几单，路线每次一样，我靠多跑几遍记住。
- 撞重了货会碎，碎光了要回去重新装。
- 要难：第一次跑几乎赶不上，练熟了大多能过，不失误还剩十秒左右。用几种水平的模拟司机跑几十遍来定时间。

验收
- 摩托、皮卡、厢货跑同一条路线，不看画面也能从手感分出是哪一辆。
- 把六个数放在一张表里，方便我直接改。`],
en: ['Driving feel', `Build driving that is easy to pick up, seen from behind or above, where each vehicle clearly feels different.

How
- Split the speed into two parts, along the nose and sideways, and handle them separately.
- Sideways speed fades every frame. How fast it fades is the grip. The handbrake cuts grip to a third, and drifting comes for free.
- Steering depends on speed: nothing when crawling, sharpest in the middle, dull at the top.
- Describe each vehicle with six numbers only: pull, top speed, steering, grip, weight, collision radius.

Hitting things
- Walls: cancel only the speed going into the wall, bounce a little, keep sliding along it.
- Loose things: they fly, and the vehicle loses speed by their weight divided by its own.

Camera
- The camera turns half a beat after the nose and pulls back with speed. If it would enter a wall, come in at once and ease out later.

One run
- A fixed set of deliveries against the clock, the same route every time, so I learn it by driving it.
- Hard knocks break parcels. Break them all and I go back for more.
- Make it hard: almost nobody makes it the first time, most make it once they have learnt it, and a clean run has about ten seconds left. Set the time by running simulated drivers of several skills, dozens of times each.

Done when
- A motorbike, a pickup and a van on the same route can be told apart by feel alone.
- The six numbers sit in one table I can edit.`] },
{ id: 'range', play: 'range', zh: ['射击手感', `做一把手枪，俯视、身后、第一人称三种视角都能用。三个视角共用同一把枪：散布、后坐、弹匣、换弹完全一样，只有镜头和准星不同。

准星
- 身后和第一人称：鼠标转镜头，十字永远固定在屏幕正中，不跟着鼠标跑。十字是一个小点加四条短线，短线离中心的距离就是真实散布，不许骗人。
- 按住右键举枪后，多画一个圆圈，跟着手的晃动漂。子弹打在圆圈那里，不是十字那里。
- 俯视：准星是鼠标下的一个圆环。举枪时从枪口画一条虚线穿过圆环，两边各一条细线，夹角就是真实散布。

手感
- 散布 = 腰射基础 + 连射累积 + 移动。举枪 0.2 秒收拢，刚举起时手不稳，稳住约 0.8 秒后几乎指哪打哪。
- 举太久手会累，晃得越来越厉害，放下枪慢慢恢复。
- 后坐：每发把视角往上顶约 1.2 度，再带一点随机左右。停火 0.08 秒后开始自己回正，0.25 秒回完。玩家往下压枪时，先抵掉还没回正的那部分，不要回正过头。
- 第三人称的后坐只取六成多，不然远镜头看着太晃。

每次开火在 0.1 秒内同时给出
枪声、视角上抬、十字瞬间张开再收回、弹道线、命中处的碎屑。

命中标记
- 普通命中：四条白色斜线，弹一下就淡出。打倒：更长更粗的红色斜线往中间合拢。爆头再加一声高音。

一关
- 限时打倒够数的靶，命中率也要够，两样都到才过关。靶子每次按同样的顺序出现，混几个不能打的。
- 要难：第一次几乎过不了，记住顺序又练稳了手才行。不举枪乱扫一定过不了。用几种水平的模拟射手来定数字。

验收
- 列一张表：站着、走动、连射、举枪、举枪站稳，这五种情况的散布角度。
- 换视角时，正在进行的换弹不能被打断。`],
en: ['Shooting feel', `Build one pistol that works from above, from behind and through the eyes. All three views share the same gun: same spread, kick, magazine and reload. Only the camera and the crosshair change.

Crosshair
- Behind and through the eyes: the mouse turns the camera and the cross stays dead centre. It never chases the mouse. It is a small dot and four short ticks, and the distance of the ticks is the real spread. Never lie.
- Hold the right button to raise the gun, and a ring appears that drifts with the hand. The round goes where the ring is, not where the cross is.
- From above: a ring under the mouse. With the gun raised, a dashed line runs from the muzzle through the ring, with a thin line either side. The angle between them is the real spread.

Feel
- Spread = hip base + rapid fire + moving. Raising the gun closes it in 0.2 seconds. The hand is unsteady at first, and after about 0.8 seconds the round goes almost exactly where you point.
- Hold it up too long and the arm tires and shakes more. Lower the gun to recover.
- Kick: each shot lifts the view about 1.2 degrees with a little random left or right. 0.08 seconds after the last shot it starts coming back by itself and is home in 0.25. If the player pulls down, use up the lift that has not come back yet first, so it never overshoots.
- From behind, use about two thirds of the kick, or the far camera looks too shaky.

Within 0.1 seconds of every shot
The bang, the lift, the cross springing open and closing, a tracer, chips where it lands.

Hit marks
- A hit: four white diagonal strokes that pop and fade. A takedown: longer, thicker red strokes closing in. A head shot adds a high ring.

One run
- Drop enough targets before the clock runs out, with good enough accuracy. Both, or it does not count. The targets come in the same order every time, with a few I must not shoot.
- Make it hard: almost nobody passes the first time. It takes knowing the order and a steady hand, and spraying from the hip never passes. Set the numbers with simulated shooters of several skills.

Done when
- There is a table of the spread angle standing, walking, firing fast, aiming, and aiming once steady.
- Changing view does not interrupt a reload.`] },
{ id: 'maker', play: 'maker', zh: ['像素小人生成器', `写一个程序，用一小段描述画出像素小人，不用任何图片素材。

描述里有什么
肤色、发型、发色、帽子、脸部配件、衣服类型、上衣色、裤子色、鞋色、背包、武器、体格。

怎么画
- 画布 56×64，脚底固定在同一行，换衣服不会上下跳。
- 身体用"粗线段"画：大腿、小腿、上臂、前臂各一段。每段右下侧自动用深一号的颜色。
- 所有部件画完后，沿外轮廓统一描一圈深色边。
- 只画三个方向：侧面、背面、正面。另一侧用镜像。

动作
- 走路 8 帧，由一个相位数推出来，左右腿差半圈，手臂和腿相反。
- 站立、举枪、挥击两帧、蹲下、受击、倒地各一套。
- 所有动作排进一张 8×5 的图里，返回这张图和脚底位置。

验收
- 把 6 种完全不同的描述各画一整张排在一起给我看。
- 随机生成 200 个，检查没有空白、没有画出格子外。`],
en: ['Pixel people', `Write a program that paints a pixel person from a short description, with no image files.

The description holds
Skin, hair style and colour, hat, face piece, kind of clothes, top, legs and boot colours, what is on the back, weapon, build.

Painting
- The canvas is 56 by 64 and the feet always sit on the same row, so changing clothes never makes them jump.
- Bodies are thick line segments: thigh, shin, upper arm, forearm. The lower right of each takes a darker shade by itself.
- When every part is down, draw one dark line round the whole outline.
- Paint three views only: side, back, front. Mirror for the other side.

Moves
- Eight walking frames worked out from one phase number. Legs half a turn apart, arms opposite.
- Standing, aiming, two frames of a swing, crouching, hurt, lying down.
- Put them all on one sheet of 8 by 5 and return it with the height of the feet.

Done when
- Six very different descriptions are painted side by side for me to see.
- Two hundred random ones have been checked: none empty, none outside the cell.`] },
{ id: 'traps', play: 'traps', zh: ['陷阱谜题', `做一个俯视的机关小谜题：我走进去，拿到货，再活着走出来。

手感
- 走路要连贯：按下就走，松手就停，转弯和掉头都不顿。
- 推箱子时人和箱子一起动，不要一跳一跳。

三样东西
- 尖刺：自己起落。刺出来之前要有预兆，一眼就看得懂。
- 激光闸门：平时盯着一条线。看见我会先蓄力，再开火。蓄力的时间够我躲开。
- 箱子：能推。能挡激光，也能压住尖刺。

关卡
- 只做一关，要难，要死很多次才能过。
- 几样机关互相牵制，不能各管各的。不用箱子就过不去。
- 先确认真的走得通，再往难里调。拿到货往回走，也不能比进来时轻松。

验收
- 没玩过的人不看说明，死一次就知道是怎么死的。
- 死了马上能重来，不用等。`],
en: ['Trap run', `Build a small puzzle of machines seen from above: I walk in, take the goods, and walk out alive.

Feel
- Walking is smooth. Press and I go, let go and I stop, and turning or doubling back never hitches.
- When I push a crate, the two of us move together. No hopping.

Three things
- Spikes: they rise and fall by themselves, and give a sign before they rise that anyone can read at a glance.
- Laser gate: it watches one line. When it sees me it winds up, then fires. The wind-up leaves me time to get away.
- Crate: I can push it. It stops a beam, and it holds spikes down.

The level
- One level only, and hard. It should take many deaths.
- The machines get in each other's way instead of standing alone. It cannot be done without the crate.
- Make sure it can really be finished first, then make it harder. The way back with the goods is no easier than the way in.

Done when
- Someone who has never played dies once and knows why, with no instructions.
- After dying I can try again at once.`] },
{ id: 'weather', play: 'weather', zh: ['会互相影响的天气', `做一个天气系统，让云、雨、地面和光照始终说同一件事。

唯一的来源
- 用一个种子生成三条缓慢变化的曲线：温度、湿度、气压。同一个种子永远得到同一段天气。
- 由这三个量推出云量，由云量推出雨，由雨推出地面湿度和积水。
- 只有一个函数可以改天气状态。其他所有部分只读它。

惯性
- 每个量追赶目标值，各有各的快慢：云慢，雨快，地面干得最慢。
- 换种子或手动拖动时，天气是慢慢变过去的，不许跳变。

好处要用起来
- 预报 = 用同一个函数从现在往后算三分钟，不另写一套。
- 其他系统来读：风推人，雨让路变滑，湿地的脚步声不同。

验收
- 随机抽 50 个种子快进一小时，检查有没有"大晴天下暴雨"或"没下雨却积水"。`],
en: ['Weather that agrees with itself', `Build a weather system where cloud, rain, ground and light always tell the same story.

One source
- One seed makes three slow curves: warmth, humidity, pressure. The same seed always gives the same weather.
- Those three make the cloud. Cloud makes rain. Rain makes the ground wet and leaves puddles.
- Only one function may change the weather. Everything else reads it.

Inertia
- Each value chases its target at its own pace: cloud slowly, rain quickly, and the ground dries slowest of all.
- When the seed changes or I drag a slider, the weather drifts across. It never jumps.

Make use of it
- The forecast is the same function run three minutes ahead. Do not write a second one.
- Let other systems read it: wind pushes people, rain makes roads slippery, wet ground sounds different underfoot.

Done when
- Fifty random seeds have been run forward an hour and checked for storms in clear sky or puddles without rain.`] }
];
