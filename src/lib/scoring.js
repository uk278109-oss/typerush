export function calculateStats(typed, elapsedSeconds) {
  const correct = [...typed].filter((char, i) => char === window.__activeText?.[i]).length;
  const total = typed.length;
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = total ? Math.round((correct / total) * 100) : 100;
  return { wpm, accuracy, correct, total };
}

export function calculateResult(typed, target, elapsedSeconds) {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  return {
    wpm: Math.round((correct / 5) / minutes),
    accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100,
    correct,
    total: typed.length
  };
}
