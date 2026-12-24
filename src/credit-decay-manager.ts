export interface ReputationDecayConfig {
  halfLifeEpochs: number;
  inactivityPenaltyBps: number; // 基础罚分 BPS
}

const EPOCHS_PER_DECAY_STEP = 30;
const BPS_DENOMINATOR = 10000n;
const MINIMUM_SCORE = 600n;

function clampToMinimumScore(score: bigint): bigint {
  return score < MINIMUM_SCORE ? MINIMUM_SCORE : score;
}

export class CreditDecayManager {
  public readonly config: ReputationDecayConfig;

  constructor(config: ReputationDecayConfig = { halfLifeEpochs: 180, inactivityPenaltyBps: 150 }) {
    this.config = config;
  }

  public calculateDecayedScore(initialScore: bigint, elapsedEpochs: number): bigint {
    if (elapsedEpochs <= 0) return initialScore;

    // 每经过 30 个 Epoch，按 inactivityPenaltyBps 进行线性衰减，但不可低于 600 分最低门槛
    const decaySteps = Math.floor(elapsedEpochs / EPOCHS_PER_DECAY_STEP);
    const decayFactor = BigInt(decaySteps * this.config.inactivityPenaltyBps);
    const reduction = (initialScore * decayFactor) / BPS_DENOMINATOR;
    const finalScore = initialScore - reduction;

    return clampToMinimumScore(finalScore);
  }
}
