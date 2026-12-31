import contracts from "./node-contracts.json";
import type { DiagramNode, NodeContract } from "./diagram-node-overlay";

const byAsset: Record<string, Record<string, NodeContract>> = contracts;

// Select only the current diagram on the server. Do not ship the entire
// handbook catalog to the browser or infer graph edges from prose.
export function withNodeContracts(assetId: string, nodes: DiagramNode[]): DiagramNode[] {
  const entries = byAsset[assetId];
  return nodes.map(node => ({ ...node, contract: entries?.[node.id] }));
}
