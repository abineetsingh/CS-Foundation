(() => {
  "use strict";

  const courses = Array.isArray(window.CS_FOUNDATIONS_COURSES)
    ? window.CS_FOUNDATIONS_COURSES
    : [];
  if (!courses.length) return;

  const STORAGE_KEY = "cs-foundations-progress:v1";
  const VALID_STATES = new Set(["in-progress", "completed"]);
  let memoryProgress = { version: 1, courses: {} };

  function cloneProgress(progress) {
    return JSON.parse(JSON.stringify(progress));
  }

  function emptyProgress() {
    return { version: 1, courses: {} };
  }

  function readProgress() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return emptyProgress();
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object") return emptyProgress();
      return {
        version: 1,
        courses:
          parsed.courses && typeof parsed.courses === "object"
            ? parsed.courses
            : {},
      };
    } catch {
      return cloneProgress(memoryProgress);
    }
  }

  function writeProgress(progress) {
    memoryProgress = cloneProgress(progress);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // The in-memory copy keeps the current page functional when storage is
      // unavailable. Persistence resumes automatically when storage is usable.
    }
  }

  function lessonRecord(progress, courseId, lessonId) {
    const record = progress.courses?.[courseId]?.[lessonId];
    if (!record || !VALID_STATES.has(record.state)) return null;
    return record;
  }

  function lessonState(progress, courseId, lessonId) {
    return lessonRecord(progress, courseId, lessonId)?.state ?? "not-started";
  }

  function setLessonState(courseId, lessonId, state) {
    if (!VALID_STATES.has(state)) {
      throw new Error(`Unsupported lesson progress state: ${state}`);
    }
    const progress = readProgress();
    progress.courses[courseId] ??= {};
    progress.courses[courseId][lessonId] = {
      state,
      updatedAt: Date.now(),
    };
    writeProgress(progress);
    return progress;
  }

  function markInProgress(courseId, lessonId) {
    const progress = readProgress();
    if (lessonState(progress, courseId, lessonId) === "completed") {
      return progress;
    }
    return setLessonState(courseId, lessonId, "in-progress");
  }

  function resetLesson(courseId, lessonId) {
    const progress = readProgress();
    const courseProgress = progress.courses[courseId];
    if (!courseProgress) return progress;

    delete courseProgress[lessonId];
    if (!Object.keys(courseProgress).length) {
      delete progress.courses[courseId];
    }
    writeProgress(progress);
    return progress;
  }

  function resetCourse(courseId) {
    const progress = readProgress();
    delete progress.courses[courseId];
    writeProgress(progress);
    return progress;
  }

  function allLessons(course) {
    return course.phases.flatMap((phase) => phase.lessons);
  }

  function lessonAfter(course, lesson) {
    const lessons = allLessons(course);
    return lessons[lessons.indexOf(lesson) + 1] ?? null;
  }

  function lessonBefore(course, lesson) {
    const lessons = allLessons(course);
    const lessonIndex = lessons.indexOf(lesson);
    return lessonIndex > 0 ? lessons[lessonIndex - 1] : null;
  }

  function courseStats(progress, course) {
    const lessons = allLessons(course);
    const completed = lessons.filter(
      (lesson) =>
        lessonState(progress, course.id, lesson.id) === "completed",
    ).length;
    const inProgress = lessons.filter(
      (lesson) =>
        lessonState(progress, course.id, lesson.id) === "in-progress",
    ).length;
    return {
      completed,
      inProgress,
      percentage: lessons.length
        ? Math.round((completed / lessons.length) * 100)
        : 0,
      remaining: lessons.length - completed,
      total: lessons.length,
    };
  }

  function phaseStats(progress, course, phase) {
    const completed = phase.lessons.filter(
      (lesson) =>
        lessonState(progress, course.id, lesson.id) === "completed",
    ).length;
    return {
      completed,
      percentage: phase.lessons.length
        ? Math.round((completed / phase.lessons.length) * 100)
        : 0,
      total: phase.lessons.length,
    };
  }

  function recordTimestamp(record) {
    return Number(record?.updatedAt) || 0;
  }

  function continueForCourse(progress, course) {
    const lessons = allLessons(course);
    const activity = lessons
      .map((lesson) => ({
        lesson,
        record: lessonRecord(progress, course.id, lesson.id),
      }))
      .filter((item) => item.record)
      .sort((a, b) => recordTimestamp(b.record) - recordTimestamp(a.record));

    const active = activity.find(
      (item) => item.record.state === "in-progress",
    );
    if (active) {
      return { lesson: active.lesson, mode: "resume" };
    }

    const incomplete = (lesson) =>
      lessonState(progress, course.id, lesson.id) !== "completed";
    const latestCompleted = activity[0]?.lesson;
    if (latestCompleted) {
      const latestIndex = lessons.indexOf(latestCompleted);
      const nextIncomplete =
        lessons.slice(latestIndex + 1).find(incomplete) ??
        lessons.slice(0, latestIndex).find(incomplete);
      if (nextIncomplete) {
        return { lesson: nextIncomplete, mode: "continue" };
      }
      return { lesson: lessons[0], mode: "review" };
    }

    return { lesson: lessons.find(incomplete) ?? lessons[0], mode: "start" };
  }

  function continueAcrossCourses(progress) {
    const activity = [];
    for (const course of courses) {
      for (const lesson of allLessons(course)) {
        const record = lessonRecord(progress, course.id, lesson.id);
        if (record) activity.push({ course, lesson, record });
      }
    }
    activity.sort(
      (a, b) => recordTimestamp(b.record) - recordTimestamp(a.record),
    );
    const active = activity.find(
      (item) => item.record.state === "in-progress",
    );
    if (active) {
      return { ...active, mode: "resume" };
    }

    if (activity.length) {
      const course = activity[0].course;
      return { course, ...continueForCourse(progress, course) };
    }

    return {
      course: courses[0],
      lesson: allLessons(courses[0])[0],
      mode: "start",
    };
  }

  function element(tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function rootPrefix(pageKind) {
    if (pageKind === "lesson") return "../../";
    if (pageKind === "course") return "../";
    return "./";
  }

  function rootHref(target, pageKind) {
    return new URL(`${rootPrefix(pageKind)}${target}`, document.baseURI).href;
  }

  function detectPage() {
    const pathParts = decodeURIComponent(window.location.pathname)
      .split("/")
      .filter(Boolean);
    const filename = pathParts.at(-1) ?? "";
    const course = courses.find((item) =>
      pathParts.some(
        (part) => part.toLowerCase() === item.directory.toLowerCase(),
      ),
    );

    if (course && filename === "00-table_of_contents.html") {
      return { kind: "course", course };
    }

    if (course && pathParts.includes("lessons")) {
      const lessonId = filename.match(/^(\d{2})-/)?.[1];
      const lesson = allLessons(course).find((item) => item.id === lessonId);
      if (lesson) return { kind: "lesson", course, lesson };
    }

    return { kind: "index" };
  }

  function progressRing(label) {
    const ring = element("div", "cp-progress-ring");
    ring.setAttribute("role", "img");
    ring.setAttribute("aria-label", label);
    const value = element("span", "cp-progress-ring-value", "0%");
    ring.append(value);
    return {
      node: ring,
      update(percentage) {
        ring.style.setProperty("--cp-progress", `${percentage}%`);
        ring.setAttribute("aria-label", `${percentage}% complete`);
        value.textContent = `${percentage}%`;
      },
    };
  }

  function phaseBar(course) {
    const bar = element("div", "cp-phase-bar");
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", `${course.shortName} progress by phase`);
    const segments = course.phases.map((phase) => {
      const segment = element("span", "cp-phase-segment");
      segment.style.flexGrow = String(phase.lessons.length);
      segment.title = `${phase.title}: 0 of ${phase.lessons.length} complete`;
      const fill = element("span", "cp-phase-segment-fill");
      fill.style.width = "0%";
      segment.append(fill);
      bar.append(segment);
      return { fill, phase, segment };
    });

    return {
      node: bar,
      update(progress) {
        for (const item of segments) {
          const stats = phaseStats(progress, course, item.phase);
          item.fill.style.width = `${stats.percentage}%`;
          item.segment.title = `${item.phase.title}: ${stats.completed} of ${stats.total} complete`;
        }
      },
    };
  }

  function updateContinueCard(refs, course, candidate, pageKind) {
    const action = {
      continue: "Continue course →",
      resume: "Resume lesson →",
      review: "Review course →",
      start: "Start course →",
    }[candidate.mode];
    const context = {
      continue: "Next incomplete lesson",
      resume: "Latest activity",
      review: "Course complete",
      start: "Not started",
    }[candidate.mode];
    refs.title.textContent = candidate.lesson.title;
    refs.meta.textContent = `${course.shortName} · Lesson ${candidate.lesson.id} · ${context}`;
    refs.link.textContent = action;
    refs.link.href = rootHref(candidate.lesson.href, pageKind);
  }

  function createContinueCard() {
    const card = element("section", "cp-continue-card");
    card.append(element("span", "callout-label", "Continue learning"));
    const copy = document.createElement("p");
    const title = element("strong", "cp-continue-title");
    const meta = element("span", "cp-continue-meta muted");
    copy.append(title, document.createElement("br"), meta);
    const link = element("a", "cp-continue-link");
    card.append(copy, link);
    return { node: card, title, meta, link };
  }

  function createResetDialog({
    confirmLabel,
    copy,
    kicker,
    onConfirm,
    title,
    titleId,
  }) {
    const backdrop = element("div", "cp-modal-backdrop");
    backdrop.hidden = true;
    const modal = element("section", "cp-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", titleId);
    modal.append(element("span", "callout-label", kicker));
    const titleElement = element("h2");
    titleElement.append(title);
    titleElement.id = titleId;
    const copyElement = element("p");
    copyElement.append(copy);
    const confirm = element("button", "cp-modal-danger", confirmLabel);
    confirm.type = "button";
    const cancel = element("button", "cp-modal-cancel", "Cancel");
    cancel.type = "button";
    modal.append(titleElement, copyElement, confirm, cancel);
    backdrop.append(modal);
    document.body.append(backdrop);

    let opener = null;
    function close() {
      backdrop.hidden = true;
      opener?.focus();
    }
    function open(trigger) {
      opener = trigger;
      backdrop.hidden = false;
      confirm.focus();
    }

    cancel.addEventListener("click", close);
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) close();
    });
    document.addEventListener("keydown", (event) => {
      if (backdrop.hidden) return;
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [confirm, cancel];
      const currentIndex = focusable.indexOf(document.activeElement);
      const nextIndex = event.shiftKey
        ? (currentIndex - 1 + focusable.length) % focusable.length
        : (currentIndex + 1) % focusable.length;
      event.preventDefault();
      focusable[nextIndex].focus();
    });
    confirm.addEventListener("click", () => {
      backdrop.hidden = true;
      onConfirm();
    });
    return { open };
  }

  function createResetModal(course, onConfirm) {
    return createResetDialog({
      confirmLabel: `Reset ${course.shortName} progress`,
      copy: `This clears every started and completed ${course.shortName} lesson on this browser. This cannot be undone.`,
      kicker: "Reset course progress",
      onConfirm,
      title: `Reset ${course.shortName} progress?`,
      titleId: `cp-reset-${course.id}-title`,
    });
  }

  function createLessonResetModal(course, lesson, onConfirm) {
    const lessonName =
      document.querySelector("main h1")?.textContent?.trim() ?? lesson.title;
    function withLessonName(before, after) {
      const content = document.createDocumentFragment();
      content.append(before, element("em", "", lessonName), after);
      return content;
    }
    return createResetDialog({
      confirmLabel: "Reset lesson progress",
      copy: withLessonName(
        "This clears the progress of ",
        " and returns the user back to the table of contents where another lesson can be navigated to. How would you like to proceed?",
      ),
      kicker: "Reset lesson progress",
      onConfirm,
      title: `Reset ${lessonName}?`,
      titleId: `cp-reset-${course.id}-${lesson.id}-title`,
    });
  }

  function initializeIndexPage() {
    const main = document.querySelector("main");
    if (!main) return;
    main.classList.add("cp-index-main");

    const overall = element("section", "cp-overall-progress");
    const ring = progressRing("0% complete");
    const overallCopy = element("div", "cp-overall-copy");
    const overallCount = element("strong");
    const overallRemaining = element("p");
    overallCopy.append(overallCount, overallRemaining);
    overall.append(ring.node, overallCopy);

    const globalContinue = createContinueCard();
    const courseList = element("section", "cp-course-card-list");
    const browserNote = element(
      "p",
      "cp-browser-note",
      window.location.protocol === "file:"
        ? "For reliable progress across pages, serve this folder on localhost or GitHub Pages."
        : "Progress is stored separately in each visitor’s browser.",
    );

    const lede = main.querySelector(".lede");
    const courseHeading = element("h2", "", "All Courses");
    if (lede) {
      lede.after(overall, globalContinue.node, courseHeading, courseList);
    } else {
      main.append(overall, globalContinue.node, courseHeading, courseList);
    }
    const authorship = main.querySelector(".cp-site-authorship");
    if (authorship) {
      main.append(browserNote, authorship);
    } else {
      main.append(browserNote);
    }

    function render() {
      const progress = readProgress();
      const stats = courses.reduce(
        (total, course) => {
          const courseSummary = courseStats(progress, course);
          total.completed += courseSummary.completed;
          total.total += courseSummary.total;
          return total;
        },
        { completed: 0, total: 0 },
      );
      const percentage = stats.total
        ? Math.round((stats.completed / stats.total) * 100)
        : 0;
      ring.update(percentage);
      overallCount.textContent = `${stats.completed} / ${stats.total} lessons complete`;
      overallRemaining.textContent = `${stats.total - stats.completed} remaining across ${courses.length} courses`;

      const candidate = continueAcrossCourses(progress);
      updateContinueCard(
        globalContinue,
        candidate.course,
        candidate,
        "index",
      );

      courseList.replaceChildren();
      for (const course of courses) {
        const statsForCourse = courseStats(progress, course);
        const card = element("a", "cp-course-card");
        card.href = rootHref(course.tocHref, "index");
        const head = element("div", "cp-course-card-head");
        head.append(
          element("span", "cp-course-card-name", course.name),
          element(
            "span",
            "cp-course-card-count",
            `${statsForCourse.completed} / ${statsForCourse.total}`,
          ),
        );
        const bar = phaseBar(course);
        bar.update(progress);
        const meta = element("div", "cp-course-card-meta");
        meta.append(
          element(
            "span",
            "",
            `${course.phases.length} phase${course.phases.length === 1 ? "" : "s"}`,
          ),
          element("span", "", "Open course →"),
        );
        card.append(head, bar.node, meta);
        courseList.append(card);
      }
    }

    render();
    window.addEventListener("storage", render);
  }

  function initializeCoursePage(course) {
    const main = document.querySelector("main");
    const bookToc = main?.querySelector(".book-toc");
    if (!main || !bookToc) return;

    const dashboard = element("section", "cp-course-progress");
    dashboard.append(element("span", "callout-label", "Your progress"));
    const summary = element("div", "cp-course-summary");
    const ring = progressRing("0% complete");
    const summaryCopy = element("div", "cp-course-summary-copy");
    const count = element("strong");
    const remaining = element("p");
    summaryCopy.append(count, remaining);
    summary.append(ring.node, summaryCopy);
    const continueCard = createContinueCard();
    const bar = phaseBar(course);
    const barLabel = element(
      "p",
      "cp-phase-bar-label",
      "Progress by course phase",
    );
    dashboard.append(
      summary,
      continueCard.node,
      bar.node,
      barLabel,
    );
    bookToc.before(dashboard);

    const lessonRows = new Map();
    for (const anchor of bookToc.querySelectorAll('a[href^="lessons/"]')) {
      const lessonId = anchor
        .getAttribute("href")
        ?.split("/")
        .at(-1)
        ?.match(/^(\d{2})-/)?.[1];
      if (!lessonId) continue;
      anchor.classList.add("cp-lesson-row");
      const bubble = element("span", "cp-progress-bubble");
      bubble.setAttribute("aria-hidden", "true");
      const statusText = element("span", "cp-sr-only");
      anchor.append(bubble, statusText);
      lessonRows.set(lessonId, { bubble, statusText });
    }

    const resetArea = element("section", "cp-course-reset");
    const allCoursesLink = element(
      "a",
      "cp-course-return-button",
      "Return to All Courses",
    );
    allCoursesLink.href = rootHref("all_courses_index.html", "course");
    const resetButton = element(
      "button",
      "cp-reset-link cp-course-reset-button",
      "Reset Course Lessons",
    );
    resetButton.type = "button";
    resetArea.append(allCoursesLink, resetButton);
    bookToc.after(resetArea);

    const modal = createResetModal(course, () => {
      resetCourse(course.id);
      render(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    resetButton.addEventListener("click", () => modal.open(resetButton));

    function render(showSuccess = false) {
      const existingSuccess = main.querySelector(".cp-reset-success");
      existingSuccess?.remove();
      if (showSuccess) {
        const success = element(
          "div",
          "cp-reset-success",
          `${course.shortName} course lessons were reset on this browser.`,
        );
        success.setAttribute("role", "status");
        success.tabIndex = -1;
        dashboard.before(success);
        success.focus();
      }

      const progress = readProgress();
      const stats = courseStats(progress, course);
      ring.update(stats.percentage);
      count.textContent = `${stats.completed} of ${stats.total} lessons complete`;
      remaining.textContent = `${stats.remaining} remaining across ${course.phases.length} phases, ${stats.inProgress} in progress.`;
      bar.update(progress);
      updateContinueCard(
        continueCard,
        course,
        continueForCourse(progress, course),
        "course",
      );

      for (const lesson of allLessons(course)) {
        const row = lessonRows.get(lesson.id);
        if (!row) continue;
        const state = lessonState(progress, course.id, lesson.id);
        row.bubble.dataset.state = state;
        row.statusText.textContent = ` — ${state.replace("-", " ")}`;
      }
    }

    render();
    window.addEventListener("storage", () => render());
  }

  function initializeLessonPage(course, lesson) {
    const main = document.querySelector("main");
    const footer = main?.querySelector(".lesson-footer");
    if (!main || !footer) return;

    const previousLesson = lessonBefore(course, lesson);
    const nextLesson = lessonAfter(course, lesson);
    markInProgress(course.id, lesson.id);

    const utility = element("nav", "cp-lesson-utility");
    utility.setAttribute("aria-label", "Lesson progress controls");
    const courseLink = element(
      "a",
      "",
      `← ${course.name}`,
    );
    courseLink.href = rootHref(course.tocHref, "lesson");
    const resetButton = element("button", "cp-reset-link", "Reset lesson");
    resetButton.type = "button";
    utility.append(courseLink);
    main.prepend(utility);

    const kicker = [...main.children].find((child) =>
      child.classList?.contains("kicker"),
    );
    const headingRow = element("div", "cp-lesson-heading-row");
    const statusArea = element("div", "cp-lesson-status");
    const statePill = element("span", "cp-lesson-state");
    const nextLink = element(
      "a",
      "cp-next-lesson-link",
      nextLesson ? "Next lesson" : "Course overview",
    );
    nextLink.href = rootHref(
      nextLesson?.href ?? course.tocHref,
      "lesson",
    );
    if (nextLesson) {
      nextLink.rel = "next";
      nextLink.setAttribute(
        "aria-label",
        `Next lesson: Lesson ${nextLesson.id}, ${nextLesson.title}`,
      );
    }
    const statusLinks = element("div", "cp-lesson-utility-actions");
    const statusSeparator = element("span", "", "·");
    statusSeparator.setAttribute("aria-hidden", "true");
    statusLinks.append(resetButton, statusSeparator, nextLink);
    utility.append(statusLinks);
    statusArea.append(statePill);
    if (kicker) {
      kicker.before(headingRow);
      headingRow.append(kicker, statusArea);
    } else {
      utility.after(headingRow);
      headingRow.append(statusArea);
    }

    const navigationGrid = element("nav", "cp-lesson-nav-grid");
    navigationGrid.setAttribute("aria-label", "Lesson navigation");
    let previousControl;
    if (previousLesson) {
      previousControl = element(
        "a",
        "cp-lesson-nav-button",
        `← ${previousLesson.id} ${previousLesson.title}`,
      );
      previousControl.href = rootHref(previousLesson.href, "lesson");
      previousControl.rel = "prev";
    } else {
      previousControl = element(
        "span",
        "cp-lesson-nav-button is-disabled",
        "Course start",
      );
    }

    const contentsControl = element(
      "a",
      "cp-lesson-nav-button",
      "Table of contents",
    );
    contentsControl.href = rootHref(course.tocHref, "lesson");

    const nextControl = element(
      "a",
      "cp-lesson-nav-button",
      nextLesson
        ? `${nextLesson.id} ${nextLesson.title} →`
        : "Course complete",
    );
    nextControl.href = rootHref(
      nextLesson?.href ?? course.tocHref,
      "lesson",
    );
    if (nextLesson) nextControl.rel = "next";

    navigationGrid.append(
      previousControl,
      contentsControl,
      nextControl,
    );
    footer.querySelector(".lesson-nav")?.remove();

    const completion = element("section", "cp-completion-card");
    completion.append(
      element("span", "callout-label", `End of lesson ${lesson.id}`),
      element(
        "h2",
        "",
        "Finished the explanation, quiz, and practice?",
      ),
    );
    const completeButton = element(
      "button",
      "cp-complete-button",
      "Mark lesson complete",
    );
    completeButton.type = "button";
    const completionNote = element(
      "p",
      "cp-completion-note",
      "You can undo this anytime.",
    );
    completion.append(completeButton, completionNote, navigationGrid);
    footer.before(completion);

    const modal = createLessonResetModal(course, lesson, () => {
      resetLesson(course.id, lesson.id);
      window.location.assign(rootHref(course.tocHref, "lesson"));
    });
    resetButton.addEventListener("click", () => modal.open(resetButton));

    function render() {
      const progress = readProgress();
      const state = lessonState(progress, course.id, lesson.id);
      const completed = state === "completed";
      statePill.dataset.state = state;
      statePill.textContent = completed ? "Completed" : "In progress";
      completeButton.dataset.completed = String(completed);
      completeButton.textContent = completed
        ? "✓ Completed"
        : "Mark lesson complete";
      completeButton.setAttribute(
        "aria-pressed",
        completed ? "true" : "false",
      );
      completionNote.textContent = completed
        ? "Click again to mark this lesson in progress."
        : "You can undo this anytime.";
    }

    completeButton.addEventListener("click", () => {
      const progress = readProgress();
      const completed =
        lessonState(progress, course.id, lesson.id) === "completed";
      setLessonState(
        course.id,
        lesson.id,
        completed ? "in-progress" : "completed",
      );
      render();
    });

    const quiz = document.getElementById("quiz");
    quiz?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest("button")) return;
      markInProgress(course.id, lesson.id);
      render();
    });

    render();
    window.addEventListener("storage", render);
  }

  const page = detectPage();
  if (page.kind === "lesson") {
    initializeLessonPage(page.course, page.lesson);
  } else if (page.kind === "course") {
    initializeCoursePage(page.course);
  } else {
    initializeIndexPage();
  }

  window.CSFoundationsProgress = Object.freeze({
    read: readProgress,
    resetCourse,
    resetLesson,
    setLessonState,
    storageKey: STORAGE_KEY,
  });
})();
