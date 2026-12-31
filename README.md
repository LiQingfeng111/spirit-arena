# 灵兽觉醒 · 魂域之战

一款可离线安装的 **竖屏回合制灵兽卡牌单机手游**，参考《斗罗大陆：武魂觉醒》的养成与玩法框架，美术采用「墨绿 + 奶油米黄 + 描金」的温润书卷风，图像与音频资源来自 [spirit-beasts](https://github.com/LiQingfeng111/spirit-beasts) 仓库。

无内购、无联网要求、无广告，存档保存在本机（localStorage / WebView 本地存储），下载 APK 即可直接发给朋友玩。

---

## 游戏截图

| 主城 · 草莓熊邮件与无限补给 | 无限补给生效（全货币 ∞） |
| :---: | :---: |
| <img src="docs/v0.2.2-home.png" width="260" /> | <img src="docs/v0.2.2-infinite.png" width="260" /> |

| 灵兽图鉴与养成 | 6v6 回合制战斗 |
| :---: | :---: |
| <img src="docs/v0.2.2-roster.png" width="260" /> | <img src="docs/v0.2.2-battle.png" width="260" /> |

| 主线征途 | 魂契召唤 |
| :---: | :---: |
| <img src="docs/v0.2.2-campaign.png" width="260" /> | <img src="docs/v0.2.2-gacha.png" width="260" /> |

> 风格来源对照：[参考风格 vs 本作重做后](docs/v0.2.1-style-compare.png)

---

## 游戏内容

### 战斗系统
- **6 人小队**：3 前排 + 3 后排，ATB 行动条按速度决定出手顺序。
- **技能与能量**：普攻（0 能量）、魂技（50 能量）、武魂真身（100 能量）；支持手动点选目标、自动战斗与 1× / 2× / 3× 加速。
- **角色定位**：强攻、敏攻、控制、辅助、防御、治疗。
- **阵营体系**：火、水、草、雷、冰、星灵、暗影、龙武。
- **状态效果**：灼烧、中毒、减速、眩晕、攻击提升、防御提升、速度提升、破甲、护盾等。
- **清晰敌我区分**：敌方红框 +「敌」角标、我方蓝框 +「我」角标，中间阵地分界线自适应拉开距离。

### 灵兽与养成
- **50 只灵兽**：从素材库 7106 只中精选，宝可梦矢量立绘为主，中文图鉴描述与技能名。
- **稀有度**：R / SR / SSR / UR，SSR 与 UR 带流光卡框与稀有度光晕。
- **完整养成线**：升级、突破、升星（碎片）、6 枚魂环、6 块魂骨、3 项魂技升级，实时战力计算。
- **阵容羁绊**：同阵营攻击加成、多元阵容生命加成，支持手动上阵与一键最优阵容。

### 关卡与玩法
| 玩法 | 内容 |
| :--- | :--- |
| 主线征途 | 6 章 × 10 关 = 60 关，含精英 / BOSS、3 星评价、首通奖励、章节星级宝箱 |
| 资源秘境 | 魂币 / 经验 / 魂环 / 魂骨 4 类 × 3 难度，通关后可扫荡 |
| 魂塔 | 50 层递增挑战，里程碑奖励 |
| 世界 BOSS | 伤害档位奖励，每日重置 |
| 竞技场 | 排名积分、段位奖励、每日 10 次挑战 |
| 魂契召唤 | 常驻池 + 限定 UP「烈空坐」，十连必出 SR+、50 抽必得 SSR+ |
| 挂机收益 | 离线累积，上限 8 小时，一键领取 |

### 活动与系统
- 开服邮件、七日签到、七日目标、每日任务、限时 UP、活动商店、普通商店、系统邮件。
- 本地存档（可重置），BGM / 音效开关，**全解锁测试模式**（一键解锁全部 50 只灵兽、满级满星与海量资源）。

### 草莓熊邮件 · 无限补给
主城顶部是「草莓熊的邮件」与「无限补给状态」卡片：
- 领取草莓熊的无限补给包后，**所有货币显示为 ∞**，抽卡、升级、突破、升星、魂环魂骨、商店兑换、扫荡等所有消费均不再扣除；补充活力一键回满。
- 可随时在设置页关闭无限补给，回到真实手游节奏；老存档打开后也会自动补发这封邮件。

---

## 下载安装

**安卓离线单机版（推荐）**：前往 [Releases](https://github.com/LiQingfeng111/spirit-arena/releases) 下载最新版 `spirit-arena-vX.Y.Z.apk`，传到手机后允许「安装未知来源应用」，点开安装即可。全程离线，无需服务器。

**H5 网页版**：Release 同时提供 `spirit-arena-vX.Y.Z-web.zip`，解压后部署到任意静态站点，或本地运行：

```bash
npm install
npm run dev
```

---

## 自己重新打包 APK

需要 JDK 17、Android SDK（platform 30 + build-tools 30.0.2）、Gradle 7.4.2：

```bash
npm install
npm run build                 # 生成 dist/
cp android/local.properties.example android/local.properties
# 在 android/local.properties 填写 sdk.dir 与自己的签名密钥信息
cd android
gradle assembleRelease
# 产物：android/app/build/outputs/apk/release/app-release.apk
```

`preBuild` 会自动把 `dist/` 复制进 `android/app/src/main/assets/www/`。Android 壳通过 `shouldInterceptRequest` 把 `https://app.local/` 映射到 APK 内资源，因此无需联网即可加载全部图片、音频与本地存档。

图标由 `tools/make_icons.py` 生成（Pillow 超采样）；`public/assets/ui/strawberry-bear.png` 为用户提供的草莓熊头像，脚本不会覆盖它。

---

## 素材与说明

- 灵兽立绘、图标、背景、BGM 与音效来自 [LiQingfeng111/spirit-beasts](https://github.com/LiQingfeng111/spirit-beasts)，已剔除混入素材目录的 80 张异常页面截图。
- 开发过程使用 [agent-sprite-forge](https://github.com/) 技能集。
- 本仓库为**个人非商用学习版**，素材版权归原作者所有，请勿用于商业用途。
