from html import escape


PILOT_ID = "11-azure-container-registry-and-acr-tasks-c1-c2"


def annotation_tools():
    return """
<section class="annotation-tools" data-annotation-pilot aria-labelledby="annotation-tools-title">
  <h2 id="annotation-tools-title">Study annotations</h2>
  <p data-personal-noscript>Personal highlights require JavaScript. The lesson, guide highlights, and warnings remain readable without it.</p>
  <div data-personal-controls hidden>
    <div class="annotation-actions">
      <button type="button" class="ui-button" data-open-personal>My highlights <span data-personal-count>0</span></button>
    </div>
    <details class="annotation-help"><summary>Help</summary>
    <p id="personal-highlight-help">Select text in one paragraph, list item, or table cell, then choose <strong>Save highlight</strong>.
    On a phone, touch and hold a word and adjust the selection handles. Tap an existing rose mark to manage it.
    Code blocks and headings are not highlighted.</p>
    <p><strong>Yellow</strong>: guide key points. <strong>Rose underline</strong>: your highlights.
    <strong>Info</strong> explains; <strong>Warning</strong> flags pitfalls.</p>
    <p class="annotation-privacy">
    They stay in this browser on this site; they do not sync across devices. Clearing browser data removes them.
    Keyboard: select text, then press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> to save it.</p></details>
    <p class="annotation-feedback" data-personal-status role="status" aria-live="polite"></p>
  </div>
</section>
    <div class="annotation-issue" id="personal-highlight-storage" tabindex="-1" data-personal-issue hidden>
      <p data-personal-error role="alert"></p>
      <button type="button" class="ui-button" data-personal-retry>Retry highlight storage</button>
      <button type="button" class="ui-button" data-personal-reset hidden>Reset damaged highlights</button>
      <div data-personal-confirm hidden>
        <p>Delete personal highlights for this ACR lesson in this browser? Lesson completion, bookmarks, and exams will not change.</p>
        <button type="button" class="ui-button" data-personal-confirm-reset>Delete ACR highlights</button>
        <button type="button" class="ui-button" data-personal-cancel-reset>Cancel</button>
      </div>
    </div>
<div class="selection-actions" data-personal-selection hidden role="region" aria-label="Highlight selected text">
  <p data-personal-preview></p>
  <div class="annotation-actions">
    <button type="button" class="ui-button ui-primary" data-save-personal aria-keyshortcuts="Alt+Shift+H">Save highlight</button>
    <button type="button" class="ui-button" data-cancel-personal>Cancel</button>
  </div>
</div>
<dialog class="personal-dialog" data-personal-dialog aria-labelledby="personal-dialog-title">
  <header><h2 id="personal-dialog-title" tabindex="-1">My ACR highlights</h2>
    <button type="button" class="ui-button" data-close-personal autofocus>Close</button></header>
  <p>Saved only in this browser. Go to text returns to the passage; Remove affects only your own mark.</p>
  <p data-personal-empty>No personal highlights yet. Select a passage in this lesson to save your first one.</p>
  <ul data-personal-list></ul>
  <p data-personal-dialog-status role="status" aria-live="polite"></p>
  <button type="button" class="ui-button" data-personal-undo hidden>Undo removal</button>
</dialog>
"""


def study_aid(index, url):
    aids = {
        1: (
            "note", "Info", "Registry, repository, image: three different things",
            '<p>Think of a registry as the library, a repository as one named collection, and an image as a packaged version. '
            'For <code>myregistry.azurecr.io/inference-api:v1</code>, the registry is <code>myregistry.azurecr.io</code>, '
            'the repository is <code>inference-api</code>, and <code>v1</code> is a tag pointing to an image.</p>'
            '<p><strong>Use this distinction:</strong> pushing puts the image in the library. Your application host still needs '
            'to pull it and start a container. A registry is storage, not your running API.</p>',
        ),
        2: (
            "warning", "Warning", "A successful build is not a deployed application",
            '<p>A trigger starts a task run. A build creates an image; a push publishes it; a deployment tells a host to use it. '
            'These are separate steps. A failed test should prevent publication in a gated workflow.</p>'
            '<p><strong>Read the sample carefully:</strong> the YAML above builds, pushes, then runs tests. It demonstrates task steps, '
            'but does not prevent publication before testing. For a test-before-push requirement, run the tests before push and '
            'make push depend on their success.</p>'
            '<p><strong>Scenario:</strong> a base-image change starts a rebuild, but the test container fails. Inspect the failed run '
            'and fix the incompatibility. Do not treat the trigger firing as proof that a new release is ready, or assume the running app was updated.</p>',
        ),
        3: (
            "warning", "Warning", "A version-looking tag can still move",
            '<p><code>v1.2.0</code> and a Git commit-shaped tag are names, not automatic locks. A process with write access can '
            'reuse a tag unless registry controls prevent it. A manifest digest identifies the exact published content.</p>'
            '<p><strong>Remember:</strong> choose a digest when a scenario requires the same image on every node. '
            'A digest proves identity, not that tests passed or that the image is safe. Keep test evidence and deployment controls separate.</p>',
        ),
    }
    if index not in aids:
        return ""
    tone, kind, title, body = aids[index]
    paths = (
        '<path d="m12 3 10 18H2L12 3ZM12 9v5m0 3h.01"/>'
        if tone == "warning" else '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>'
    )
    icon = (
        '<svg class="action-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" '
        f'fill="none" stroke="currentColor" stroke-width="1.8">{paths}</svg>'
    )
    return (
        f'<aside class="admonition {tone} study-aid" data-guide-callout="{kind.lower()}" '
        f'aria-labelledby="acr-study-aid-{index}">'
        f'<p class="admonition-title">{icon}{kind} · Our study note</p>'
        f'<div class="study-aid-heading" role="heading" aria-level="3" id="acr-study-aid-{index}">{title}</div>{body}'
        f'<p class="study-aid-source">Read alongside the <a href="{escape(url, quote=True)}">Microsoft Learn unit</a> above. '
        'This explanation is added by the guide, not quoted Microsoft wording.</p></aside>'
    )
