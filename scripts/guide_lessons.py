from html import escape, unescape
import re
from study_annotations import annotation_tools


H2_TO_H4 = re.compile(r'<h([234]) id="([^"]+)">(.*?)</h\1>', re.S)
GROUPS = ("foundation", "containers", "data", "integration", "security")


def plain(value):
    value = re.sub(r'<span\b[^>]*\bdata-group-progress\b[^>]*>.*?</span>', "", value, flags=re.S)
    return unescape(re.sub(r"<[^>]+>", "", value)).strip()


def split_guide(body):
    headings = list(H2_TO_H4.finditer(body))
    prefix = body[:headings[0].start()]
    groups, lessons = [], []
    current = None
    for index, heading in enumerate(headings):
        end = headings[index + 1].start() if index + 1 < len(headings) else len(body)
        block = body[heading.start():end]
        level, section, label = heading.groups()
        if level == "2":
            groups.append({
                "id": GROUPS[len(groups)], "section": section,
                "title": plain(label), "heading": heading[0],
                "intro": block[len(heading[0]):],
            })
            current = None
        elif level == "3" and section == "python-and-api-fluency":
            groups[-1]["intro"] += block
        elif level == "3" or (level == "4" and re.match(r"P\d+\.", plain(label))):
            current = {
                "id": section, "path": f"guide-{section}.html",
                "title": plain(label), "group": groups[-1]["id"],
                "groupTitle": groups[-1]["title"], "body": block,
            }
            lessons.append(current)
        elif current is not None:
            current["body"] += block
        else:
            raise ValueError(f"Unassigned guide section: {section}")
    if len(groups) != 5 or not lessons:
        raise ValueError("Expected foundation and four exam-domain lesson groups")
    sections = {}
    for lesson in lessons:
        lesson["sections"] = [
            match[1] for match in re.finditer(r'<h[1-4] id="([^"]+)"', lesson["body"])
        ]
        sections.update({section: lesson["path"] for section in lesson["sections"]})
    for group in groups:
        sections[group["section"]] = "02-study-guide.html"
    sections["python-and-api-fluency"] = "02-study-guide.html"
    return {"prefix": prefix, "groups": groups, "lessons": lessons, "sections": sections}


def chapter_position(lessons, lesson):
    """Return "2 of 5": the lesson's place among its chapter's lessons, matching titles such as 2.2."""
    chapter = [entry for entry in lessons if entry["group"] == lesson["group"]]
    return f"{chapter.index(lesson) + 1} of {len(chapter)}"


def topic_menu(lessons, current_id=None):
    chapters = {}
    for lesson in lessons:
        chapters.setdefault(lesson["group"], (lesson["groupTitle"], []))[1].append(lesson)
    groups = []
    for number, (title, entries) in enumerate(chapters.values(), 1):
        links = []
        for lesson in entries:
            selected = lesson["id"] == current_id
            current = ' aria-current="true"' if selected else ""
            badge = '<span class="topic-status-badge" aria-hidden="true">Current</span>' if selected else ""
            links.append(f'<li><a href="{lesson["path"]}"{current}>'
                         f'<span>{escape(lesson["title"])}</span>{badge}</a></li>')
        # Only the chapter holding the lesson being read starts open.
        opened = " open" if any(lesson["id"] == current_id for lesson in entries) else ""
        chapter_number, separator, chapter_title = title.partition(". ")
        heading = (f'<span class="topic-number">{escape(chapter_number)}.</span> <span>{escape(chapter_title)}</span>'
                   if separator and chapter_number.isdecimal() else escape(title))
        groups.append(
            f'<li class="topic-group"><details class="topic-details"{opened}>'
            f'<summary class="topic-group-title" id="topic-group-{number}">{heading}</summary>'
            f'<ul class="topic-list" aria-labelledby="topic-group-{number}">{"".join(links)}</ul></details></li>'
        )
    return (
        '<nav class="menu-section topic-menu" id="topic-menu" aria-labelledby="topic-menu-title" hidden>'
        '<h2 class="menu-section-title topic-menu-title" id="topic-menu-title">'
        '<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"></path></svg>'
        '<span>Study topics</span></h2>'
        f'<ul class="topic-groups">{"".join(groups)}</ul></nav>'
    )


def lesson_body(lesson):
    body = lesson["body"]
    first = re.match(r"<h([34])", body)
    if first is None:
        raise ValueError("Lesson must start at its original heading")
    body = body.replace(f"<h{first[1]} ", "<h1 ", 1).replace(f"</h{first[1]}>", "</h1>", 1)
    body = re.sub(r"<(/?)h4\b", r"<\1h2", body)
    title, closing, content = body.partition("</h1>")
    return (
        title + closing +
        '<p class="lesson-progress" data-learning-status role="status">Enable JavaScript to save completion.</p>'
        '<section class="lesson-status" data-lesson-controls aria-label="Lesson tools">'
        '<button type="button" class="ui-button" data-highlight-review hidden aria-haspopup="dialog" '
        'aria-controls="personal-highlights" aria-describedby="highlight-help" title="Open your saved highlights for this lesson">Highlights</button>'
        '<span class="visually-hidden" id="highlight-help">Open your saved highlights for this lesson to review, '
        'find, or remove them. Guide-selected key points always remain visible.</span>'
        '</section>' + annotation_tools(lesson["id"]) + content +
        '<section class="lesson-finish" aria-label="Complete this lesson">'
        '<h2>Ready to move on?</h2>'
        '<p>Explain the key idea without notes and try the example or related lab before marking complete. '
        'Completion records your own assessment, not an exam-readiness score.</p>'
        '<button type="button" class="ui-button ui-primary" data-complete-lesson hidden aria-pressed="false">Mark complete</button>'
        '</section>'
    )


def dashboard_body(plan):
    tracks = []
    for track, label in (("python", "Python"), ("azure", "Azure")):
        track_lessons = [
            lesson for lesson in plan["lessons"]
            if bool(re.match(r"p\d+-", lesson["id"])) == (track == "python")
        ]
        chapters = []
        for group in plan["groups"]:
            lessons = [lesson for lesson in track_lessons if lesson["group"] == group["id"]]
            if not lessons:
                continue
            azure_foundations = track == "azure" and group["id"] == "foundation"
            # The Azure track's first group is the rest of chapter 1, so it keeps that number.
            heading = (
                '<h3 id="azure-foundations">1. Developer foundation</h3>' if azure_foundations
                else group["heading"].replace("<h2", "<h3").replace("</h2>", "</h3>")
            )
            group_id = "azure-foundations" if azure_foundations else group["id"]
            lesson_anchor = ' id="python-and-api-fluency"' if track == "python" and group["id"] == "foundation" else ""
            entries = "".join(
                '<li class="lesson-card">'
                f'<a href="{lesson["path"]}"><span class="lesson-number">Lesson {chapter_position(plan["lessons"], lesson)}</span>'
                f'<strong>{escape(lesson["title"])}</strong><span data-lesson-badge="{lesson["id"]}" hidden></span></a>'
                '</li>' for lesson in lessons
            )
            chapters.append(
                f'<section class="guide-group" data-learning-group="{group_id}">'
                f'{heading}<p data-group-progress>0 of {len(lessons)} lessons complete</p>'
                f'<progress max="{len(lessons)}" value="0" aria-label="{escape(plain(heading), quote=True)} completion" hidden></progress>'
                f'<ol class="lesson-list"{lesson_anchor}>{entries}</ol></section>'
            )
        tracks.append(
            f'<details class="guide-track" data-learning-track="{track}">'
            f'<summary><h2 id="{track}"><span>{label}</span>'
            f'<span data-group-progress>0 of {len(track_lessons)} lessons complete</span>'
            f'<progress max="{len(track_lessons)}" value="0" aria-label="{label} completion" hidden></progress>'
            f'</h2></summary>{"".join(chapters)}</details>'
        )
    title = re.match(r"<h1.*?</h1>", plan["prefix"], re.S)
    if title is None:
        raise ValueError("Guide overview is missing its title")
    practice_cards = "".join(
        '<div class="guide-track lesson-card">'
        f'<a href="{path}"><span class="lesson-number">Optional practice</span>'
        f'<strong>{label}</strong></a></div>'
        for path, label in (
            ("03-lab-workbook.html", "Hands-on Labs"),
            ("12-exam-center.html", "Exam Center"),
        )
    )
    return (
        title[0] + learning_panel() +
        '<p class="guide-summary">Read Microsoft Learn first. Open our extra explanations when needed.</p>'
        '<details class="guide-context"><summary>How to study with this guide</summary>'
        '<p>Start with Python if the code is unfamiliar, or open Azure to choose a service. '
        'Read the official lesson, open extra explanations when needed, and try its example or lab. '
        'Mark complete when you can explain and apply the idea. Progress is saved in this browser, or in your Microsoft account when you sign in.</p>'
        '</details>' + "".join(tracks) + practice_cards +
        '<p><a href="02-study-guide-full.html">Open the full guide for reference or printing</a>. '
        'All explanations, diagrams, code, and checkpoint solutions remain available.</p>'
    )


def learning_panel():
    return (
        '<section class="learning-dashboard" data-learning-panel aria-label="Study guide progress">'
        '<h2>Study guide progress</h2>'
        '<p class="guide-summary">Only Python and Azure lessons count. Hands-on Labs and Exam Center are optional practice.</p>'
        '<p data-overall-progress role="status">Enable JavaScript to save lesson completion in this browser.</p>'
        '<progress max="100" value="0" aria-label="Study guide lesson completion" hidden></progress>'
        '<a class="ui-button ui-primary" data-continue-learning href="guide-p1-environment-packages-and-imports.html">Start learning</a>'
        '<p class="learning-issue" role="alert" hidden></p>'
        '<button type="button" class="ui-button" data-learning-retry hidden>Retry progress storage</button>'
        '<button type="button" class="ui-button" data-learning-reset hidden>Reset damaged progress</button>'
        '<div data-learning-confirm hidden><p>Delete lesson completion in this browser? '
        'Bookmarks and exam attempts will not be changed.</p>'
        '<button type="button" data-learning-confirm-reset>Delete learning progress</button>'
        '<button type="button" data-learning-cancel-reset>Cancel</button></div>'
        '</section>'
    )
