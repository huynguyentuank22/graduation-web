"""Verify the editable workbook includes schedule copy and every runtime node."""
import importlib.util
import json
import pathlib
import zipfile
import xml.etree.ElementTree as ET
import datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("importer", ROOT / "scripts/import-dialogue-workbook.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
source = ROOT / "outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver2.0.xlsm"
sheets = m.read_sheets(source)
with zipfile.ZipFile(source) as archive:
    relations = {r.attrib["Id"]: r.attrib["Target"] for r in ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))}
    references = {}
    for sheet in ET.fromstring(archive.read("xl/workbook.xml")).findall("s:sheets/s:sheet", m.NS):
        if sheet.attrib["name"] not in ("Tat ca node", "Duong noi"):
            continue
        target = relations[sheet.attrib[m.REL]]
        path = target.lstrip("/") if target.startswith("/") else m.posixpath.normpath("xl/" + target)
        references[sheet.attrib["name"]] = [["".join(c.itertext()) for c in row.findall("s:c", m.NS)] for row in ET.fromstring(archive.read(path)).findall("s:sheetData/s:row", m.NS)][1:]
total = 0
for profile in ("huy", "lina"):
    event = json.loads((ROOT / f"profiles/{profile}/event.json").read_text(encoding="utf-8"))
    dates = {f"{{{{ceremonies.{c['id']}.date}}}}": datetime.date.fromisoformat(c["date"]).strftime("%d/%m/%Y") for c in event["ceremonies"]}
    for kind in m.KINDS:
        flow = json.loads((ROOT / f"profiles/{profile}/dialogues/{kind}.vi.json").read_text(encoding="utf-8"))
        table = [r for r in references["Tat ca node"] if r[:2] == [profile, kind]]
        assert len(table) == len(flow["nodes"])
        by_id = {r[2]: r for r in table}
        assert len(by_id) == len(table)
        for node in flow["nodes"]:
            row = by_id[node["id"]]
            text = node.get("text", node.get("prompt", ""))
            for token, value in dates.items():
                text = text.replace(token, value)
            assert row[3] == node["type"] and row[5] == text
            assert row[6] == "\n".join(f"{o['id']} | {o['label']} | {o['next']}" for o in node.get("options", []))
            assert row[7] == node.get("next", "")
            total += 1
        schedule = by_id["invite_intro_2"]
        assert schedule[5] in sheets[kind]["I22"], "Editable script lacks the profile schedule"
        assert schedule[7] == "invite_question"
        edges = [r for r in references["Duong noi"] if r[:2] == [profile, kind]]
        for node in flow["nodes"]:
            if node.get("next"):
                assert [profile, kind, node["id"], "next", "", node["next"]] in edges
            for option in node.get("options", []):
                assert [profile, kind, node["id"], "option", option["id"], option["next"]] in edges
print(f"PASS {total} runtime nodes and fixed graph edges match workbook; all six schedules precede invitation choices.")
