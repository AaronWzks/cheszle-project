/**
 * Calcula las coronas obtenidas al superar un nivel.
 *
 * @param {number} maxMoves Movimientos máximos.
 * @param {number} moveCount Movimientos utilizados.
 * @param {string} status Estado de la partida.
 * @returns {number} Número de coronas (0-3).
 */
export function calculateCrowns(maxMoves, moveCount, status) {
  if (status !== 'won') {
    return 0;
  }

  if (
    !Number.isInteger(maxMoves) ||
    maxMoves <= 0 ||
    !Number.isInteger(moveCount) ||
    moveCount < 0
  ) {
    return 1;
  }

  const remainingMoves = Math.max(0, maxMoves - moveCount);
  const remainingRatio = remainingMoves / maxMoves;

  if (remainingRatio >= 0.5) {
    return 3;
  }

  if (remainingRatio >= 0.25) {
    return 2;
  }

  return 1;
}
