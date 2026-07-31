/* Immediate-feedback quiz. Options are shuffled so position never leaks truth. */
function renderQuiz(containerId, questions) {
  const root = document.getElementById(containerId);
  root.classList.add("quiz");
  let answered = 0;
  let correct = 0;
  const score = document.createElement("p");
  score.className = "quiz-score";
  score.textContent = "0 of " + questions.length + " answered.";

  questions.forEach(function (question, questionIndex) {
    const box = document.createElement("div");
    box.className = "quiz-q";
    const number = document.createElement("div");
    number.className = "q-num";
    number.textContent = "Question " + (questionIndex + 1) + " of " + questions.length;
    box.appendChild(number);

    const prompt = document.createElement("p");
    prompt.textContent = question.prompt;
    box.appendChild(prompt);

    const choices = question.options.map(function (text, index) {
      return { text: text, correct: index === question.answer };
    });
    for (let index = choices.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      const temporary = choices[index];
      choices[index] = choices[swap];
      choices[swap] = temporary;
    }

    const buttons = document.createElement("div");
    buttons.className = "quiz-options";
    const feedback = document.createElement("div");
    feedback.className = "quiz-feedback";

    choices.forEach(function (choice) {
      const button = document.createElement("button");
      button.textContent = choice.text;
      button.addEventListener("click", function () {
        Array.prototype.forEach.call(buttons.children, function (candidate, index) {
          candidate.disabled = true;
          if (choices[index].correct) candidate.classList.add("correct");
        });
        if (!choice.correct) button.classList.add("incorrect");
        const verdict = document.createElement("span");
        verdict.className = "verdict " + (choice.correct ? "good" : "bad");
        verdict.textContent = choice.correct ? "Correct. " : "Not quite. ";
        feedback.appendChild(verdict);
        feedback.appendChild(document.createTextNode(question.explain));
        feedback.classList.add("shown");
        answered += 1;
        if (choice.correct) correct += 1;
        score.textContent = answered === questions.length
          ? "Done: " + correct + " of " + questions.length + " correct."
          : answered + " of " + questions.length + " answered.";
      });
      buttons.appendChild(button);
    });

    box.appendChild(buttons);
    box.appendChild(feedback);
    root.appendChild(box);
  });
  root.appendChild(score);
}
