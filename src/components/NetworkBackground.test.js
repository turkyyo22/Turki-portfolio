import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Network, networkOptions } from "./NetworkBackground";

describe("Network", () => {
  it("is out of the page's flow from the first render, before the dots are loaded", () => {
    // The library adds its canvas as a normal element and pins it later. Without this
    // layer around it, the canvas pushes the whole page down for a moment.
    const html = renderToStaticMarkup(createElement(Network, { options: networkOptions("#00E5FF") }));
    const [, classes] = html.match(/^<div[^>]* class="([^"]*)"/);
    expect(classes.split(" ")).toEqual(expect.arrayContaining(["fixed", "inset-0", "pointer-events-none"]));
  });
});
