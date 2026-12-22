export const HAND_GAP = 8;

/**
 * Places `count` cards of `cardWidth` in a hand `width` wide.
 * row: one row, no overlap.
 * stagger: even cards in a back row, odd cards in a front row lowered by `reveal`,
 * so a front card only covers its neighbours below their header strip.
 * Back-row cards sit two steps apart, so a step of at least (cardWidth + gap) / 2 keeps them apart;
 * when even that does not fit, the cards are scaled down.
 */
export const computeHandLayout = ({ width, cardWidth, cardHeight, reveal, count }) => {
  const rowWidth = count * cardWidth + (count - 1) * HAND_GAP;
  if (count <= 1 || rowWidth <= width) {
    return {
      mode: 'row',
      scale: 1,
      step: cardWidth + HAND_GAP,
      offset: Math.max(0, (width - rowWidth) / 2),
      height: cardHeight,
      lift: 0,
    };
  }
  const fitStep = (width - cardWidth) / (count - 1);
  const minStep = (cardWidth + HAND_GAP) / 2;
  const scale = fitStep >= minStep
    ? 1
    : (width - ((count - 1) * HAND_GAP) / 2) / (cardWidth * ((count - 1) / 2 + 1));
  const step = scale === 1 ? Math.min(fitStep, cardWidth + HAND_GAP) : (cardWidth * scale + HAND_GAP) / 2;
  const used = step * (count - 1) + cardWidth * scale;
  return {
    mode: 'stagger',
    scale,
    step,
    offset: Math.max(0, (width - used) / 2),
    height: (cardHeight + reveal) * scale,
    lift: reveal * scale,
  };
};

/** Absolute position of card `index` inside the hand for a layout from computeHandLayout. */
export const cardSlot = (layout, index) => {
  const front = layout.mode === 'stagger' && index % 2 === 1;
  return {
    left: layout.offset + index * layout.step,
    top: front ? layout.lift : 0,
    zIndex: front ? 50 + index : index,
  };
};
