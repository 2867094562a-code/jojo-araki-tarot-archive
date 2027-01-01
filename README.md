# JOJO 奇妙冒险 · 塔罗人物图鉴

[线上主分支](https://2867094562a-code.github.io/jojo-araki-tarot-archive/) · React 19、TypeScript、Tailwind CSS、Vite、SVG、Canvas 2D 和 Web Audio

## 图鉴内容

| 篇章 | 人物卡 | 剧照 |
| --- | ---: | --- |
| 幻影之血 | 8 | 沿用原图 |
| 战斗潮流 | 9 | 沿用原图 |
| 星尘斗士 | 21 | 42 张，含集数和时间码 |
| 不灭钻石 | 13 | 26 张，含集数和时间码 |

本版共 51 张人物卡、88 张剧照。88 份独立 SVG 包含 51 张人物立绘、究极卡兹、觉醒康一、33 张替身立绘、意面和捕鼠器正面图。第三部的 21 张卡均可切换本体、替身和同框视图。克努姆神与托托神在同一张图中展示。所有卡片有对应的能力或剧情互动。第四部收录仗助、康一、亿泰、形兆、玉美、托尼欧、音石明、露伴、由花子、重清、承太郎、吉良和虫蛀。每张卡都有一条日语原声，虫蛀卡收录的是空条承太郎给它起名的那句。第三部和第四部的承太郎与白金之星按不同造型分别收录。

在搜索框输入中、日、英文角色名、替身或塔罗牌名。用左右箭头在当前筛选范围内翻页。点击立绘或彩蛋按钮，试试连续点击康一的觉醒切换、吉良的倒计时和重清的零钱累加。部分波纹角色还支持长按。点击剧照可放大，左右滑动或按方向键切换，按 Esc 返回。

### 观众视角彩蛋

第一至第四部的 51 张卡把你眼前的屏幕当成能力作用的位置，角色特写留在画面一侧。

- 第一部可以长按乔纳森的立绘发动波纹，或观察齐贝林的波纹穿过青蛙后如何击碎石板。
- 第二部可以让二乔猜你的下一句，戳破西撒的七枚泡泡，拖动瓦姆乌的双旋风，也可以收集丝吉 Q 寄来的三张明信片。
- 第三部可以连点承太郎的立绘出拳，拖动准星射击，或在达比的牌桌上加注。
- 第四部的疯狂钻石只修复镜头前的碎玻璃。玉美的心锁可以再点一次挣脱。托尼欧上菜后再点一次会换成布丁。音石明让全镇停电，再点可以把闪电引到指尖。[虫蛀](https://2867094562a-code.github.io/jojo-araki-tarot-archive/#/char/bug_eaten) 的捕鼠器先朝镜头发射毒针，演出中再点一次，毒针会从侧面反弹到点击处。吉良设置炸弹后，在倒计时结束前再次点击就能提前引爆。

## 运行和验证

```sh
npm ci
npm run dev
```

生产构建与检查可依次运行以下命令。

```sh
npm run lint
npm run build
python scripts/check_art.py --strict
npm run preview -- --host 127.0.0.1
```

预览启动后，另开终端运行 `python scripts/smoke_archive.py http://127.0.0.1:4173/`。如有端口占用，请使用预览服务实际显示的地址。浏览器检查需要 Python Playwright 和本地 Chrome。静态资源检查仅使用 Python 标准库。

## 美术与数据

- `src/assets/svg` 保存透明矢量图。浏览器按需加载各自独立的 SVG，避免渐变、裁切路径互相覆盖。人物脸部以浅肤色和轻鼻影为主，保留痣、伤疤和妆饰。
- `python scripts/draw_p12.py`、`python scripts/draw_p3.py`、`node scripts/draw_p4.cjs` 分别重绘第一、二部人物，第三部人物，以及第四部人物和两部的独立替身。运行会重写相应 SVG。第四部原始绘图函数在 `scripts/morioh`。运行 `node scripts/draw_trattoria_rock.cjs` 可以单独重绘托尼欧、音石明、两个替身与意面。
- `node scripts/morioh/hunt.cjs` 生成虫蛀与捕鼠器的三张矢量图。`src/components/morioh/ratt.ts` 控制瞄准、毒针反弹和熔化效果。剧照和原声来自第 16 集，替身参数核对了[「捕鼠器」能力表](https://manga-fan.info/jojo/stands/view/46)。
- `src/data/characters.ts` 合并旧卡、第四部资料与补充互动。第四部角色配置集中于 `src/data/morioh.ts`。托尼欧和音石明的互动绘制在 `src/components/morioh/trattoria-port.ts`，原声从本地分离的人声用 `scripts/tonio_akira_media.py` 截取。替身参数参考 [Stand Eyecatches](https://jojowiki.com/Stand_Eyecatches)。
- `scripts/stills34.py` 记录第三、四部的选帧和裁剪范围。重新提取需要本地片源、FFmpeg 和 Python，片源根目录可通过 `JOJO_SOURCE` 指定。正常开发与构建直接读取现成的 WebP 和语音，均无需原视频。
- `src/components/AbilityStage.tsx` 管理双人构图、形态切换和局部互动。全屏彩蛋在 `src/components/effects` 和 `src/components/morioh`，卡墙样式在 `src/archive.css`。
