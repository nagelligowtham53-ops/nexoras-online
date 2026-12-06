let owner: string | null = null;
const resetListeners = new Set<() => void>();

/** Browser draft keys are convenience isolation, never an authorization check. */
export function setDraftOwner(userId: string | null) {
  if (owner === userId) return;
  owner = userId;
  resetListeners.forEach(reset => reset());
}

export function accountStorageKey(base: string) {
  return `${base}:account:${owner ?? "signed-out"}`;
}

export function onDraftOwnerChange(reset: () => void) {
  resetListeners.add(reset);
  return () => { resetListeners.delete(reset); };
}