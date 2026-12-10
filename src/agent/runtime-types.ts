// Types for the parts of the agentic-web browser runtime (public/runtime/) that PassMark's
// agent files use. The runtime itself is plain JavaScript from cognizant-ai-labs/agentic-web.

export type ActionEffect = "read" | "write" | "irreversible";

/** One site action, as passed to the runtime's registry. */
export interface ActionDefinition<Args> {
  name: string;
  description: string;
  effect: ActionEffect;
  inputSchema: Record<string, unknown>;
  /** "bridge" for reads shared with other sites through the action bridge. */
  availability?: "bridge";
  /** Origins allowed to call a bridge action; ["*"] for every site. */
  callerOrigins?: string[];
  execute: (args: Args) => unknown;
}

/** The registry facade the runtime passes to a module's registerActions(). */
export interface ActionRegistry {
  register<Args>(definition: ActionDefinition<Args>): void;
}

/** An action waiting for the visitor's confirmation. */
export interface PendingAction {
  action: string;
  origin: string;
  effect: ActionEffect;
  arguments: Record<string, unknown>;
}

/** The decision the runtime's consent card returns. */
export type ConsentDecision = "allow" | "always" | "decline" | undefined;

/** The runtime engine returned by boot(). */
export interface Engine {
  onActionConfirm: (items: PendingAction[]) => Promise<boolean>;
  onConsent: (info: unknown) => Promise<ConsentDecision>;
  mockLLM?: boolean;
  byokKey?: string;
}

/** public/runtime/index.js */
export interface RuntimeModule {
  boot(
    selector: string,
    options: { originUrl: string; sandboxWorkerUrl: string },
  ): Promise<{ engine: Engine }>;
}
