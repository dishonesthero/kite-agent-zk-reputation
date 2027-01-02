import { ProofGenerator, ZKReputationPayload } from "./proof-generator";

/**
 * Client-side helper for preparing zero-knowledge reputation payloads
 * submitted on Kite Chain.
 *
 * Wraps a {@link ProofGenerator} instance that handles score range
 * validation and deterministic nullifier derivation. The client is
 * intentionally stateless beyond the generator reference, so a single
 * instance can be reused across multiple agent attestations.
 */
export class KiteAgentZKReputationClient {
  /** Underlying proof generator used for validation and nullifier derivation. */
  public readonly generator: ProofGenerator;

  /**
   * Creates a new client with a fresh {@link ProofGenerator}.
   */
  constructor() {
    this.generator = new ProofGenerator();
  }

  /**
   * Builds a {@link ZKReputationPayload} for the given agent.
   *
   * The credit score is validated against the protocol's accepted range
   * (600-1000 inclusive) before any cryptographic work is performed. The
   * returned `nullifier` is derived deterministically from the agent
   * address and the caller-provided secret salt, allowing the same agent
   * to produce a stable, unlinkable identifier across attestations.
   *
   * @param agentAddress - Address of the AI agent whose reputation is being attested.
   * @param creditScore - Reputation score in the inclusive range [600, 1000].
   * @param secretSalt - Caller-held secret used to derive the deterministic nullifier.
   * @returns The prepared payload containing the agent address, score, and nullifier.
   * @throws {Error} If `agentAddress` or `secretSalt` is empty/whitespace-only.
   * @throws {Error} If `creditScore` is outside the valid bounds (600-1000).
   */
  public preparePayload(agentAddress: string, creditScore: bigint, secretSalt: string): ZKReputationPayload {
    this.requireNonEmpty(agentAddress, "Agent address must not be empty");
    this.requireNonEmpty(secretSalt, "Secret salt must not be empty");

    if (!this.generator.validateScoreRange(creditScore)) {
      throw new Error("Credit score out of valid bounds (600-1000)");
    }

    const nullifier = this.generator.generateDeterministicNullifier(agentAddress, secretSalt);
    return {
      agentAddress,
      creditScore,
      nullifier,
    };
  }

  /**
   * Ensures a string input contains at least one non-whitespace character.
   *
   * @param value - The string to validate.
   * @param message - Error message thrown when the value is empty/whitespace-only.
   * @throws {Error} If `value` is empty or whitespace-only.
   */
  private requireNonEmpty(value: string, message: string): void {
    if (value.trim().length === 0) {
      throw new Error(message);
    }
  }
}
