"""Inspect key frames and export hand-picked stills from the local episode files with FFmpeg."""
import argparse
import os
from pathlib import Path
import subprocess
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get("JOJO_SOURCE", "E:/jojos03"))
STILLS = ROOT / "public" / "stills"
TOOLS = ROOT / "scripts"

def source(code):
    season, episode = divmod(code, 100)
    basename = f"Joi 奇妙冒险 S{season:02}"
    return SOURCE / basename / f"{basename}E{episode:02}.mp4"

def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-filter_threads", "1", "-threads", "2", "-y", *args], check=True)

def scan(code, start=0, end=1340, spacing=9, cols=10, rows=14):
    # Timestamp printed in tenths of a second, always round down.
    label = (r"drawtext=fontfile='C\:/Windows/Fonts/arial.ttf':text='%{eif\:t*10\:d}':"
             r"x=1:y=1:fontsize=12:fontcolor=yellow:box=1:boxcolor=black")
    rule = f"select='between(t,{start},{end})*if(isnan(prev_selected_t),1,gte(t-prev_selected_t,{spacing}))'"
    filters = f"{rule},scale=144:81,{label},tile={cols}x{rows}"
    path = TOOLS / f"qa-stills-{code}.png"
    ffmpeg("-skip_frame", "nokey", "-i", source(code), "-an", "-vf", filters, "-frames:v", "1", "-compression_level", "1", path)
    print("scan", code, flush=True)

# Episode code, exact seek offset (seconds), caption, optional no-subtitle crop height.
PICKS = {
    "josuke_p4": [
        [401, 682.82, "仗助眉头一沉，紫色斗气骤起", 642],
        [437, 320.33, "疯狂钻石现身，吉良倒在仗助面前"],
    ],
    "kira_p4": [
        [421, 291.22, "午休时分，吉良举起三明治"],
        [437, 501.84, "换了面孔的吉良与杀手皇后"],
    ],
    "koichi": [
        [406, 268.43, "康一胸口突然多了一把心锁"],
        [406, 1086.13, "康一与回音 ACT1 并肩反击"],
    ],
    "okuyasu": [
        [403, 924.55, "蓝色斗气中，亿泰露出笑意"],
        [403, 941.12, "虹村宅前，亿泰与轰炸空间挡住去路"],
    ],
    "keicho": [
        [404, 1118.14, "形兆在蓝色斗气中露出冷笑"],
        [404, 997.23, "形兆调动极恶中队的直升机"],
    ],
    "tamami": [
        [406, 821.53, "广濑家中，玉美托腮假笑", 616],
        [406, 1054.66, "玉美脸上浮现回音留下的拟声词"],
    ],
    "tonio": [
        [410, 1293.16, "餐厅里，托尼欧微笑欠身送客"],
        [410, 1223.35, "托尼欧摊开双手，珍珠果酱在身边浮现"],
    ],
    "akira": [
        [412, 331.42, "杜王港，音石明抱着白色电吉他仰头一笑"],
        [412, 421.78, "音石明身前，辛红辣椒裹着金色电光出击"],
    ],
    "bug_eaten": [
        [416, 1281.28, "仗助击中岩石，虫蛀转头望向他"],
        [416, 1252.08, "虫蛀伏在岩石后，捕鼠器架起炮管"],
    ],
    "rohan": [
        [414, 256.24, "漫画家露伴在门口露出笑意"],
        [414, 863.83, "露伴俯下身，一把捂住康一的嘴", 620],
    ],
    "yukako": [
        [408, 1231.36, "由花子向康一露出温柔的笑容"],
        [408, 610.44, "窗边，漆黑的长发随怒气扬起"],
    ],
    "shigechi": [
        [418, 435.21, "公园里，重清仰头打量来客", 620],
        [418, 978.23, "重清捧着钞票，喜笑颜开"],
    ],
    "jotaro_p4": [
        [401, 192.36, "白衣承太郎，帽檐下的侧影"],
        [403, 100.99, "承太郎接起电话"],
    ],
    "jotaro": [
        [301, 921.6, "牢房里，承太郎从烈焰中脱身"],
        [348, 870.83, "开罗决战，承太郎沐浴金色斗气", 650],
    ],
    "dio_p3": [
        [346, 360.72, "DIO 看穿了花京院的结界"],
        [348, 367.03, "乔斯达之血让 DIO 的力量攀至巅峰", 650],
    ],
    "old_joseph": [
        [301, 1250.53, "乔瑟夫展示念写出的照片", 652],
        [346, 931.16, "开罗街头，乔瑟夫迎战 DIO"],
    ],
    "kakyoin": [
        [302, 228.87, "校园阶梯旁，花京院初次亮相"],
        [346, 331.94, "花京院抬手，剑指 DIO"],
    ],
    "holly": [
        [301, 453.46, "机场重逢，荷莉依偎在父亲怀里"],
        [302, 1210.66, "荷莉在和室里整理衣物"],
    ],
    "polnareff": [
        [305, 96.46, "波鲁纳雷夫背后的银色战车"],
        [311, 594.12, "受伤的剑士与花京院联手迎敌"],
    ],
    "avdol": [
        [305, 437.14, "阿布德尔与魔术师之红迎战剑士"],
        [322, 477.68, "阿布德尔抬手宣告归来", 650],
    ],
    "j_geil": [
        [311, 871.86, "J·凯尔低头查看掌心"],
        [311, 819.75, "真身暴露，J·凯尔瘫坐在坡旁", 636],
    ],
    "hol_horse": [
        [310, 746.13, "夕阳下，荷尔·荷斯压低帽檐"],
        [311, 1060.94, "枪手亮出替身皇帝"],
    ],
    "empress": [
        [312, 364.17, "面纱下，妮娜悄悄侧目", 650],
        [312, 1045.14, "煤焦油一点点裹住女帝的身体"],
    ],
    "enyaba": [
        [314, 1153.83, "旅馆里，恩雅婆婆露出笑意"],
        [314, 1144.07, "恩雅婆婆向荷尔·荷斯发难", 644],
    ],
    "steely_dan": [
        [317, 96.15, "钢铁阿丹露出志得意满的笑容", 646],
        [317, 1202.04, "穷途末路，阿丹举起匕首"],
    ],
    "boingo_oingo": [
        [327, 30.34, "欧因哥与波因哥坐在街边翻看预言书"],
        [327, 1208.6, "哥哥负伤，波因哥捧着预言书", 646],
    ],
    "ndoul": [
        [325, 635.06, "恩多尔守在盲杖旁，露出一丝笑意"],
        [326, 1154.9, "恩多尔独坐在茫茫沙海中"],
    ],
    "mariah": [
        [331, 1120.37, "玛莱雅掩在兜帽下的微笑"],
        [331, 694.45, "带刺的紫色藤蔓缠上玛莱雅", 644],
    ],
    "alessi": [
        [332, 804.7, "阿雷西露出得意的笑容", 642],
        [332, 286.66, "斜阳将阿雷西的影子拉长"],
    ],
    "iggy": [
        [338, 509.64, "伊奇抬头，盯住空中的不速之客", 646],
        [338, 847.25, "伊奇唤出愚者，迎战宠物店"],
    ],
    "pet_shop": [
        [338, 838.21, "宠物店在护额下紧盯猎物"],
        [338, 1076.58, "游隼张开双翼，俯冲追击伊奇"],
    ],
    "darby_elder": [
        [335, 491.44, "达比手握底牌，开口要求换牌", 650],
        [335, 975.24, "承太郎加注后，达比的冷汗止不住了"],
    ],
    "darby_younger": [
        [340, 463.45, "小达比展示收藏的人偶", 646],
        [340, 1165.77, "小达比与亚图姆神紧盯赛车游戏"],
    ],
    "vanilla_ice": [
        [344, 191.26, "公馆深处，瓦尼拉·艾斯怒目而视", 646],
        [344, 364.55, "亚空瘴气扑向银色战车"],
    ],
}

def records():
    for key, items in PICKS.items():
        for index, (code, second, caption, *options) in enumerate(items, 1):
            crop = options[0] if options else 720
            file = f"{key}_hd{index}.webp"
            m, s = divmod(int(second), 60)
            label = f"S0{code//100} E{code%100:02} · {m:02}:{s:02}"
            yield key, file, code, second, caption, crop, label


def export(only=()):
    STILLS.mkdir(exist_ok=True)
    writing = {}
    for key, file, code, second, caption, crop, label in records():
        assert 300 < code < 440 and 580 <= crop <= 720 and crop % 2 == 0
        if not only or key in only or file in only:
            dest = STILLS / file
            ffmpeg("-ss", str(second), "-i", source(code), "-an", "-vf", f"crop=iw:{crop}:0:0",
                   "-frames:v", "1", "-c:v", "libwebp", "-quality", "94", "-compression_level", "5", dest)
            if not dest.exists() or dest.stat().st_size < 9000:
                raise ValueError(file)
            print(file, flush=True)
        writing.setdefault(key, []).append(dict(src="./stills/" + file, caption=caption, episode=label))
    if any(not (STILLS / file).exists() for _, file, *_ in records()):
        return
    lines = ["// Local episode frames selected in scripts/stills34.py.",
             "export const STILLS34: Record<string, {src:string;caption:string;episode:string}[]> = {"]
    for key, items in writing.items():
        lines.append(f"  {key}: [")
        lines.extend("    " + json.dumps(i, ensure_ascii=False) + "," for i in items)
        lines.append("  ],")
    lines.append("};")
    (ROOT / "src/data/stills34.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")


def review(start=0, stop=None, width=378, cols=4, name="qa-stills"):
    """Contact sheet for visual inspection. Public assets are encoded directly with FFmpeg."""
    from PIL import Image, ImageDraw
    footage = list(records())[start:stop]
    h = round(width * 9 / 16)
    bar = 23
    sheet = Image.new("RGB", ((width+2)*cols, (h+bar)*((len(footage)+cols-1)//cols)), "#191b21")
    draw = ImageDraw.Draw(sheet)
    for n, (_, file, code, sec, caption, crop, _) in enumerate(footage):
        x, y = (n%cols)*(width+2), (n//cols)*(h+bar)
        with Image.open(STILLS / file) as im:
            assert im.size == (1280, crop), (file, im.size)
            im.thumbnail((width,h))
            sheet.paste(im,(x,y+(h-im.height)//2))
        draw.text((x+4,y+h+3), f"{file}   {code}   {sec:07.2f}   {crop}", fill="#f9deb1")
    sheet.save(TOOLS / (name + ".png"), compress_level=1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scan", type=int, nargs="+", help="Inspect keyframes, e.g. 301 437")
    parser.add_argument("--only", nargs="+", help="Re-export selected character IDs or WebP names")
    parser.add_argument("--review", action="store_true", help="Make the local QA sheet without re-encoding")
    args = parser.parse_args()
    if args.scan:
        for code in args.scan:
            scan(code)
    elif args.review:
        review(width=275, cols=6)
    else:
        export(args.only)
