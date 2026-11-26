"use strict";
(() => {
  // src/main.ts
  var DATA_KEY = "pixel-shader.config";
  var SCALE = { horizontal: "SCALE", vertical: "SCALE" };
  figma.showUI(__html__, { width: 430, height: 760, title: "Pixel Shader", themeColors: false });
  var send = (m) => figma.ui.postMessage(m);
  var rgb = (hex) => ({
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255
  });
  function saveConfig(node, config) {
    node.setPluginData(DATA_KEY, JSON.stringify(config));
  }
  function loadConfig(node) {
    const raw = node.getPluginData(DATA_KEY);
    return raw || void 0;
  }
  var info = (n) => ({ id: n.id, name: n.name, w: Math.round(n.width), h: Math.round(n.height) });
  function selectionInfo() {
    const [n, extra] = figma.currentPage.selection;
    if (!n || extra) return { kind: "none" };
    const config = loadConfig(n);
    return config ? { kind: "shader", target: info(n), config } : { kind: "target", target: info(n) };
  }
  async function nodeById(id) {
    const n = id ? await figma.getNodeByIdAsync(id) : null;
    if (!n || !("width" in n) || n.removed) throw new Error("The selected layer is gone. Select it again.");
    return n;
  }
  function reveal(node) {
    figma.currentPage.selection = [node];
    figma.viewport.scrollAndZoomIntoView([node]);
  }
  async function exportSelection(targetId, maxDim) {
    const n = await nodeById(targetId);
    const longest = Math.max(n.width, n.height);
    const scale = longest > maxDim ? maxDim / longest : 1;
    const png = await n.exportAsync({
      format: "PNG",
      constraint: { type: "SCALE", value: Math.max(0.1, scale) }
    });
    send({ type: "source-image", id: n.id, name: n.name, width: Math.round(n.width), height: Math.round(n.height), png });
  }
  async function onPlaceImage(m) {
    const image = figma.createImage(m.png);
    const fill = { type: "IMAGE", imageHash: image.hash, scaleMode: "FILL" };
    if ((m.mode === "update" || m.mode === "replace") && m.targetId) {
      const target = await nodeById(m.targetId);
      if ("fills" in target && target.type !== "SECTION") {
        target.fills = [fill];
        saveConfig(target, m.config);
        reveal(target);
        return send({ type: "done", message: `Applied Pixel Shader to ${target.name}` });
      }
    }
    const rect = figma.createRectangle();
    rect.name = m.name || "Pixel Shader";
    rect.resize(Math.max(1, m.width), Math.max(1, m.height));
    rect.fills = [fill];
    rect.exportSettings = [
      { format: "PNG", suffix: "", constraint: { type: "SCALE", value: 1 }, contentsOnly: true },
      { format: "PNG", suffix: "@2x", constraint: { type: "SCALE", value: 2 }, contentsOnly: true }
    ];
    if (m.targetId) {
      try {
        const target = await nodeById(m.targetId);
        if (target.parent && target.parent.type !== "DOCUMENT") {
          target.parent.appendChild(rect);
          rect.x = target.x + target.width + 40;
          rect.y = target.y;
        } else {
          figma.currentPage.appendChild(rect);
          rect.x = Math.round(figma.viewport.center.x - m.width / 2);
          rect.y = Math.round(figma.viewport.center.y - m.height / 2);
        }
      } catch (e) {
        figma.currentPage.appendChild(rect);
        rect.x = Math.round(figma.viewport.center.x - m.width / 2);
        rect.y = Math.round(figma.viewport.center.y - m.height / 2);
      }
    } else {
      figma.currentPage.appendChild(rect);
      rect.x = Math.round(figma.viewport.center.x - m.width / 2);
      rect.y = Math.round(figma.viewport.center.y - m.height / 2);
    }
    saveConfig(rect, m.config);
    reveal(rect);
    send({ type: "done", message: `Placed ${rect.name} (${m.width}\xD7${m.height})` });
  }
  async function onPlaceVector(m) {
    const frame = figma.createFrame();
    frame.name = m.name || "Pixel Shader (Vector)";
    frame.resize(Math.max(1, m.width), Math.max(1, m.height));
    frame.clipsContent = true;
    frame.fills = m.bgHex ? [{ type: "SOLID", color: rgb(m.bgHex) }] : [];
    frame.exportSettings = [
      { format: "PNG", suffix: "@2x", constraint: { type: "SCALE", value: 2 }, contentsOnly: true },
      { format: "SVG", suffix: "", contentsOnly: true }
    ];
    if (m.targetId) {
      try {
        const target = await nodeById(m.targetId);
        if (target.parent && target.parent.type !== "DOCUMENT") {
          target.parent.appendChild(frame);
          frame.x = target.x + target.width + 40;
          frame.y = target.y;
        } else {
          figma.currentPage.appendChild(frame);
          frame.x = Math.round(figma.viewport.center.x - m.width / 2);
          frame.y = Math.round(figma.viewport.center.y - m.height / 2);
        }
      } catch (e) {
        figma.currentPage.appendChild(frame);
        frame.x = Math.round(figma.viewport.center.x - m.width / 2);
        frame.y = Math.round(figma.viewport.center.y - m.height / 2);
      }
    } else {
      figma.currentPage.appendChild(frame);
      frame.x = Math.round(figma.viewport.center.x - m.width / 2);
      frame.y = Math.round(figma.viewport.center.y - m.height / 2);
    }
    const nodes = [];
    for (const r of m.rects) {
      const node = figma.createRectangle();
      node.x = r.x;
      node.y = r.y;
      node.resize(Math.max(0.5, r.w), Math.max(0.5, r.h));
      node.fills = [{ type: "SOLID", color: rgb(r.hex), opacity: r.opacity }];
      node.constraints = SCALE;
      frame.appendChild(node);
      nodes.push(node);
    }
    if (nodes.length > 0) figma.group(nodes, frame).name = "Pixels";
    saveConfig(frame, m.config);
    reveal(frame);
    send({ type: "done", message: `Placed ${nodes.length} vector pixels in ${frame.name}` });
  }
  var guard = (fn) => fn().catch((e) => send({ type: "error", message: e instanceof Error ? e.message : String(e) }));
  figma.ui.onmessage = (m) => guard(async () => {
    switch (m.type) {
      case "ready": {
        const draft = await figma.clientStorage.getAsync("pixel-shader.draft");
        send({ type: "init", ...typeof draft === "string" ? { draft } : {} });
        send({ type: "selection", info: selectionInfo() });
        return;
      }
      case "request-selection-image":
        return exportSelection(m.targetId, m.maxDim);
      case "place-image":
        return onPlaceImage(m);
      case "place-vector":
        return onPlaceVector(m);
      case "save-draft":
        return figma.clientStorage.setAsync("pixel-shader.draft", m.config);
      case "notify":
        figma.notify(m.message);
        return;
    }
  });
  figma.on("selectionchange", () => {
    send({ type: "selection", info: selectionInfo() });
  });
})();
