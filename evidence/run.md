# 终端实测记录

Windows 10 x64，在仓库根目录运行。使用临时 Python 静态服务、独立的 Chrome 浏览器配置和 Node.js 内置模块。命令退出码为 0。

```text
python tests/run.py
Python 3.12.16 | HTTP port 8173
node tests/verify.cjs
Node v24.24.0 | win32 10.0.19045 x64
SHA-256 OK: 33 files | served JS and HTML match disk
Edge cases: 7/7 PASS
Chrome/159.0.8154.108 | WebGL 2 available
starter Phaser 3.90.0 | Climb | Space jumps=0 PASS
reference Phaser 3.90.0 | Climb | Space jumps=1 PASS
A 40/40 | 4 checks PASS
B 40/40 | 4 checks PASS
C 20/20 | 27 checks PASS
Summit h=2400 jumps=24 gold=12 falls=0 ticks=1440
Restart Climb ready h=0 jumps=0 ticks=0
Total 100/100 | matches saved cases | JS errors=0
```
