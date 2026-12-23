# 双墙换手 · Wallbound

Phaser 3.90.0 · 平台跳跃 · 中等难度 · 一道完整的游戏开发题

带着红围巾的小狐狸要从井底爬到 240 米高的井口。每次贴上石壁，按一次空格跳向另一边。先看落点，再找节奏。想拿到全部 12 颗金晶，可以试试每隔约 0.6 秒按一次。

## 快速预览

下载完整仓库并解压。可直接双击 [单文件试玩版](preview/play.html)，也可观看 [18 秒通关演示](preview/playthrough.mp4)。下述 HTTP 启动步骤用于运行源码、起始工程及测试页。

## 终端复验

先关闭已占用 8173 端口的本地服务。在仓库根目录运行 `python tests/run.py`。此命令使用 Python 3、Node.js 24 与已安装的 Chrome，无需 npm 或 pip 下载。脚本临时启动 Python 静态服务，核对清单、运行边界检查、在独立的 Chrome 临时配置中打开三个入口、发送按键并比对实测断言，最后停止服务。非默认位置的 Chrome 可通过 CHROME_PATH 指定。运行记录见 [终端实测](evidence/run.md)。

## 本地运行

解压后，在包含本文件、reference 和 vendor 的目录打开终端。准备 Python 3、支持 WebGL 2 的 Chrome 和空闲的 8173 端口。实测环境为 Windows、Python 3.12.16、Chrome 159.0.8154.108。画面由 Phaser Canvas 渲染，浏览器无需开启独立显卡。引擎随包提供，运行和主测试无需联网、安装依赖或登录。

```sh
python -m http.server 8173 --bind 127.0.0.1
```

如果 Python 启动器名为 `py` 或 `python3`，替换命令首词即可。保持终端开启，在 Chrome 中访问以下地址。结束后在终端按 Ctrl+C。

| 入口 | 用途 |
|---|---|
| [参考成品](http://127.0.0.1:8173/reference/) | 立即试玩。空格、↑、W 或轻触画面均可跳跃。P 或 Esc 暂停与继续，M 开关声音，R 重开。 |
| [起始工程](http://127.0.0.1:8173/starter/) | 可预览场景和测试输入，运动规则留给开发者实现。 |
| [可执行验收](http://127.0.0.1:8173/tests/) | 自动运行三组回放。保留页面在前台，展开各项查看实际状态，点击图片保存 PNG，点击“下载 JSON”留档。 |

验收页需要同源访问，请通过上述 HTTP 地址打开。若端口被占用，可把命令与三个地址中的 8173 一起改为另一个空闲端口。建议横屏使用，音效在首次交互后启用。切换到其他窗口时游戏自动暂停。

## 文件索引

- [开发题与规格](docs/BRIEF.md) 给出题面、机制、状态和验收编号。
- [试玩与评分](docs/AGENT.md) 给出独立复测步骤、通过条件和记录表。
- [起始工程说明](starter/README.md) 说明可编辑文件、输入和事件接口。
- [设计改版与实测记录](docs/PLAYTEST.md) 汇总开发轨迹、已修问题和验证边界。
- [工程和素材授权](SOURCES.md) 另附 [Phaser MIT 许可证](vendor/LICENSE.md)。
- [实测报告](evidence/report.json) 及 [A](evidence/A.png)、[B](evidence/B.png)、[C](evidence/C.png) 为参考工程的一次固定步长回放。另有 [边界检查](evidence/edges.json) 和 [实时操作记录](evidence/live.json)。
- `SHA256SUMS.txt` 列出除清单自身以外各文件的校验值。

如已安装 Node.js，可额外执行 `node tests/edges.cjs`，复查按键缓冲、滑落、受伤、存档与节奏容差。该脚本无第三方依赖，失败时以非零状态退出。浏览器内的三组主验收无需 Node.js。
