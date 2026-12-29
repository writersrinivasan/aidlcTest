import type { NextConfig } from "next";

const config: NextConfig = {
  // Loaded by Node directly: langsmith has optional imports that cannot be bundled.
  serverExternalPackages: ["@langchain/langgraph", "@langchain/core", "@langchain/groq", "langsmith"],
  // The replay mode reads the prepared artifacts from disk at request time.
  outputFileTracingIncludes: { "/api/pipeline": ["./aidlc-docs/**/*.md"] },
};
export default config;
