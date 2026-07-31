/* Reusable step-through data-system reasoning widget. */
function renderDataFlow(containerId, config) {
  const root = document.getElementById(containerId);
  root.classList.add("dbviz");
  const stage = document.createElement("div");
  stage.className = "dbviz-stage";
  config.nodes.forEach(function (node) {
    const item = document.createElement("div");
    item.className = "dbviz-node";
    item.dataset.node = node.id;
    const title = document.createElement("strong");
    title.textContent = node.label;
    const detail = document.createElement("small");
    detail.textContent = node.detail;
    item.appendChild(title);
    item.appendChild(detail);
    stage.appendChild(item);
  });
  root.appendChild(stage);

  const caption = document.createElement("p");
  caption.className = "dbviz-caption";
  root.appendChild(caption);
  const controls = document.createElement("div");
  controls.className = "dbviz-controls";
  const back = document.createElement("button");
  back.textContent = "← Back";
  const progress = document.createElement("span");
  progress.className = "dbviz-progress";
  const next = document.createElement("button");
  next.textContent = "Next →";
  controls.appendChild(back);
  controls.appendChild(progress);
  controls.appendChild(next);
  root.appendChild(controls);

  let index = 0;
  function draw() {
    const step = config.steps[index];
    Array.prototype.forEach.call(stage.children, function (node) {
      node.classList.toggle("active", node.dataset.node === step.at);
      node.classList.toggle("risk", node.dataset.node === step.risk);
    });
    caption.textContent = step.caption;
    progress.textContent = "Step " + (index + 1) + " of " + config.steps.length;
    back.disabled = index === 0;
    next.disabled = index === config.steps.length - 1;
  }
  back.addEventListener("click", function () {
    if (index > 0) { index -= 1; draw(); }
  });
  next.addEventListener("click", function () {
    if (index < config.steps.length - 1) { index += 1; draw(); }
  });
  draw();
}
