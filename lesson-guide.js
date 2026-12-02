"use strict";
const LessonGuide = (() => {
  function install(config) {
    const main = document.querySelector("#main");
    main.classList.add("lesson-active");
    main.querySelector(".page-head p").textContent = config.question;
    main.querySelector(".notes-grid")?.remove();
    main.querySelector(".lesson-actions")?.remove();
    main.querySelector("#lesson-feedback")?.remove();
    const actions = document.createElement("section");
    actions.className = "lesson-actions";
    actions.setAttribute("aria-label", "操作与比较");
    const instruction = document.createElement("p");
    instruction.textContent = config.instruction;
    actions.append(instruction);
    const buttons = document.createElement("div");
    buttons.className = "lesson-presets";
    for (const preset of config.presets || []) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button lesson-preset";
      button.textContent = preset.label;
      button.onclick = () => {
        for (const [id, value] of preset.values || []) {
          const control = document.getElementById(id);
          control.value = String(value);
          control.dispatchEvent(
            new Event(control.tagName === "SELECT" ? "change" : "input", {
              bubbles: true,
            }),
          );
        }
        if (preset.run) preset.run();
        if (preset.click) document.getElementById(preset.click).click();
        if (typeof saveControls === "function") saveControls();
      };
      buttons.append(button);
    }
    actions.append(buttons);
    main.querySelector(".plot-heading").before(actions);
    const feedback = document.createElement("p");
    feedback.id = "lesson-feedback";
    feedback.className = "lesson-feedback";
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    feedback.hidden = true;
    main.querySelector("#plot-caption").after(feedback);
  }
  function say(text) {
    const feedback = document.querySelector("#lesson-feedback");
    if (feedback) {
      feedback.textContent = text;
      feedback.hidden = !text;
      const detail = document.querySelector("#metric-detail");
      if (detail) detail.hidden = detail.textContent === text;
    }
  }
  return { install, say };
})();
