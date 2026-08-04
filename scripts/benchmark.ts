import bcrypt from "bcrypt"

async function benchmark(rounds: number) {
  const start = performance.now();
  await bcrypt.hash('benchmark_password', rounds);
  const end = performance.now();
  console.log(`Rounds: ${rounds} | Time: ${(end - start).toFixed(2)}ms`);
}

async function run() {
  await benchmark(10);
  await benchmark(11);
  await benchmark(12); // Aim for a result around 250ms - 500ms
  await benchmark(13);
}
run();

// C:\Users\user\Downloads\blog\blog>node benchmark.ts
// Rounds: 10 | Time: 76.36ms
// Rounds: 11 | Time: 148.81ms
// Rounds: 12 | Time: 292.67ms
// Rounds: 13 | Time: 589.07ms