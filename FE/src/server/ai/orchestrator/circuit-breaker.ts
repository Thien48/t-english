import "server-only";
import { isTransient, type AiErrorKind } from "../provider";

/** One probe is admitted after the cooling period, including under concurrent workers. */
export class CircuitBreaker {
  private failures = 0;
  private openedAt: number | null = null;
  private probing = false;

  constructor(private readonly now: () => number, private readonly coolMs = 30_000) {}

  get state(): "closed" | "open" | "half-open" {
    if (this.openedAt === null) return "closed";
    return this.now() - this.openedAt >= this.coolMs ? "half-open" : "open";
  }

  enter(): boolean {
    if (this.state === "closed") return true;
    if (this.state === "open" || this.probing) return false;
    this.probing = true;
    return true;
  }

  success(): void { this.failures = 0; this.openedAt = null; this.probing = false; }

  failure(kind: AiErrorKind): void {
    if (this.probing) {
      this.probing = false;
      if (isTransient(kind)) this.openedAt = this.now();
      else { this.openedAt = null; this.failures = 0; }
      return;
    }
    if (!isTransient(kind)) { this.failures = 0; return; }
    this.failures += 1;
    if (this.failures >= 3) this.openedAt = this.now();
  }
}
