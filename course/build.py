"""Build the Vietnamese Applied AI course from the repository root."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from skill_anything.exporters import WebExporter
from skill_anything.models import Flashcard, QuizQuestion, SkillPack, SourceType

here = Path(__file__).resolve().parent
pack = SkillPack("Applied AI Lab", SourceType.TEXT, "course/lessons.json")
lessons = json.loads((here / "lessons.json").read_text(encoding="utf8"))
pack.metadata["lessons"] = []
for row in lessons:
    group, title, body, example, question, options, correct, reason, prompt, answer = row
    assert len(set(options)) == 3 and 0 <= correct < 3
    pack.metadata["lessons"].append(dict(group=group, title=title, body=body, example=example))
    pack.key_concepts.append(title)
    pack.quiz_questions.append(QuizQuestion(question, options, options[correct], reason))
    pack.flashcards.append(Flashcard(prompt, answer, [group]))
template = (here / "reader.html").read_text(encoding="utf8")
with TemporaryDirectory() as tmp:
    page = WebExporter().export(pack, tmp, template=template)
    (here / "index.html").write_bytes(page.read_bytes())
