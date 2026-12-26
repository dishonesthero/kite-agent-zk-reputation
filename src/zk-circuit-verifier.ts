export interface SnarkProofPoints {
  a: [string, string];
  b: [[string, string], [string, string]];
  c: [string, string];
}

export interface ZKReputationCircuitInput {
  agentAddress: string;
  nullifierHash: string;
  reputationScoreThreshold: number;
  taskCountPassed: number;
  accuracyBps: number; // 0 - 10000 bps
}

const MIN_ACCURACY_BPS = 9500; // 最低要求 95% 准确率
const MIN_TASK_COUNT_PASSED = 50; // 最少完成 50 次经过验证的推理任务
const MIN_REPUTATION_SCORE_THRESHOLD = 600;
const MAX_REPUTATION_SCORE_THRESHOLD = 1000;

function isWithinRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export class ZKCircuitVerifierEngine {
  public static formatCalldata(proof: SnarkProofPoints, publicInputs: string[]): string {
    return JSON.stringify({
      proof,
      publicInputs,
    });
  }

  public static validatePublicInputs(inputs: ZKReputationCircuitInput): boolean {
    if (inputs.accuracyBps < MIN_ACCURACY_BPS) {
      return false;
    }
    if (inputs.taskCountPassed < MIN_TASK_COUNT_PASSED) {
      return false;
    }
    return isWithinRange(
      inputs.reputationScoreThreshold,
      MIN_REPUTATION_SCORE_THRESHOLD,
      MAX_REPUTATION_SCORE_THRESHOLD,
    );
  }
}
