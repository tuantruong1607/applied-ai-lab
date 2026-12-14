"""Build the Vietnamese Applied AI course from the repository root."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from skill_anything.exporters import WebExporter
from skill_anything.models import SkillPack, SourceType

here = Path(__file__).resolve().parent
pack = SkillPack("Applied AI Lab", SourceType.TEXT, "course/lessons.json")
lessons = json.loads((here / "lessons.json").read_text(encoding="utf8"))
pack.metadata["lessons"] = []
notes = json.loads((here / "notes.json").read_text(encoding="utf8"))
assert len(lessons) == len(notes) == 40
for i, (group, title, body, example) in enumerate(lessons):
    sections = notes[str(i)]
    assert len(sections) >= 4 and len(sections[-1]) == 3
    for heading, *paragraphs in sections:
        assert heading and paragraphs
        for paragraph in paragraphs:
            if paragraph.startswith("|"):
                assert len({row.count("|") for row in paragraph[1:].split("/")}) == 1
    sections[0].insert(1, example)
    pack.metadata["lessons"].append(dict(group=group, title=title, body=body, sections=sections))
    pack.key_concepts.append(title)
template = (here / "reader.html").read_text(encoding="utf8")
with TemporaryDirectory() as tmp:
    page = WebExporter().export(pack, tmp, template=template)
    (here / "index.html").write_bytes(page.read_bytes())
