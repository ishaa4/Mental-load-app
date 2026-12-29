// Draws the household mandala as an SVG string.
// Phil is the left half, Claire the right half.
// Rings from the centre out: daily, weekly & money, mental load.
// Petals grow or shrink with each person's share, so a fair week is symmetric.

const PETAL_COLORS = {
  phil: ['#2F4AC7', '#5B73DE', '#A9B8F0'],
  claire: ['#B84A0A', '#EE7A35', '#F7B98C']
};

function petalPath(length, width) {
  const L = length, w = width;
  return `M0,0 C${-w},${-L * 0.35} ${-w},${-L * 0.78} 0,${-L} ` +
         `C${w},${-L * 0.78} ${w},${-L * 0.35} 0,0Z`;
}

// Turns a real share into what the mandala shows.
// If the share matches the agreed split, the petals come out even.
function displayShare(share, agreed) {
  const shifted = 0.5 + (share - agreed / 100);
  return Math.min(0.95, Math.max(0.05, shifted));
}

// shares: Claire's displayed share per ring, [daily, weekly, mental]
function mandalaSVG(shares, { size = 230, label = 'Household mandala', guides = true } = {}) {
  const rings = [
    { petals: 16, base: 100, width: 17, tone: 2, share: shares[2] }, // outer, drawn first
    { petals: 12, base: 70, width: 15, tone: 1, share: shares[1] },
    { petals: 8, base: 42, width: 13, tone: 0, share: shares[0] }   // inner, drawn last
  ];

  let svg = `<svg width="${size}" height="${size}" viewBox="-160 -160 320 320" role="img" aria-label="${label}">`;

  if (guides) {
    [42, 70, 100].forEach(r => {
      svg += `<circle r="${r}" fill="none" stroke="#D5D8E0" stroke-dasharray="3 4"/>`;
    });
    svg += '<line x1="0" y1="-150" x2="0" y2="150" stroke="#D5D8E0" stroke-dasharray="3 4"/>';
  }

  rings.forEach(ring => {
    const claireLen = ring.base * Math.sqrt(2 * ring.share);
    const philLen = ring.base * Math.sqrt(2 * (1 - ring.share));

    for (let i = 0; i < ring.petals; i++) {
      const angle = (i + 0.5) * 360 / ring.petals;
      const isClaire = angle < 180; // right half
      const length = Math.min(isClaire ? claireLen : philLen, 150);
      const color = PETAL_COLORS[isClaire ? 'claire' : 'phil'][ring.tone];
      svg += `<path d="${petalPath(length, ring.width)}" fill="${color}" fill-opacity="0.92" ` +
             `stroke="#fff" stroke-width="1.5" transform="rotate(${angle})"/>`;
    }
  });

  svg += '<circle r="14" fill="#fff" stroke="#1B1E28" stroke-width="1.5"/></svg>';
  return svg;
}
