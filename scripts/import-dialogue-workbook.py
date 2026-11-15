"""Import approved OOXML dialogue sheets without running VBA or modifying Excel.

Public outputs contain dialogue templates and provenance, never recipient names/codes.
The recipient registry is written to ignored private/ for the server and link exporter.
"""
import argparse
import copy
import datetime
import hashlib
import json
import pathlib
import posixpath
import re
import zipfile
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
KINDS = ("friend", "senior", "junior")
MOODS = {"neutral": "neutral", "happy": "happy", "warm": "neutral", "excited": "happy",
         "playful": "playful", "sheepish": "sheepish", "thoughtful": "thoughtful", "empathetic": "empathetic"}
DEFAULTS = dict(name="bạn", self="tui", address="bạn", recipientSelf="tui", recipientAddress="bạn")
TOKEN_FIELDS = {"speaker.self": "self", "recipient.address": "address", "recipient.self": "recipientSelf",
                "recipient.addressSender": "recipientAddress", "recipient.name": "name"}


def read_sheets(source):
    with zipfile.ZipFile(source) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            strings = ["".join(e.itertext()) for e in ET.fromstring(archive.read("xl/sharedStrings.xml")).findall("s:si", NS)]
        relations = {e.attrib["Id"]: e.attrib["Target"] for e in ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))}
        sheets = {}
        for sheet in ET.fromstring(archive.read("xl/workbook.xml")).findall("s:sheets/s:sheet", NS):
            if sheet.attrib["name"] not in (*KINDS, "Xưng hô"):
                continue
            target = relations[sheet.attrib[REL]]
            path = target.lstrip("/") if target.startswith("/") else posixpath.normpath("xl/" + target)
            cells = {}
            formulas, shared = {}, {}
            for cell in ET.fromstring(archive.read(path)).findall("s:sheetData/s:row/s:c", NS):
                formula = cell.find("s:f", NS)
                address = cell.attrib["r"]
                if formula is not None:
                    expression = formula.text
                    if expression and formula.attrib.get("t") == "shared":
                        shared[formula.attrib["si"]] = (address, expression)
                    if not expression:
                        origin, expression = shared[formula.attrib["si"]]
                        target = re.fullmatch(r"(\$?[A-Z]+)(\$?)(\d+)", expression)
                        if not target:
                            raise ValueError(f"Unsupported shared formula at {address}")
                        delta = int(re.search(r"\d+", address)[0]) - int(re.search(r"\d+", origin)[0])
                        def column_number(value):
                            number = 0
                            for char in value.lstrip("$"):
                                number = number * 26 + ord(char) - 64
                            return number
                        column = column_number(target[1])
                        if not target[1].startswith("$"):
                            column += column_number(re.sub(r"\d", "", address)) - column_number(re.sub(r"\d", "", origin))
                        letters = ""
                        while column > 0:
                            column, digit = divmod(column - 1, 26)
                            letters = chr(65 + digit) + letters
                        if not letters:
                            raise ValueError(f"Invalid shared reference at {address}")
                        expression = letters + str(int(target[3]) + (0 if target[2] else delta))
                    if not re.fullmatch(r"\$?[A-Z]+\$?\d+", expression):
                        raise ValueError(f"Unsupported formula at {sheet.attrib['name']}!{address}")
                    formulas[address] = expression.replace("$", "")
                value = cell.find("s:v", NS)
                text = value.text if value is not None else ""
                if cell.attrib.get("t") == "s":
                    text = strings[int(text)] if text else ""
                elif cell.attrib.get("t") == "inlineStr":
                    text = "".join(cell.find("s:is", NS).itertext())
                if text:
                    cells[cell.attrib["r"]] = text.strip()
            def resolve(address, active=None):
                if address not in formulas:
                    return cells.get(address, "")
                active = set() if active is None else active
                if address in active:
                    raise ValueError(f"Circular cell reference at {address}")
                active.add(address)
                return resolve(formulas[address], active)
            for address in formulas:
                cells[address] = resolve(address)
            sheets[sheet.attrib["name"]] = cells
    if set(sheets) != {*KINDS, "Xưng hô"}:
        raise ValueError("Required dialogue/recipient sheets are missing")
    return sheets


def text_tokens(text, kind, role, confirm=False):
    """Convert authored placeholders by speaking role, not blanket pronoun replacement."""
    if kind == "friend":
        mapping = {"tui/tao": "recipient.self" if role == "option" else "speaker.self",
                   "bà/ông/mày": "recipient.addressSender" if role == "option" else "recipient.address"}
    elif kind == "senior":
        # Literal and bracketed em have identical meaning in the authored senior script.
        text = re.sub(r"(?<![\w<])(?:em|Em)(?![\w>])", "<em>", text)
        mapping = {"anh/chị/anh chị": "recipient.self" if role == "option" else "recipient.address",
                   "em": "speaker.self", "Em": "speaker.self"}
    else:
        mapping = {"em": "recipient.self" if role == "option" else "recipient.address",
                   "anh/chị": ("recipient.self" if confirm else "recipient.addressSender") if role == "option" else "speaker.self"}
    mapping["Tên gọi trong lời chào"] = "recipient.name"
    def substitute(match):
        key = match.group(1)
        if key not in mapping:
            raise ValueError(f"Unknown authored placeholder <{key}> in {kind}/{role}")
        return "{{" + mapping[key] + "}}"
    return re.sub(r"<([^>]+)>", substitute, " ".join(text.split())).strip('"')


def annotation(value):
    match = re.match(r"([a-z][a-z0-9_]*)\s*<([a-z]+)>\s*(.+)", value, re.S)
    if not match:
        raise ValueError("Node header requires ID, mood and copy")
    return match.groups()


def registry(cells):
    data = {"schemaVersion": "1.0", "profiles": {"huy": {}, "lina": {}}}
    rows = sorted({int(re.search(r"\d+", key)[0]) for key in cells})
    for row in rows:
        profile, code = cells.get(f"A{row}"), cells.get(f"B{row}")
        if profile not in data["profiles"] or not code:
            continue
        if code == "default" or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", code):
            raise ValueError(f"Invalid recipient code at row {row}")
        fields = dict(zip(("name", "self", "address", "recipientSelf", "recipientAddress", "dialogueType"),
                          (cells.get(f"{col}{row}", "") for col in "CDEFGH")))
        if any(not v for v in fields.values()) or fields["dialogueType"] not in KINDS:
            raise ValueError(f"Missing or invalid recipient fields at row {row}")
        # Some authored formulas mirror the inviter's address/self in reverse.
        # Correct only this exact inversion; retain independently authored guest roles.
        if (fields["dialogueType"] == "friend" and fields["self"] in ("tui", "tao", "tôi", "mình", "tớ") and
                fields["address"] in ("bạn", "ông", "bà", "mày", "cậu") and
                fields["recipientSelf"] == fields["address"] and
                fields["recipientAddress"] == fields["self"]):
            fields["recipientSelf"], fields["recipientAddress"] = fields["self"], fields["address"]
        if code in data["profiles"][profile]:
            raise ValueError(f"Duplicate recipient code at row {row}")
        data["profiles"][profile][code] = fields
    return data


def render_default(flow):
    result = copy.deepcopy(flow)
    result["contentRevision"] += ":friend"
    def render(text):
        def substitute(match):
            value = DEFAULTS[TOKEN_FIELDS[match[1]]]
            if re.search(r'(?:^|[.!?…])\s*["“(]*$', text[:match.start()]):
                value = value[0].upper() + value[1:]
            return value
        return re.sub(r"\{\{(speaker\.self|recipient\.[\w]+)\}\}", substitute, text)
    for node in result["nodes"]:
        for key in ("text", "prompt"):
            if key in node:
                node[key] = render(node[key])
        for option in node.get("options", []):
            option["label"] = render(option["label"])
    return result


def schedule_text(event, profile, kind):
    if profile == "lina":
        weekdays = ("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật")
        return " ".join(c["title"] + " diễn ra vào " + weekdays[datetime.date.fromisoformat(c["date"]).weekday()] +
                        ", ngày {{ceremonies." + c["id"] + ".date}} " + ("ạ." if kind == "senior" else "á.")
                        for c in event["ceremonies"])
    return " ".join(c["title"] + " ngày {{ceremonies." + c["id"] + ".date}}." for c in event["ceremonies"])


def compile_flow(cells, kind, profile, checksum, structure):
    flow = copy.deepcopy(structure)
    flow.update(contentRevision=f"personalized-{checksum[:12]}-2", dialogueType=kind,
                profileId=profile, sourceRevision=checksum)
    nodes = {n["id"]: n for n in flow["nodes"]}
    provenance = []
    def put(node_id, raw, source, mood="neutral", role="speaker", confirm=False):
        text = text_tokens(raw, kind, role, confirm)
        if node_id not in nodes:
            nodes[node_id] = dict(id=node_id, type="dialogue", next="post_toolbar_intro")
        nodes[node_id].update(speakerId=profile, text=text, portraitMood=MOODS.get(mood, "neutral"))
        provenance.append(dict(nodeId=node_id, field="text", source=f"{kind}!{source}", sourceMood=mood,
                               resolvedMood=MOODS.get(mood, "neutral")))
    # Detect scene anchors and reply rows from IDs, not Excel row counts.
    headers = {}
    for key, value in cells.items():
        if key.startswith("A") and re.match(r"(?:greeting|grad_news|invite_question|confirm_question)\s*<", value):
            node_id, mood, text = annotation(value)
            headers[node_id] = (int(key[1:]), mood, text)
    if set(headers) != {"greeting", "grad_news", "invite_question", "confirm_question"}:
        raise ValueError(f"Changed scene structure in {kind}; review headers")
    for node_id in ("greeting", "grad_news", "invite_question"):
        row, mood, text = headers[node_id]
        if node_id == "greeting" and "<Tên gọi trong lời chào>" not in text:
            old = {"friend": "<bà/ông/mày>", "junior": "<em>", "senior": "<anh/chị/anh chị>"}[kind]
            text = text.replace(old, "<Tên gọi trong lời chào>", 1)
        put(node_id, text, f"A{row}", mood)
    response_rows = {}
    for key, value in cells.items():
        if key.startswith("E") and re.fullmatch(r"[a-z]+_[a-z_]+", value):
            row = int(key[1:])
            value = {"rad_congrats": "grad_congrats"}.get(value, value)
            target = value.replace("confirm_", "post_rsvp_", 1) if value.startswith("confirm_") else value
            if target in response_rows:
                raise ValueError(f"Duplicate reply ID in {kind}")
            response_rows[target] = row
            if target not in nodes and not value.startswith("confirm_"):
                raise ValueError(f"New reply {value}: update graph structure explicitly")
            if not cells.get(f"F{row}"):
                raise ValueError(f"Missing reply at {kind}!F{row}")
            put(target, cells[f"F{row}"], f"F{row}", cells.get(f"G{row}", "neutral"))
    for node_id in ("greeting", "grad_news", "invite_question"):
        for option in nodes[node_id]["options"]:
            if option["next"] in response_rows:
                row = response_rows[option["next"]]
                option["label"] = text_tokens(cells[f"D{row}"], kind, "option", confirm=(node_id == "invite_question"))
                provenance.append(dict(nodeId=node_id, field=f"options.{option['id']}.label", source=f"{kind}!D{row}"))
            else:
                option["label"] = "Tự nhập..."
    for bridge, until in (("invite_bridge_1", "invite_intro_2"), ("envelope_intro_1", "Đi tiếp:")):
        found = [(key, value) for key, value in cells.items() if key.startswith("I") and bridge in value]
        if len(found) != 1:
            raise ValueError(f"Missing or ambiguous bridge {bridge}")
        source, value = found[0]
        match = re.search(bridge + r"\s*<([a-z]+)>\s*(.*?)\s*(?:↓\s*)?" + until, value, re.S)
        if not match:
            raise ValueError(f"Cannot parse bridge at {kind}!{source}")
        put(bridge, match[2].rstrip(" ↓"), source, match[1])
    # Event wording remains generated per profile, never copied from the old default.
    event = json.loads((ROOT / f"profiles/{profile}/event.json").read_text(encoding="utf-8"))
    schedule = schedule_text(event, profile, kind)
    put("invite_intro_2", schedule, "event.json (dynamic schedule)", "playful")
    for node in nodes.values():
        if node["type"] == "input":
            node.update(speakerId=profile, portraitMood="neutral", prompt="Câu trả lời của bạn")
        if node["type"] == "invitation":
            node["eventId"] = event["id"]
    row, mood, question = headers["confirm_question"]
    parts = re.split(r"(?=Không biết)", question, maxsplit=1)
    if len(parts) != 2:
        raise ValueError(f"Cannot split post question at {kind}!A{row}")
    put("post_intro_1", parts[0], f"A{row}", mood)
    nodes["post_intro_1"]["next"] = "post_rsvp_question"
    put("post_rsvp_question", parts[1], f"A{row}", mood)
    nodes["post_rsvp_question"].update(type="choice", sceneId="post_invitation_rsvp", options=[])
    nodes["post_rsvp_question"].pop("next", None)
    for choice in ("yes", "maybe", "no"):
        reply = "post_rsvp_" + choice
        source_row = response_rows[reply]
        nodes["post_rsvp_question"]["options"].append(dict(id=choice, next=reply,
            label=text_tokens(cells[f"D{source_row}"], kind, "option", confirm=True)))
        provenance.append(dict(nodeId="post_rsvp_question", field=f"options.{choice}.label", source=f"{kind}!D{source_row}",
                               correction="junior confirm subject uses recipient.self" if kind == "junior" else None))
    ending = cells[f"I{row}"].strip('"')
    ending = re.sub(r"^End\s*<\w+>\s*", "", ending)
    segments = [s.strip() for s in ending.split("↓") if s.strip()]
    toolbar_ids = ["post_toolbar_intro", "post_toolbar_home", "post_toolbar_invitation", "post_toolbar_parking", "post_thanks"]
    if len(segments) != len(toolbar_ids):
        raise ValueError(f"Changed End segments at {kind}!I{row}; review graph mapping")
    for i, node_id in enumerate(toolbar_ids):
        put(node_id, segments[i], f"I{row}", "neutral")
        nodes[node_id]["next"] = toolbar_ids[i + 1] if i + 1 < len(toolbar_ids) else "experience_complete"
    nodes["experience_complete"] = dict(id="experience_complete", type="end", speakerId=profile,
        portraitMood="neutral", text=nodes["post_thanks"]["text"])
    for node in nodes.values():
        if node["type"] in ("dialogue", "choice") and not node.get("text"):
            raise ValueError(f"Uncovered copy: {node['id']}")
        if node["type"] == "dialogue" and node["id"] not in response_rows and node["id"] not in headers and not any(p["nodeId"] == node["id"] for p in provenance):
            raise ValueError(f"Missing provenance: {node['id']}")
    flow["nodes"] = list(nodes.values())
    return flow, provenance


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", default="outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver2.0.xlsm")
    args = parser.parse_args()
    source = ROOT / args.source
    checksum = hashlib.sha256(source.read_bytes()).hexdigest()
    sheets = read_sheets(source)
    people = registry(sheets["Xưng hô"])
    structure = json.loads((ROOT / "scripts/data/dialogue-structure.json").read_text(encoding="utf-8"))
    outputs = []
    report = dict(sourceSha256=checksum, moodMappings=MOODS, profiles={}, provenance={}, corrections=[
        "All three sheets E22: rad_congrats -> grad_congrats (explicit ID typo alias)",
        "Friend reciprocal pronouns: exact inverted F=E/G=D pairs corrected to F=D/G=E; senior/junior and independent guest roles retained",
        "junior D36:D37 invitation option subjects -> recipient.self",
        "Capitalize resolved pronouns at sentence starts, preserving casing elsewhere",
        "junior D54:D56: confirm option subject -> recipient.self; D8 address -> recipient.addressSender",
        "senior I54: <em>/<Em> -> speaker.self; strip wrapping quotes and End annotation",
        "Xưng hô: evaluate direct cell references including shared F/G formulas; do not trust cached strings",
        "Trim outer whitespace in recipient cells; preserve internal spaces",
        "Event schedule node generated separately from each profile event.json"
    ])
    for profile in ("huy", "lina"):
        report["profiles"][profile] = len(people["profiles"][profile])
        for kind in KINDS:
            flow, provenance = compile_flow(sheets[kind], kind, profile, checksum, structure)
            outputs.append((ROOT / f"profiles/{profile}/dialogues/{kind}.vi.json", flow))
            report["provenance"][f"{profile}/{kind}"] = provenance
            if kind == "friend":
                outputs.append((ROOT / f"profiles/{profile}/conversation.vi.json", render_default(flow)))
    # Validate every input before writing any output. No recipient values in the report.
    for path, data in outputs:
        write_json(path, data)
    write_json(ROOT / "private/recipients.json", people)
    write_json(ROOT / "docs/phase-18-recipient-dialogue-data/import-report.json", report)
    print(f"Imported {len(outputs)} public dialogue files; private recipient registry updated. Source {checksum[:12]}.")


if __name__ == "__main__":
    main()
