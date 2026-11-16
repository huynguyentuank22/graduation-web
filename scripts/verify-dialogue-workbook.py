"""Read-only verification against approved source sheets; no workbook writes."""
import hashlib
import importlib.util
import json
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("importer", ROOT / "scripts/import-dialogue-workbook.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
source = ROOT / "outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver3.0.xlsm"
checksum = hashlib.sha256(source.read_bytes()).hexdigest()
sheets = m.read_sheets(source)
structure = json.loads((ROOT / "scripts/data/dialogue-structure.json").read_text(encoding="utf-8"))
total = variants = 0
for profile in ("huy", "lina"):
    for kind in m.KINDS:
        expected, _ = m.compile_flow(sheets[kind], kind, profile, checksum, structure)
        actual = json.loads((ROOT / f"profiles/{profile}/dialogues/{kind}.vi.json").read_text(encoding="utf-8"))
        assert actual == expected, f"Runtime differs: {profile}/{kind}"
        total += len(actual["nodes"])
        variants += sum(len(n.get("variants", [])) for n in actual["nodes"])
        assert next(n for n in actual["nodes"] if n["id"] == "invite_intro_2")["next"] == "invite_question"
        if kind == "friend":
            default = json.loads((ROOT / f"profiles/{profile}/conversation.vi.json").read_text(encoding="utf-8"))
            assert default == m.render_default(expected), f"Default differs: {profile}"
assert hashlib.sha256(source.read_bytes()).hexdigest() == checksum
print(f"PASS {total} nodes and {variants} variants match source; both defaults match. Workbook unchanged; stale review snapshots excluded.")
