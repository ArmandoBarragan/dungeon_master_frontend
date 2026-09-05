export const successfulAttackNarrations = [
  damage => `You were hit! You took ${damage} damage`,
  damage => `The enemy struck you for ${damage} damage`,
  damage => `The attack landed. You took ${damage} damage`,
];

export const failedAttackNarrations = [
  () => 'The enemy attacked you, but they missed!',
  () => 'The enemy swung at you, but you dodged!',
  () => 'The enemy attack failed to connect!',
];

export function randomAttackNarration(succeeded, damage = 0) {
  const narrations = succeeded ? successfulAttackNarrations : failedAttackNarrations;
  const narration = narrations[Math.floor(Math.random() * narrations.length)];
  return narration(damage);
}
