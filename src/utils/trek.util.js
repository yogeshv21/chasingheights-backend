/**
 * Determine seat availability status based on number of seats
 * @param {number} seats 
 * @returns {string} 'full' | 'limited' | 'available'
 */
export const getStatus = (seats) => {
  if (seats <= 0) return 'full';
  if (seats <= 5) return 'limited';
  return 'available';
};
