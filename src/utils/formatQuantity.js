export function formatScaledQuantity(amount, baseServings, targetServings, unit) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  const scaled = (amount * targetServings) / baseServings;

  if (unit === 'g' || unit === 'ml') {
    if (scaled >= 100) return `${Math.round(scaled / 5) * 5}`;
    return `${Math.round(scaled)}`;
  }

  if (unit === 'pcs' || unit === 'drops' || unit === 'sprigs' || unit === 'piece') {
    const rounded = Math.round(scaled * 2) / 2;
    return formatWithFraction(rounded || 0.5);
  }

  if (scaled < 0.2) {
    const eighth = Math.max(0.125, Math.round(scaled * 8) / 8);
    return formatWithFraction(eighth);
  }

  const quartered = Math.round(scaled * 4) / 4;
  return formatWithFraction(quartered || 0.25);
}

function formatWithFraction(num) {
  const whole = Math.floor(num);
  const frac = Number((num - whole).toFixed(3));
  const fracMap = {
    0.125: '⅛',
    0.25: '¼',
    0.5: '½',
    0.75: '¾',
  };

  if (frac === 0) return `${whole}`;
  if (fracMap[frac]) {
    return whole > 0 ? `${whole} ${fracMap[frac]}` : fracMap[frac];
  }
  return `${Number(num.toFixed(1))}`;
}
