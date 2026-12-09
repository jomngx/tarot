// Realistic multi-stage Tarot shuffle animation controller

export function fisherYatesShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const rand = new Uint32Array(1);
    crypto.getRandomValues(rand);
    const j = rand[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs a physical-feeling 3-phase shuffle animation inside `stageEl`:
 * 1. Split deck into two halves
 * 2. Riffle cascade interleaving cards from left & right packets
 * 3. Cut & gather into a single luminous stack before fanning
 */
export async function playShuffleAnimation(stageEl, statusEl) {
  if (!stageEl) return;
  stageEl.innerHTML = '';

  const packetCount = 18; // Visual cards representing the 78-card deck
  const cards = [];

  for (let i = 0; i < packetCount; i++) {
    const el = document.createElement('div');
    el.className = 'shuffle-card';
    el.style.setProperty('--idx', i);
    el.style.zIndex = i + 1;
    // Slight organic imperfection in the initial stack
    const jitterRot = ((i % 5) - 2) * 0.9;
    const jitterX = ((i % 3) - 1) * 1.2;
    el.style.transform = `translate3d(${jitterX}px, ${-i * 0.6}px, 0) rotate(${jitterRot}deg)`;
    stageEl.appendChild(el);
    cards.push(el);
  }

  const updateStatus = (text) => {
    if (statusEl) statusEl.textContent = text;
  };

  // Phase 1: Split into two halves
  updateStatus('Splitting the deck...');
  await wait(80);
  cards.forEach((el, i) => {
    const isLeft = i < packetCount / 2;
    const offset = isLeft ? -86 : 86;
    const rot = isLeft ? -7 : 7;
    const stackY = -(i % (packetCount / 2)) * 1.1;
    el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `translate3d(${offset}px, ${stackY}px, 0) rotate(${rot}deg)`;
  });
  await wait(460);

  // Phase 2: Riffle cascade (interleave cards back to center)
  updateStatus('Riffling the arcana...');
  const half = packetCount / 2;
  for (let step = 0; step < half; step++) {
    const leftCard = cards[step];
    const rightCard = cards[half + step];

    setTimeout(() => {
      leftCard.style.zIndex = 30 + step * 2;
      leftCard.style.transition = 'transform 340ms cubic-bezier(0.34, 1.4, 0.64, 1)';
      leftCard.style.transform = `translate3d(${((step % 3) - 1) * 3}px, ${-step * 1.2 - 18}px, 0) rotate(${((step % 5) - 2) * 1.4}deg)`;
      setTimeout(() => {
        leftCard.style.transform = `translate3d(${((step % 3) - 1) * 2}px, ${-step * 1.2}px, 0) rotate(${((step % 5) - 2) * 0.8}deg)`;
      }, 170);
    }, step * 48);

    setTimeout(() => {
      rightCard.style.zIndex = 31 + step * 2;
      rightCard.style.transition = 'transform 340ms cubic-bezier(0.34, 1.4, 0.64, 1)';
      rightCard.style.transform = `translate3d(${((step % 3) - 1) * -3}px, ${-step * 1.2 - 16}px, 0) rotate(${((step % 5) - 2) * -1.3}deg)`;
      setTimeout(() => {
        rightCard.style.transform = `translate3d(${((step % 3) - 1) * -2}px, ${-step * 1.2}px, 0) rotate(${((step % 5) - 2) * -0.7}deg)`;
      }, 170);
    }, step * 48 + 24);
  }
  await wait(half * 48 + 440);

  // Phase 3: Overhand cut & gather
  updateStatus('Cutting & aligning...');
  cards.forEach((el, i) => {
    const topHalf = i >= half;
    el.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = topHalf
      ? `translate3d(44px, -26px, 0) rotate(5deg)`
      : `translate3d(-34px, 8px, 0) rotate(-4deg)`;
  });
  await wait(360);

  cards.forEach((el, i) => {
    el.style.zIndex = i + 1;
    el.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = `translate3d(0px, ${-i * 0.5}px, 0) rotate(${((i % 3) - 1) * 0.6}deg)`;
  });
  await wait(380);
  updateStatus('Spreading the cards...');
}
