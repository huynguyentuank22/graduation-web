"""Explicit owner-authorized cell patch; preserve every unrelated XLSM ZIP part.

Does not execute VBA or round-trip through an XLSX exporter. Uses the approved
importer's effective registry to align formulas without changing recipient names.
"""
import importlib.util
import pathlib
import re
import zipfile
import json
import datetime
import math
from xml.sax.saxutils import escape

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("dialogue_importer", ROOT / "scripts/import-dialogue-workbook.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def patch(source):
    sheets = module.read_sheets(source)
    people = module.registry(sheets["Xưng hô"])
    changes = {}
    for kind in module.KINDS:
        cells = sheets[kind]
        old = {"friend": "<bà/ông/mày>", "junior": "<em>", "senior": "<anh/chị/anh chị>"}[kind]
        greeting = cells["A8"]
        changes[kind] = {"A8": (None, greeting if "<Tên gọi trong lời chào>" in greeting else greeting.replace(old, "<Tên gọi trong lời chào>", 1)),
                         "E22": (None, "grad_congrats")}
        changes[kind]["A22"] = (None, re.sub(r"^(grad_news\s*)<\w+>", r"\1<playful>", cells["A22"]))
        bridge = cells["I22"].split("\n\n[Thông tin lịch theo profile]")[0]
        # The editable scripts previously stopped at a bare schedule node ID.
        # Include concrete per-profile copy without merging Huy's two dates into Lina.
        schedules = []
        for profile in ("huy", "lina"):
            event = json.loads((ROOT / f"profiles/{profile}/event.json").read_text(encoding="utf-8"))
            text = module.schedule_text(event, profile, kind)
            for c in event["ceremonies"]:
                text = text.replace("{{ceremonies." + c["id"] + ".date}}", datetime.date.fromisoformat(c["date"]).strftime("%d/%m/%Y"))
            schedules.append(profile.upper() + ": " + text)
        changes[kind]["I22"] = (None, bridge + "\n\n[Thông tin lịch theo profile]\ninvite_intro_2 <playful>\n" + "\n".join(schedules) + "\nĐi tiếp: invite_question\nLịch lấy từ event.json của từng profile; không dùng lịch Huy cho Lina.")
    for row in (36, 37, 54, 55, 56):
        changes["junior"][f"D{row}"] = (None, sheets["junior"][f"D{row}"].replace("<anh/chị>", "<em>"))
    cells = sheets["Xưng hô"]
    changes["Xưng hô"] = {
        "A2": (None, "Mỗi dòng có profile và mã hợp lệ là người nhận thật, gồm cả vùng từng ghi là mẫu. Không tự bỏ dòng 8–13."),
        "A5": (None, "Nhóm hội thoại: friend, senior, junior. Giữ nhóm và cách xưng hô do chủ thiệp chọn; không suy từ tên hoặc tuổi."),
        "A6": (None, "Web lấy tên lời chào từ cột C; đại từ D–G theo đúng vai. Sau sửa Excel cần import/test/build. Hiện tiến trình chỉ lưu local; Supabase/admin mới là kế hoạch.")}
    for address in cells:
        if not re.fullmatch(r"B\d+", address):
            continue
        row = address[1:]
        profile, code = cells.get(f"A{row}"), cells[address]
        if profile not in people["profiles"] or code not in people["profiles"][profile]:
            continue
        person = people["profiles"][profile][code]
        for column, field in (("F", "recipientSelf"), ("G", "recipientAddress")):
            value = person[field]
            ref = next((f"{c}{row}" for c in "DE" if cells.get(f"{c}{row}") == value), None)
            changes["Xưng hô"][f"{column}{row}"] = (ref, value)
        changes["Xưng hô"][f"I{row}"] = (None, f"Hello {person['name']}! Dạo này {person['address']} thế nào rồi?")
        changes["Xưng hô"][f"J{row}"] = (None, f"Chốt kèo luôn, {person['recipientSelf']} sẽ đến!")
    # This revision only authorizes mood/schedule cells and refreshed review tables.
    changes = {kind: {key: value for key, value in changes[kind].items() if key in ("A22", "I22")} for kind in module.KINDS}
    with zipfile.ZipFile(source) as archive:
        entries = {info.filename: (info, archive.read(info)) for info in archive.infolist()}
    import xml.etree.ElementTree as ET
    relations = {e.attrib["Id"]: e.attrib["Target"] for e in ET.fromstring(entries["xl/_rels/workbook.xml.rels"][1])}
    touched = []
    for sheet in ET.fromstring(entries["xl/workbook.xml"][1]).findall("s:sheets/s:sheet", module.NS):
        name = sheet.attrib["name"]
        if name not in changes:
            continue
        target = relations[sheet.attrib[module.REL]]
        path = target.lstrip("/") if target.startswith("/") else module.posixpath.normpath("xl/" + target)
        info, raw = entries[path]
        xml = raw.decode("utf-8")
        for address, (formula, value) in changes[name].items():
            pattern = rf'<c\b([^>]*\br="{address}"[^>]*?)(?:\s*/>|>.*?</c>)'
            def replace(match):
                attrs = re.sub(r'\s+t="[^"]*"', '', match[1])
                body = f'<f>{escape(formula)}</f><v>{escape(value)}</v>' if formula else f'<is><t xml:space="preserve">{escape(value)}</t></is>'
                return '<c' + attrs + (' t="str"' if formula else ' t="inlineStr"') + '>' + body + '</c>'
            xml, count = re.subn(pattern, replace, xml, count=1, flags=re.S)
            if count != 1:
                raise ValueError(f"Missing cell {name}!{address}; no workbook written")
        entries[path] = (info, xml.encode("utf-8"))
        touched.append(path)
    # Validate temporary output before atomic replacement. Original stays intact on failure.
    temporary = source.with_suffix(".sync.tmp")
    try:
        with zipfile.ZipFile(temporary, "w") as archive:
            for info, raw in entries.values():
                archive.writestr(info, raw)
        result = module.read_sheets(temporary)
        assert module.registry(result["Xưng hô"]) == people
        # Refresh existing reference sheets from every compiled runtime graph.
        # These are review snapshots, not an alternative source for the importer.
        structure = json.loads((ROOT / "scripts/data/dialogue-structure.json").read_text(encoding="utf-8"))
        node_rows = [["Profile", "Nhóm", "Node ID", "Loại", "Mood", "Nội dung đang dùng (token xưng hô)", "Options (ID | lời khách | next)", "Next", "Nguồn / ghi chú"]]
        edge_rows = [["Profile", "Nhóm", "Từ node", "Loại cạnh", "Option / response ID", "Đến node"]]
        for profile in ("huy", "lina"):
            banks = json.loads((ROOT / f"profiles/{profile}/response-bank.vi.json").read_text(encoding="utf-8"))["banks"]
            event = json.loads((ROOT / f"profiles/{profile}/event.json").read_text(encoding="utf-8"))
            dates = {f"{{{{ceremonies.{c['id']}.date}}}}": datetime.date.fromisoformat(c["date"]).strftime("%d/%m/%Y") for c in event["ceremonies"]}
            for kind in module.KINDS:
                flow, provenance = module.compile_flow(result[kind], kind, profile, "review-snapshot", structure)
                for node in flow["nodes"]:
                    text = node.get("text", node.get("prompt", ""))
                    for token, value in dates.items():
                        text = text.replace(token, value)
                    options = node.get("options", [])
                    sources = sorted({p["source"] for p in provenance if p["nodeId"] == node["id"]})
                    note = "; ".join(sources) or "Metadata graph / UI; không phải câu thoại bị thiếu"
                    node_rows.append([profile, kind, node["id"], node["type"], node.get("portraitMood", ""), text,
                                      "\n".join(f"{o['id']} | {o['label']} | {o['next']}" for o in options), node.get("next", ""), note])
                    if node.get("next"):
                        edge_rows.append([profile, kind, node["id"], "next", "", node["next"]])
                    for option in options:
                        edge_rows.append([profile, kind, node["id"], "option", option["id"], option["next"]])
                    if node["type"] == "input":
                        if node.get("back"):
                            edge_rows.append([profile, kind, node["id"], "back", "", node["back"]])
                        bank = next(b for b in banks.values() if b["inputNodeId"] == node["id"])
                        for response in dict.fromkeys([*bank["allowedResponseNodeIds"], bank["fallbackNodeId"]]):
                            edge_rows.append([profile, kind, node["id"], "response", response, response])
                            override = bank.get("responseNextOverrides", {}).get(response)
                            if override:
                                edge_rows.append([profile, kind, response, "override", response, override])
        def column(index):
            value = ""
            while index:
                index, digit = divmod(index - 1, 26)
                value = chr(65 + digit) + value
            return value
        # One wrapped body style for the refreshed reference tables; retain all
        # original styles so the editable source sheets keep their appearance.
        style_info, style_raw = entries["xl/styles.xml"]
        style_xml = style_raw.decode("utf-8")
        block = re.search(r'<cellXfs\b([^>]*)>(.*?)</cellXfs>', style_xml, re.S)
        if not block:
            raise ValueError("Cannot find workbook styles")
        style = str(len(ET.fromstring(style_raw).find("s:cellXfs", module.NS)))
        attrs = re.sub(r'count="\d+"', f'count="{int(style)+1}"', block[1])
        body_style = '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>'
        style_xml = style_xml[:block.start()] + '<cellXfs' + attrs + '>' + block[2] + body_style + '</cellXfs>' + style_xml[block.end():]
        entries["xl/styles.xml"] = (style_info, style_xml.encode("utf-8"))
        touched.append("xl/styles.xml")
        for sheet in ET.fromstring(entries["xl/workbook.xml"][1]).findall("s:sheets/s:sheet", module.NS):
            name = sheet.attrib["name"]
            if name not in ("Tat ca node", "Duong noi"):
                continue
            target = relations[sheet.attrib[module.REL]]
            path = target.lstrip("/") if target.startswith("/") else module.posixpath.normpath("xl/" + target)
            info, raw = entries[path]
            rows = node_rows if name == "Tat ca node" else edge_rows
            def row_height(values):
                lines = max(sum(max(1, math.ceil(len(line) / (65 if name == "Tat ca node" and c in (6,7,9) else 22))) for line in str(value).split('\n')) for c, value in enumerate(values, 1))
                return min(409, max(30, lines * 16 + 12))
            sheet_data = '<sheetData>' + ''.join('<row r="' + str(r) + f'" ht="{row_height(values)}" customHeight="1">' + ''.join(
                f'<c r="{column(c)}{r}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{escape(str(value))}</t></is></c>'
                for c, value in enumerate(values, 1)) + '</row>' for r, values in enumerate(rows, 1)) + '</sheetData>'
            # Existing reference sheets are deliberately refreshed as flat tables.
            xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            xml += f'<dimension ref="A1:{column(len(rows[0]))}{len(rows)}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
            xml += '<cols>' + ''.join(f'<col min="{c}" max="{c}" width="{70 if name == "Tat ca node" and c in (6,7,9) else 24}" customWidth="1"/>' for c in range(1, len(rows[0])+1)) + '</cols>'
            xml += sheet_data + f'<autoFilter ref="A1:{column(len(rows[0]))}{len(rows)}"/></worksheet>'
            entries[path] = (info, xml.encode("utf-8"))
            touched.append(path)
        with zipfile.ZipFile(temporary, "w") as archive:
            for info, raw in entries.values():
                archive.writestr(info, raw)
        with zipfile.ZipFile(temporary) as archive:
            assert archive.testzip() is None
            for path, (_, raw) in entries.items():
                assert archive.read(path) == raw
        temporary.replace(source)
    finally:
        if temporary.exists():
            temporary.unlink()
    print(f"Updated {len(touched)} XLSM parts (worksheets/styles); all other parts preserved byte-for-byte.")


if __name__ == "__main__":
    patch(ROOT / "outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver2.0.xlsm")
