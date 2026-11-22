import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, InlineAlert, Segmented, Status, TypeChip, TypeSwatch } from "../src/components/ui";

describe("Button", () => {
  it("keeps its label and blocks repeats while pending", () => {
    const html = renderToStaticMarkup(<Button pending>Review pack</Button>);
    expect(html).toContain("Review pack");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).not.toMatch(/\sdisabled=/);
  });

  it("is a type=button by default so it never submits a form by accident", () => {
    expect(renderToStaticMarkup(<Button>Not now</Button>)).toContain('type="button"');
  });

  it("takes a label override for its accessible name", () => {
    expect(renderToStaticMarkup(<Button label="Upload your CV" icon="upload" />)).toContain(
      'aria-label="Upload your CV"',
    );
  });
});

describe("Segmented", () => {
  it("names the group and marks only the selected option pressed", () => {
    const html = renderToStaticMarkup(
      <Segmented label="Mode" options={["Scan", "Assist"]} value="Assist" onChange={() => {}} />,
    );
    expect(html).toContain("<legend");
    expect(html).toContain(">Mode</legend>");
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(1);
  });
});

describe("Status", () => {
  it("always renders a glyph with its word", () => {
    const waiting = renderToStaticMarkup(<Status kind="waiting" />);
    expect(waiting).toContain("aria-hidden");
    expect(waiting).toContain("Ready for you");
    const soon = renderToStaticMarkup(<Status kind="closes-soon" />);
    expect(soon).toContain("<svg");
    expect(soon).not.toContain("text-fg-warn");
  });
});

describe("TypeChip and TypeSwatch", () => {
  it("names the type in text, with no family colour", () => {
    const chip = renderToStaticMarkup(<TypeChip kind="placement" />);
    expect(chip).toContain("Placement");
    expect(chip).not.toContain("bg-type-");
  });
  it("fades an older role's swatch", () => {
    expect(renderToStaticMarkup(<TypeSwatch kind="placement" fresh={false} />)).toContain(
      "bg-type-placement-faded",
    );
  });

  it("gives the swatch its type as an accessible name", () => {
    expect(renderToStaticMarkup(<TypeSwatch kind="spring-week" />)).toContain('aria-label="Spring week"');
  });
});

describe("InlineAlert", () => {
  it("announces failures and reports other tones politely", () => {
    expect(renderToStaticMarkup(<InlineAlert>Bad file</InlineAlert>)).toContain('role="alert"');
    expect(renderToStaticMarkup(<InlineAlert tone="ok">Saved</InlineAlert>)).toContain('role="status"');
  });
});
