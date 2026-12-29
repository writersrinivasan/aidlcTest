export type PhaseId = "inception" | "construction" | "operations";

export type Stage = {
  id: string;
  phase: PhaseId;
  name: string;
  short: string;
  doc: string;
  brief: string;
};

export const PHASES: { id: PhaseId; name: string; question: string; ritual: string; gate: string }[] = [
  { id: "inception", name: "Inception", question: "What are we building, and why?", ritual: "Mob elaboration", gate: "gate_inception" },
  { id: "construction", name: "Construction", question: "How do we build it, and does it work?", ritual: "Mob construction, in bolts", gate: "gate_construction" },
  { id: "operations", name: "Operations", question: "How do we run it safely?", ritual: "Deploy, observe, learn", gate: "gate_operations" },
];

export const STAGES: Stage[] = [
  { id: "workspace", phase: "inception", name: "Workspace detection", short: "New build or existing system?", doc: "inception/01-workspace.md", brief: "State whether this is greenfield or brownfield, the systems it must touch, and the main unknowns." },
  { id: "requirements", phase: "inception", name: "Requirements", short: "Intent becomes testable needs", doc: "inception/02-requirements.md", brief: "Write 5 functional and 4 non-functional requirements with IDs and measurable targets. End with 2 clarifying questions for the humans." },
  { id: "stories", phase: "inception", name: "User stories", short: "Who needs what, and why", doc: "inception/03-user-stories.md", brief: "Write 4 user stories with acceptance criteria, each naming the requirement IDs it covers." },
  { id: "planning", phase: "inception", name: "Workflow planning", short: "Which stages does this need?", doc: "inception/04-workflow-plan.md", brief: "Give a table of the remaining stages, whether each runs or is skipped, and the reason. Name the top 3 risks." },
  { id: "design", phase: "inception", name: "Application design", short: "Components and their contracts", doc: "inception/05-application-design.md", brief: "Describe the components, their responsibilities and contracts, and the data flow between them." },
  { id: "units", phase: "inception", name: "Units of work", short: "Split for parallel building", doc: "inception/06-units-of-work.md", brief: "Split the work into 3 or 4 loosely coupled units. For each: purpose, stories covered, dependencies, and its bolt (hours or days)." },
  { id: "functional", phase: "construction", name: "Functional design", short: "Business rules, in detail", doc: "construction/07-functional-design.md", brief: "Specify the domain model and the business rules, including thresholds and edge cases, in a table." },
  { id: "nfr", phase: "construction", name: "NFR design", short: "Latency, security, audit", doc: "construction/08-nfr-design.md", brief: "Map each non-functional requirement to a concrete design pattern and to how it will be verified." },
  { id: "infra", phase: "construction", name: "Infrastructure design", short: "Where each part runs", doc: "construction/09-infrastructure-design.md", brief: "Map logical components to cloud infrastructure, with failure behaviour for each one." },
  { id: "code", phase: "construction", name: "Code generation", short: "Plan first, then code", doc: "construction/10-code-generation.md", brief: "Give the code plan as a checklist, then one short TypeScript function for the core business rule." },
  { id: "test", phase: "construction", name: "Build and test", short: "Prove it against the stories", doc: "construction/11-build-and-test.md", brief: "Give a test plan as a table: test, story covered, expected result. Do not claim any test has been run." },
  { id: "deploy", phase: "operations", name: "Deployment", short: "Shadow first, then widen", doc: "operations/12-deployment.md", brief: "Write a staged rollout plan with entry criteria and a rollback trigger for each stage." },
  { id: "observe", phase: "operations", name: "Observability", short: "Watch, learn, feed back", doc: "operations/13-observability.md", brief: "List the metrics to watch, alert conditions, who responds, and how the findings become the next intent." },
];

export const DEFAULT_PROBLEM =
  "Mule accounts in instant payments. A customer is tricked into sending money to a stranger's account. It arrives in seconds, is split across several other accounts, and is withdrawn before anyone reviews an alert. Batch fraud checks run too late, and blanket holds punish honest customers. The bank needs to judge the receiving account before the money leaves, explain its reasoning, and keep a person in charge of every hold.";

export const MODELS = [
  { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B (default)" },
  { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B (fastest)" },
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
  { id: "qwen/qwen3.8-27b", label: "Qwen 3.8 27B" },
];
