import { ethers } from "ethers";

/**
 * Payload describing a zero-knowledge reputation attestation for an agent.
 *
 * @property agentAddress - EVM address of the agent the attestation applies to.
 * @property creditScore - Agent credit score, expected to fall within the inclusive
 *   range `[600n, 1000n]` as enforced by {@link ProofGenerator.validateScoreRange}.
 * @property nullifier - Deterministic, single-use identifier derived from the agent
 *   address and a secret salt, used to prevent double-spending of an attestation.
 */
export interface ZKReputationPayload {
  agentAddress: string;
  creditScore: bigint;
  nullifier: string;
}

/**
 * Helper utilities for building zero-knowledge reputation proofs on Kite Chain.
 *
 * Example:
 * ```ts
 * const generator = new ProofGenerator();
 * const nullifier = generator.generateDeterministicNullifier(agentAddress, salt);
 * if (!generator.validateScoreRange(score)) {
 *   throw new Error("credit score out of range");
 * }
 * ```
 */
export class ProofGenerator {
  /**
   * Derives a deterministic nullifier for an agent.
   *
   * The result is computed as `keccak256(abi.encodePacked(address, string))`, so the
   * same `agentAddress` and `secretSalt` pair always yields the same nullifier.
   * Callers should keep `secretSalt` private and unique per attestation context.
   *
   * @param agentAddress - EVM address of the agent.
   * @param secretSalt - Caller-supplied secret salt mixed into the hash.
   * @returns Hex-encoded keccak256 hash to use as the attestation nullifier.
   */
  public generateDeterministicNullifier(agentAddress: string, secretSalt: string): string {
    return ethers.solidityPackedKeccak256(
      ["address", "string"],
      [agentAddress, secretSalt]
    );
  }

  /**
   * Checks whether a credit score is within the accepted attestation range.
   *
   * The bounds are inclusive: scores of `600n` and `1000n` are both valid.
   *
   * @param score - Credit score to validate.
   * @returns `true` when `600n <= score <= 1000n`, otherwise `false`.
   */
  public validateScoreRange(score: bigint): boolean {
    return score >= 600n && score <= 1000n;
  }
}
