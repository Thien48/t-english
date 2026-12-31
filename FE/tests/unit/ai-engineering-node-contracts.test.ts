import { describe, expect, it } from "vitest";
import hotspots from "@/features/ai-engineering/diagram-hotspots.json";
import contracts from "@/features/ai-engineering/node-contracts.json";
import stopNodes from "@/features/ai-engineering/harness-stop-hotspots.json";
import { withNodeContracts } from "@/features/ai-engineering/node-contracts";

describe("Archify teaching contracts", () => {
  it("covers every exported node, including module graphs and stop policy", () => {
    expect(Object.keys(contracts).sort()).toEqual(Object.keys(hotspots).sort());
    let count = 0;
    for (const [asset, nodes] of Object.entries(hotspots)) {
      const mapped = withNodeContracts(asset, nodes);
      expect(Object.keys(contracts[asset as keyof typeof contracts]).sort()).toEqual(nodes.map(n => n.id).sort());
      for (const node of mapped) {
        expect(node.contract, asset + "/" + node.id).toBeDefined();
        const fields = Object.values(node.contract!);
        expect(fields.every(text => text.length > 15 && text.endsWith("."))).toBe(true);
        expect(new Set(fields).size).toBe(3);
        expect(fields.join(" ")).not.toMatch(/TODO|placeholder|\uFFFD|;/u);
        count++;
      }
    }
    expect(count).toBe(533);
    expect(withNodeContracts("H01-stop", stopNodes).every(n => n.contract)).toBe(true);
  });
  it("explains actual Agent execution and completion, not merely linked labels", () => {
    expect(contracts.A01.gate.input).toContain("actor");
    expect(contracts.A01.gate.activation).toContain("trước khi executor");
    expect(contracts.A01.ctrl.activation).toContain("còn budget");
    expect(contracts.A01.incomplete.output).toContain("chưa hoàn thành");
    expect(contracts["topic-G8-01"].n31.output).toContain("checkpoint");
    expect(contracts["topic-00-01"].n20.input).toContain("Q/K/V");
    expect(contracts["A08-regression"].newtrace.output).toContain("baseline trace ID");
    expect(contracts["A08-regression"].evalgate.output).toContain("Pass, Fail hoặc Incomplete");
  });
});
