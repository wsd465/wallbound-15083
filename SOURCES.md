# 来源与授权

| 资源 | 来源与形式 | 许可 |
|---|---|---|
| reference、starter、shared、tests | 围绕《双墙换手》独立编写的 JavaScript、HTML 和 CSS，AI 辅助制作。 | 适用下方原创部分授权。 |
| 角色与关卡 | shared/render.js 的狐狸点阵和特效，shared/landscape.js 的山景、树枝、石墙与灯笼，shared/level.js 的关卡坐标，均可直接编辑。 | 适用下方原创部分授权。 |
| 音效 | shared/game.js 中的 Web Audio 振荡器、频率表与包络参数。无外部录音及采样。 | 适用下方原创部分授权。 |
| 文档与实测证据 | 本题题面、说明、评分表、开发记录及本地运行生成的截图和状态记录。 | 适用下方原创部分授权，第三方组件沿用其许可。 |
| vendor/phaser.min.js | Phaser 3.90.0 随包发行文件，来自本地留存的发行版。[上游项目](https://github.com/phaserjs/phaser) · [对应版本](https://github.com/phaserjs/phaser/tree/v3.90.0) · [发行文件](https://registry.npmjs.org/phaser/-/phaser-3.90.0.tgz) | MIT。版权及许可原文见 [vendor/LICENSE.md](vendor/LICENSE.md)，复制或再分发时保留。 |
| 字体与浏览器 | 使用系统已有的楷体、微软雅黑、Consolas、Georgia 或系统回退字体。浏览器与系统字体文件未随包分发。 | 由运行设备提供，各自适用原许可。 |

preview/play.html 由参考工程与本地 Phaser 发行文件合并，内含 MIT 许可。preview/playthrough.mp4 是同一关卡固定步长回放的画面，按游戏事件重新合成音效。渲染和编码工具未随包分发。tests/run.py 和 tests/verify.cjs 为本项目编写的复验脚本，分别调用本机 Python、Node.js 和 Chrome，无需附加依赖。Phaser 发行脚本与许可文件已逐字节核对上表所列 npm 发行包。

## 原创部分授权

在交付方有权许可的范围内，允许接收方及其受托方在全球范围内永久、非独占、免许可费地使用、复制、存储、分析、修改、改写、加工、组合、展示和分发本项目原创部分及其衍生版本，允许用于商业用途、数据集构建、AI 模型训练、微调、评测与结果验证。以上许可不改变第三方组件的许可条款。

项目不需要账号、密钥或远程服务。运行记录只含本题的游戏状态、输入和测试环境信息。未使用真实生产数据、个人身份信息、外部美术包或付费素材。
