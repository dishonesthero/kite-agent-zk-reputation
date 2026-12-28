export interface NullifierRecord {
  nullifierHash: string;
  agentAddress: string;
  registeredSlot: bigint;
  expirySlot: bigint;
}

export class SybilNullifierGuard {
  private nullifiers: Map<string, NullifierRecord> = new Map();
  public readonly defaultLockDurationSlots: bigint;

  constructor(defaultLockDurationSlots: bigint = 50000n) {
    if (defaultLockDurationSlots <= 0n) {
      throw new Error(`Invalid lock duration: ${defaultLockDurationSlots} must be greater than 0`);
    }
    this.defaultLockDurationSlots = defaultLockDurationSlots;
  }

  public registerNullifier(nullifierHash: string, agentAddress: string, currentSlot: bigint): void {
    if (!nullifierHash || nullifierHash.trim().length === 0) {
      throw new Error('Invalid nullifierHash: must be a non-empty string');
    }
    if (!agentAddress || agentAddress.trim().length === 0) {
      throw new Error('Invalid agentAddress: must be a non-empty string');
    }
    if (currentSlot < 0n) {
      throw new Error(`Invalid currentSlot: ${currentSlot} must be non-negative`);
    }

    const existing = this.nullifiers.get(nullifierHash);
    if (existing && currentSlot < existing.expirySlot) {
      throw new Error(`Sybil alert: Nullifier ${nullifierHash} already in active use by ${existing.agentAddress}`);
    }

    this.nullifiers.set(nullifierHash, {
      nullifierHash,
      agentAddress,
      registeredSlot: currentSlot,
      expirySlot: currentSlot + this.defaultLockDurationSlots,
    });
  }

  public isNullifierActive(nullifierHash: string, currentSlot: bigint): boolean {
    if (!nullifierHash || currentSlot < 0n) return false;
    const record = this.nullifiers.get(nullifierHash);
    if (!record) return false;
    return currentSlot < record.expirySlot;
  }
}
