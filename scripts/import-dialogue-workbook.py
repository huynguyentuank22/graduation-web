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
    if 'compatibleContentRevisions' in result:
        result['compatibleContentRevisions'] = [revision + ':friend' for revision in result['compatibleContentRevisions']]
    if 'legacyToolbarRevisions' in result:
        result['legacyToolbarRevisions'] = [revision + ':friend' for revision in result['legacyToolbarRevisions']]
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
        for variant in node.get("variants", []):
            variant["text"] = render(variant["text"])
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
    flow.update(contentRevision=f"personalized-{checksum[:12]}-4", dialogueType=kind,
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
    post_headers = {}
    for key, value in cells.items():
        if not re.fullmatch(r"A\d+", key):
            continue
        match = re.search(r"(confirm_question_(?:yes|maybe|no|default))\s*<(\w+)>\s*(?:↓\s*)?(.*)", value, re.S)
        if match:
            if match[1] in post_headers:
                raise ValueError(f"Duplicate post question {kind}!{key}")
            conditions = re.findall(r"\binvite_[a-z_]+", value[:match.start()])
            post_headers[match[1]] = (int(key[1:]), match[2], match[3].strip(), conditions)
    expected = {"greeting", "grad_news", "invite_question"} | (set() if post_headers else {"confirm_question"})
    if set(headers) != expected:
        raise ValueError(f"Changed scene structure in {kind}; review headers")
    if post_headers and set(post_headers) != {"confirm_question_" + c for c in ("yes", "maybe", "no", "default")}:
        raise ValueError(f"Incomplete conditional confirmation questions in {kind}")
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
                previous = response_rows[target]
                if post_headers and value.startswith("confirm_") and all(
                    " ".join(cells.get(f"{column}{previous}", "").split()) == " ".join(cells.get(f"{column}{row}", "").split())
                    for column in ("D", "F", "G")):
                    continue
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
    if post_headers:
        compile_post_variants(cells, kind, profile, nodes, flow, provenance, post_headers, response_rows, put)
        flow["nodes"] = list(nodes.values())
        apply_v4_toolbar(flow, checksum)
        return flow, provenance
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
    apply_v4_toolbar(flow, checksum)
    return flow, provenance


def apply_v4_toolbar(flow, checksum):
    nodes = {node['id']: node for node in flow['nodes']}
    nodes['post_toolbar_intro']['text'] = nodes['post_toolbar_intro']['text'].replace('3 nút', '4 nút')
    # Reviewed source only; later workbook edits need a fresh compatibility review.
    revisions = json.loads((ROOT / 'scripts/data/dialogue-revisions.json').read_text(encoding='utf8'))
    if checksum in revisions:
        mapping = revisions[checksum]
        flow['contentRevision'] = mapping['revision']
        flow['compatibleContentRevisions'] = mapping.get('compatibleContentRevisions', mapping['legacyToolbarRevisions'])
        flow['legacyToolbarRevisions'] = mapping['legacyToolbarRevisions']


def compile_post_variants(cells, kind, profile, nodes, flow, provenance, questions, replies, put):
    """Keep shared choice/attendance IDs while preserving workbook variant IDs.

    Listed invite IDs are the positive matching conditions approved by the owner,
    despite the authored 'Ngoại trừ' prefix. Review snapshots are never imported.
    """
    for obsolete in ("post_intro_1", "post_thanks"):
        nodes.pop(obsolete, None)
    row, mood, text, _ = questions["confirm_question_default"]
    put("post_rsvp_question", text, f"A{row}", mood)
    question = nodes["post_rsvp_question"]
    question.update(type="choice", sceneId="post_invitation_rsvp", sourceNodeId="confirm_question_default", variants=[], options=[])
    question.pop("next", None)
    flow["postInvitationStartNodeId"] = question["id"]
    nodes[flow["invitationNodeId"]]["next"] = question["id"]
    used = set()
    for source_id, (source_row, source_mood, raw, conditions) in questions.items():
        if not conditions or any(c not in nodes or c in used for c in conditions):
            raise ValueError(f"Invalid/overlapping invite conditions at {kind}!A{source_row}")
        used.update(conditions)
        question["variants"].append(dict(id=source_id, whenVisited=conditions,
            text=text_tokens(raw, kind, "speaker"), portraitMood=MOODS[source_mood]))
        provenance.append(dict(nodeId=question["id"], field=f"variants.{source_id}", source=f"{kind}!A{source_row}", sourceMood=source_mood, resolvedMood=MOODS[source_mood]))
    for choice in ("yes", "maybe", "no"):
        reply = "post_rsvp_" + choice
        source_row = replies[reply]
        question["options"].append(dict(id=choice, next=reply,
            label=text_tokens(cells[f"D{source_row}"], kind, "option", confirm=True)))
        nodes[reply]["next"] = "post_toolbar_intro"
        provenance.append(dict(nodeId=question["id"], field=f"options.{choice}.label", source=f"{kind}!D{source_row}"))
    navigation = [(key, value) for key, value in cells.items() if re.fullmatch(r"A\d+", key) and value.startswith("end_navigation ")]
    if len(navigation) != 1:
        raise ValueError(f"Missing ending navigation in {kind}")
    source, raw = navigation[0]
    _, mood, raw = annotation(raw)
    segments = [s.strip() for s in raw.split("↓") if s.strip()]
    ids = ["post_toolbar_intro", "post_toolbar_home", "post_toolbar_invitation", "post_toolbar_parking", "post_toolbar_wishes"]
    if len(segments) != len(ids):
        raise ValueError(f"Changed ending navigation segments in {kind}!{source}")
    for i, node_id in enumerate(ids):
        put(node_id, segments[i], source, mood)
        nodes[node_id]["next"] = ids[i+1] if i+1 < len(ids) else flow["completionNodeId"]
    endings = {}
    for key, value in cells.items():
        if re.fullmatch(r"D\d+", key) and re.fullmatch(r"end_(yes|maybe|no)", value):
            ending_row = key[1:]
            if value in endings or cells.get(f"C{ending_row}") != value.replace("end_", "confirm_"):
                raise ValueError(f"Invalid ending condition at {kind}!{key}")
            endings[value] = (ending_row, cells[f"E{ending_row}"], cells[f"F{ending_row}"])
    if set(endings) != {"end_yes", "end_maybe", "end_no"}:
        raise ValueError(f"Incomplete endings in {kind}")
    row, text, mood = endings["end_maybe"]
    put(flow["completionNodeId"], text, f"E{row}", mood)
    end = nodes[flow["completionNodeId"]]
    end.update(type="end", sourceNodeId="end_maybe", variants=[])
    end.pop("next", None)
    for source_id, (row, text, mood) in endings.items():
        end["variants"].append(dict(id=source_id, whenVisited=[source_id.replace("end_", "post_rsvp_")],
            text=text_tokens(text, kind, "speaker"), portraitMood=MOODS[mood]))
        provenance.append(dict(nodeId=end["id"], field=f"variants.{source_id}", source=f"{kind}!E{row}", sourceMood=mood, resolvedMood=MOODS[mood]))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", default="outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver4.0.xlsm")
    parser.add_argument("--skip-recipients", action="store_true", help="Update dialogue only; leave the private registry untouched")
    args = parser.parse_args()
    source = ROOT / args.source
    checksum = hashlib.sha256(source.read_bytes()).hexdigest()
    sheets = read_sheets(source)
    people = registry(sheets["Xưng hô"])
    structure = json.loads((ROOT / "scripts/data/dialogue-structure.json").read_text(encoding="utf-8"))
    outputs = []
    report = dict(sourceSha256=checksum, moodMappings=MOODS, profiles={}, provenance={}, corrections=[
        "17/11 owner-authorized workbook update: senior/junior/friend A70 five toolbar segments, separate post_toolbar_wishes; VBA preserved; reviewed revision mappings in scripts/data/dialogue-revisions.json",
        "All three sheets E22: rad_congrats -> grad_congrats (explicit ID typo alias)",
        "Friend reciprocal pronouns: exact inverted F=E/G=D pairs corrected to F=D/G=E; senior/junior and independent guest roles retained",
        "junior D36:D37 invitation option subjects -> recipient.self",
        "Capitalize resolved pronouns at sentence starts, preserving casing elsewhere",
        "junior D54:D56: confirm option subject -> recipient.self; D8 address -> recipient.addressSender",
        "Speaker self tokens keep their role; em/<em> differences do not change runtime meaning",
        "Xưng hô: evaluate direct cell references including shared F/G formulas; do not trust cached strings",
        "Trim outer whitespace in recipient cells; preserve internal spaces",
        "Event schedule node generated separately from each profile event.json",
        "ver3: four conditional confirm questions and three endings; listed invite IDs are positive conditions as approved",
        "Duplicate confirm rows must agree; stale review snapshots are excluded; workbook is never modified"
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
    if not args.skip_recipients:
        write_json(ROOT / "private/recipients.json", people)
    write_json(ROOT / "docs/phase-18-recipient-dialogue-data/import-report.json", report)
    print(f"Imported {len(outputs)} public dialogue files; private registry {'unchanged' if args.skip_recipients else 'updated'}. Source {checksum[:12]}.")


if __name__ == "__main__":
    main()
