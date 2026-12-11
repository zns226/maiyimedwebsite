#!/usr/bin/env python3
"""中文表达风格静态检查：黑话 / 短视频腔 / 营销套话 / 常见 AI 句癖。"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

SKIP_DIR_NAMES = {
    ".git",
    "node_modules",
    "dist",
    ".next",
    "coverage",
    "public",
    "tmp-pdf-pages",
}
TEXT_SUFFIXES = {
    ".md",
    ".mdc",
    ".mdx",
    ".txt",
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".json",
    ".html",
    ".css",
}

# (severity, pattern, message) — ERROR 必须改；WARN 结合语境
RULES: list[tuple[str, re.Pattern[str], str]] = [
    (
        "ERROR",
        re.compile(
            r"赋能|抓手|沉淀|拉通|打通|孵化|深耕|破局|突围|护城河|生态位|颗粒度|组合拳|"
            r"痛点|爽点|痒点|底层逻辑|顶层设计|降维打击|天花板|"
            r"(?<!控制)(?<!学习)闭环(?!控制)|"
            r"(?<!代码)重构(?!控制)|"
            r"(?<!算法)(?<!次数)(?<!器)迭代(?!算法|次数|器)|"
            r"(?<!字节)(?<!左)(?<!居中)(?<!文本)对齐(?!方式)|"
            r"(?<!数据)(?<!通信)链路(?!层)|"
            r"(?<!协方差)(?<!混淆)(?<!状态转移)矩阵(?!乘法)"
        ),
        "疑似互联网黑话/泛化术语，请换成具体动作或平实说法",
    ),
    (
        "ERROR",
        re.compile(r"谁懂啊|狠狠共情|泪目|双向奔赴|时代的眼泪|清醒一点|细思极恐|不得不说"),
        "营销煽情修辞，请改为冷静事实陈述",
    ),
    (
        "ERROR",
        re.compile(r"值得注意的是|显而易见|毋庸置疑|毫无疑问|总而言之|综上所述|归根结底|简而言之|希望能帮到你"),
        "AI/套话开场或收束，请直接写主句或结论",
    ),
    (
        "ERROR",
        re.compile(r"开启你的.{0,12}之旅|全力打通|为您赋能|空空如也"),
        "短视频/营销号口吻，请改写为具体操作说明",
    ),
    (
        "ERROR",
        re.compile(r"(?<![真实仿真])(?<!硬)(?<!稳)(炸裂|拉满|绝绝子|真香|太顶了|燃爆)"),
        "短视频感叹词，请删去并写可验证细节",
    ),
    (
        "WARN",
        re.compile(r"致力于|旨在|通过.+实现|在.+的背景下|进行(解析|同步|处理|优化|配置|升级)"),
        "疑似 AI 句癖，建议改成主谓宾紧凑的说法",
    ),
    (
        "WARN",
        re.compile(r"非常|极其|深刻地|狠狠地|极大地"),
        "空洞程度副词，建议用数字或具体对比代替",
    ),
    (
        "WARN",
        re.compile(r"的[^。；\n]{0,12}的[^。；\n]{0,12}的"),
        "「的」字定语可能堆叠，建议拆成短句",
    ),
]

CODEISH = re.compile(
    r"^(\s*[{}\[\]();,]|.*[=<>]{1,2}.*|.*(function|const|let|var|import|export|class|return)\b)"
)


def iter_files(root: Path) -> list[Path]:
    if root.is_file():
        return [root]
    out: list[Path] = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SKIP_DIR_NAMES for part in path.parts):
            continue
        if path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        out.append(path)
    return sorted(out)


def strip_noise(line: str) -> str:
    # 含汉字的行一律送检（SSR 模板常带 <>/=，不能当纯代码跳过）
    if "http://" in line or "https://" in line:
        line = re.sub(r"https?://\S+", "", line)
    if re.search(r"[\u4e00-\u9fff]", line):
        return line
    if CODEISH.match(line):
        return ""
    return line


def lint_file(path: Path) -> list[tuple[str, int, str, str]]:
    findings: list[tuple[str, int, str, str]] = []
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return findings
    for idx, raw in enumerate(text.splitlines(), start=1):
        line = strip_noise(raw)
        if not line.strip():
            continue
        # 跳过几乎无汉字的行
        if not re.search(r"[\u4e00-\u9fff]", line):
            continue
        for severity, pattern, message in RULES:
            if pattern.search(line):
                findings.append((severity, idx, message, raw.strip()[:160]))
    return findings


def main() -> int:
    parser = argparse.ArgumentParser(description="Lint Chinese copy style")
    parser.add_argument("paths", nargs="*", default=["."], help="file(s) or directory")
    args = parser.parse_args()

    errors = 0
    warnings = 0
    files: list[Path] = []
    for raw in args.paths:
        root = Path(raw).resolve()
        if not root.exists():
            print(f"路径不存在: {root}", file=sys.stderr)
            return 2
        files.extend(iter_files(root))

    for file in sorted(set(files)):
        for severity, line_no, message, snippet in lint_file(file):
            rel = file
            try:
                rel = file.relative_to(Path.cwd())
            except ValueError:
                pass
            print(f"{severity}: {rel}:{line_no}: {message}")
            print(f"  → {snippet}")
            if severity == "ERROR":
                errors += 1
            else:
                warnings += 1

    print(f"\n合计 ERROR={errors} WARN={warnings}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
