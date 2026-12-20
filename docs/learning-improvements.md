# Learning improvement proposals

Recorded: 2026-12-16  
Status: proposals only; not an approved implementation backlog.

## Goal and review scope

Help learners understand concepts sooner, remember them longer, apply them
independently, and choose a useful next action with less effort.

The repository review covered teaching and labs, assessments and feedback, and
the learner experience, including supporting renderers, runtime code, and tests.
Content was sampled across the major topic areas; this was not a line-by-line
technical audit, psychometric assessment, or learner study.

The central recommendation is to connect existing material into a learning loop:

**Recall -> learn -> apply -> receive feedback -> repair -> revisit later.**

More reference material is not the primary need. The benefits below are
hypotheses to evaluate, not measured outcomes or promises of an exam pass.
Source references describe behavior inspected during the review; revisit them
before implementation because the application may have changed.

## Existing strengths to preserve

- Official teaching appears before optional, initially closed supplementary
  explanations, diagrams, and practice.
- Lessons, runnable examples, hands-on labs, worked solutions, original practice
  papers, integrated cases, and remediation references already exist.
- Labs include controlled failures, verification, and cleanup.
- Navigation and completion are intentionally quiet: finished lessons have a
  green checked Complete chip; unfinished lessons have no badge.
- Highlights, bookmarks, resume, saved attempts, themes, and enlarged text
  already support individual study.
- Completion is self-reported progress, not evidence of mastery. Practice scores
  do not predict an exam result.

## Proposed improvements

### 1. Goal-aware study sessions

**Current opportunity:** Continue learning follows visited/incomplete lessons,
not the learner's immediate goal or available study time. The guide already
offers foundation-versus-Azure entry guidance, but continuation does not turn it
into a focused activity.

**Proposal:** Let learners optionally choose a goal and time budget, then use
the existing next-action control to recommend a small sequence. Avoid mandatory
onboarding or another dashboard panel.

**Example:** "I have 15 minutes; focus on Azure services" leads to recalling one
previous idea, reading one relevant concept, and solving a small problem.
An experienced Python developer can avoid unnecessary foundation reading.
Opening a lesson for reference should not silently replace an intentional route.

**Expected benefit:** Less planning and unnecessary reading.

**Effort and safeguards:** Medium. Requires prerequisite and task metadata;
durations must be presented as estimates. Keep an easy override.

**Evidence:** [Continuation logic](../assets/guide-learning.js), particularly the
last-visited/next-incomplete selection; [guide entry](../02-study-guide.html).

### 2. Mistake-to-repair routes

**Current opportunity:** Exam results already show explanations and remediation
links, but do not organize them into a short repair sequence. Domain scoring
currently uses only a question's first objective.

**Proposal:** Identify a specific learning need and recommend one action at a
time: revisit a targeted example, explain the deciding constraint, then attempt
a fresh problem. Optionally capture Guess / Unsure / Confident before submission
so uncertain correct answers can be reviewed too.

**Example:** "Connection budgeting needs attention" links to the pooling example,
asks the learner to explain rollout overlap, and ends with a new calculation.
Feedback can emphasize the misconception behind the selected distractor rather
than merely displaying the same combined explanation.

**Expected benefit:** More focused repair instead of rereading whole chapters.

**Effort and safeguards:** Medium. Sparse evidence must not label a whole skill
as weak. Separate multi-objective learning evidence from scoring semantics;
do not silently change the existing score or treat confidence as competence.

**Evidence:** [Scoring and result feedback](../assets/practice-exam.js), including
first-objective aggregation and explanation rendering.

### 3. Delayed, mixed retrieval practice

**Current opportunity:** The app retains one attempt per paper; starting again
replaces that paper's previous attempt. There is no history-based review schedule.

**Proposal:** Offer a small optional review session using earlier mistakes and
uncertain answers after a delay. Mix topics and use curated scenario variants
where available. Keep first exposure distinct from repeated practice.

**Example:** "Review five ideas" revisits settlement ambiguity, vector
serialization, and configuration refresh after intervening study.

**Expected benefit:** Better evidence of durable recall rather than immediate
answer memory.

**Effort and safeguards:** Medium to large. Requires compatible history storage,
version handling, and reviewed practice items. Keep some questions unseen for
exam simulation; label repeats and do not inflate readiness claims.

**Evidence:** [Attempt creation and persistence](../assets/practice-exam.js).

### 4. Recall before revealing explanations

**Current opportunity:** Submitted results open answer explanations immediately.
Existing study material encourages reasoning, but the interface does not
consistently create a pause for retrieval.

**Proposal:** Offer an optional learning-review mode that asks for a prediction
or explanation before revealing worked reasoning. Allow mental answers or a
brief note, and keep a show-all option.

**Example:** "Which requirement rules out your answer?" comes before the
explanation. The learner compares their reasoning with the worked answer.
Existing lesson checkpoints can use the same lightweight pattern.

**Expected benefit:** Active reasoning rather than passive answer reading.

**Effort and safeguards:** Small to medium. Avoid compulsory typing, inaccessible
controls, or unsupported automatic grading. Timed assessments must still hide
answers until submission.

**Evidence:** [Result explanation disclosures](../assets/practice-exam.js);
[challenge paper reasoning guidance](../09-practice-exam-c.md).

### 5. Smaller lab entry points and graduated assistance

**Delivered in part:** The Labs index now surfaces local and Azure starting
points and dependencies. L0 pilots a readiness check and a Prepare / Build /
Verify / Break & fix / Clean up sequence. Graduated assistance and restructuring
the advanced labs remain proposals.

**Current opportunity:** Labs provide full implementations and useful failure
exercises, but some require several earlier artifacts or combine introductory
work with advanced integration and benchmarking.

**Proposal:** Give substantial lab parts explicit prerequisites, a harmless
ready-to-start check, and a smaller local starting point. Progress through:
follow a worked example, complete a missing step, then independently adapt it.
Keep advanced extensions separate from the first achievable result.

**Example:** Split an HTTP revision experiment from queue-worker integration,
each with its own prerequisites. For a database exercise, run a provided query,
complete a small missing section, then adapt it to another permitted tenant.
Ask learners to record prediction, observation, and what the result proves.

**Expected benefit:** Fewer setup dead ends and less copy-and-run dependence.

**Effort and safeguards:** Medium. Maintain a shared artifact/dependency mapping
to avoid duplicate instructions. Preserve parameterization, authorization,
synthetic data, costs, and cleanup. Readiness checks must not provision resources
or imply that local success validates Azure behavior.

**Evidence:** [Lab workbook](../03-lab-workbook.md), especially L4 integration
dependencies and L9's progression into benchmarking and sizing.

### 6. Executable contrastive and diagnostic scenarios

**Current opportunity:** Integrated cases already recommend changing constraints
and explaining alternatives. Those valuable activities remain mostly manual.

**Proposal:** Present matched scenarios where one requirement changes. Ask what
changes in the design and why. For deeper practice, reveal diagnostic evidence
progressively and let learners choose the next investigation step.

**Example:** Compare "cache optional for performance" with "cache required for
correctness." Later, investigate a startup failure by selecting evidence,
identifying the failure layer, proposing a minimal fix, and verifying it.
Reuse earlier retry, authorization, and telemetry concepts across services.

**Expected benefit:** Transferable service-selection and troubleshooting skills.

**Effort and safeguards:** Medium for curated comparisons; large for branching
diagnosis. Accept defensible investigation paths. Review changed premises and
answers together; do not rely on unchecked generated variants. Label these as
learning practice, not authentic exam-format simulation.

**Evidence:** [Integrated-case study advice and exercises](../11-service-and-integration-scenarios.md).

### 7. More precise and searchable saved knowledge

**Delivered:** More > Highlights collects saved quotes by lesson and teaching
section and jumps to the highlighted text. Unified search and finer bookmark
headings remain proposals.

**Current opportunity:** Bookmark discovery recognizes native headings, while
official teaching also uses `div[role="heading"]`. Saved items and highlights
support return visits but not a unified search/retrieval workflow.

**Proposal:** First make official subsections independently bookmarkable. Then
consider search within Saved across bookmarks and personal highlights, with
links back to context. Optionally attach a learner-written recall question to a
highlight for later review.

**Example:** Save "Install packages with pip," return directly to that section,
or search Saved for "retry" across lessons.

**Expected benefit:** Less reorientation and faster access to relevant knowledge.

**Effort and safeguards:** Small to medium for heading support; medium for search
and review prompts. Preserve existing bookmark compatibility, per-lesson
Highlights dialogs and counters, keyboard access, and local-only storage.

**Evidence:** [Reading records and Saved](../assets/study-library.js);
[personal highlight review](../assets/study-annotations.js).

### 8. Desktop/mobile study continuity

**Current opportunity:** Progress, saved attempts, bookmarks, and annotations
stay in one browser on one origin; they do not sync across devices or domains.

**Proposal:** Offer explicit backup/export and import with a merge preview
before considering accounts or cloud synchronization.

**Example:** Export on desktop, import on an iPad, inspect conflicts, and confirm
what will merge without silently replacing newer work.

**Expected benefit:** Less lost progress and friction when changing devices.

**Effort and safeguards:** Medium. Validate imports and versions, preserve
existing data, and explain which personal quotations and records are included.
Do not upload anything automatically or present a file transfer as live sync.

**Evidence:** [Local-data behavior](../README.md#reading-controls-and-local-data)
and the separate reading, completion, annotation, and exam storage modules.

## Suggested delivery order

| Stage | Candidate scope | Reason |
| --- | --- | --- |
| First release | Goal-aware sessions, targeted repair routes, optional recall-before-reveal | Connect existing material with relatively little new content or UI |
| Next | Delayed retrieval, graduated labs, curated contrastive scenarios | Build retention and independent application |
| Supporting improvements | Precise bookmarks, Saved search, explicit backup/import | Reduce retrieval and cross-device friction |

This order is a recommendation, not authorization or a fixed implementation
sequence. Precise official-subsection bookmarking is also a reasonable bounded
early improvement. Agree the chosen scope and storage/content contracts before
implementation; do not implement every idea as one change.

## Evaluation

Use the following evidence to decide whether an implemented change helps:

- Success on fresh problems after a delay, separating first exposure and repeats.
- Independent lab completion and ability to explain a controlled failure.
- Time and assistance needed to identify the next useful activity.
- Whether a learner can explain why a plausible alternative is wrong.
- Mobile/tablet task completion, including native touch behavior where tested.

Do not substitute page views, time spent, badges, or completion counts for
learning. Do not invent a composite readiness percentage. Agree evaluation tasks
and success criteria before collecting results; collect only necessary data
with appropriate consent rather than adding telemetry by default.

## Deliberately deferred

Leaderboards, additional badges, mandatory accounts, and a general-purpose AI
tutor are not the first priority. Dependable offline availability is a possible
later enhancement, but local files or a successful static build alone do not
guarantee that hosted pages work offline.

Maintain the simple interface, official-source integrity, safe labs, transparent
feedback, and browser-data compatibility throughout any future implementation.
