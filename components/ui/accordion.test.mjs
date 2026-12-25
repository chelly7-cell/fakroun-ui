import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  pretendToBeVisual: true,
  url: "http://localhost",
});

for (const [name, value] of Object.entries({
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
  HTMLElement: dom.window.HTMLElement,
  Node: dom.window.Node,
  IS_REACT_ACT_ENVIRONMENT: true,
})) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value,
    writable: true,
  });
}

const React = await import("react");
const { createRoot } = await import("react-dom/client");
const { Accordion } = await import("./accordion.tsx");
const roots = [];

async function renderAccordion(props) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await React.act(async () => {
    root.render(React.createElement(Accordion, props));
  });
  return container;
}

afterEach(async () => {
  await React.act(async () => {
    for (const root of roots.splice(0)) root.unmount();
  });
  document.body.replaceChildren();
});

test("associates each trigger and content region with unique IDs", async () => {
  const container = await renderAccordion({
    defaultValue: "first",
    items: [
      { value: "first", title: "First", content: "First panel" },
      { value: "second", title: "Second", content: "Second panel" },
      { value: "third", title: "Third", content: "Third panel" },
    ],
  });
  const triggers = [...container.querySelectorAll(".fui-accordion-trigger")];
  const regions = [...container.querySelectorAll('[role="region"]')];

  assert.equal(triggers.length, 3);
  assert.equal(regions.length, 3);
  assert.equal(new Set([...triggers, ...regions].map((element) => element.id)).size, 6);

  for (const trigger of triggers) {
    const regionId = trigger.getAttribute("aria-controls");
    assert.ok(regionId);
    const region = document.getElementById(regionId);
    assert.ok(region && container.contains(region));
    assert.equal(region.getAttribute("aria-labelledby"), trigger.id);
  }

  for (const region of regions) {
    const triggerId = region.getAttribute("aria-labelledby");
    assert.ok(triggerId);
    const trigger = document.getElementById(triggerId);
    assert.ok(trigger && container.contains(trigger));
    assert.equal(trigger.getAttribute("aria-controls"), region.id);
  }

  assert.equal(triggers[0].getAttribute("aria-expanded"), "true");
  assert.equal(regions[0].getAttribute("aria-hidden"), "false");
});

test("moves focus with arrow, Home, and End keys while skipping disabled items", async () => {
  const container = await renderAccordion({
    items: [
      { value: "first", title: "First", content: "First panel" },
      { value: "disabled", title: "Disabled", content: "Disabled panel", disabled: true },
      { value: "second", title: "Second", content: "Second panel" },
      { value: "third", title: "Third", content: "Third panel" },
    ],
  });
  const triggers = [...container.querySelectorAll(".fui-accordion-trigger")];

  const press = async (index, key) => {
    await React.act(async () => {
      triggers[index].dispatchEvent(
        new dom.window.KeyboardEvent("keydown", {
          key,
          bubbles: true,
          cancelable: true,
        })
      );
    });
  };
  const assertFocus = (index) => {
    assert.equal(document.activeElement?.id, triggers[index].id);
  };

  triggers[0].focus();
  await press(0, "ArrowDown");
  assertFocus(2);

  await press(2, "ArrowDown");
  assertFocus(3);

  await press(3, "ArrowDown");
  assertFocus(0);

  await press(0, "ArrowUp");
  assertFocus(3);

  await press(2, "Home");
  assertFocus(0);

  await press(0, "End");
  assertFocus(3);
});
