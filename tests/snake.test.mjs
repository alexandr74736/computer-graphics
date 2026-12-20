import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

// Используем имеющийся сборщик для проверки TypeScript-модели без Vue и DOM.
const result = await build({
  configFile: false,
  logLevel: 'silent',
  build: {
    write: false,
    minify: false,
    lib: {
      entry: fileURLToPath(new URL('../src/pages/snake/model/snake.ts', import.meta.url)),
      formats: ['es'],
    },
  },
});
const output = (Array.isArray(result) ? result[0] : result).output;
const chunk = output.find((item) => item.type === 'chunk' && item.isEntry);
const { createGameState, generateFood, moveSnake, queueDirection } = await import(
  `data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`
);

function running(overrides = {}) {
  return { ...createGameState(() => 0), status: 'running', ...overrides };
}

test('исходное состояние соответствует заданию и независимо от другого запуска', () => {
  const state = createGameState(() => 0);
  assert.deepEqual(state.snake, [
    { x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 2 },
  ]);
  assert.equal(state.status, 'ready');
  assert.equal(state.direction, 'right');
  assert.deepEqual(state.food, { x: 0, y: 0 });
  const other = createGameState(() => 0);
  assert.notEqual(other.snake, state.snake);
  assert.notEqual(other.snake[0], state.snake[0]);
});

test('обычный шаг сдвигает змейку на клетку, не меняя длину и исходную модель', () => {
  const state = running();
  state.snake.forEach(Object.freeze);
  Object.freeze(state.snake);
  Object.freeze(state.turnQueue);
  Object.freeze(state);
  const next = moveSnake(state);
  assert.deepEqual(next.snake, [
    { x: 5, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 },
  ]);
  assert.deepEqual(state.snake[0], { x: 4, y: 2 });
  assert.equal(next.food, state.food);
});

test('еда увеличивает длину и создаётся за пределами занятого тела', () => {
  const state = running({ food: { x: 5, y: 2 } });
  const next = moveSnake(state, () => 0);
  assert.equal(next.snake.length, 5);
  assert.deepEqual(next.snake.at(-1), state.snake.at(-1));
  assert.deepEqual(next.food, { x: 0, y: 0 });
  assert.equal(next.status, 'running');
});

for (const [direction, head] of [
  ['left', { x: 0, y: 5 }],
  ['right', { x: 19, y: 5 }],
  ['up', { x: 5, y: 0 }],
  ['down', { x: 5, y: 16 }],
]) {
  test(`граница ${direction} останавливает игру без записи головы вне поля`, () => {
    const state = running({ snake: [head], direction });
    const next = moveSnake(state);
    assert.equal(next.status, 'game-over');
    assert.equal(next.collision, 'wall');
    assert.equal(next.snake, state.snake);
    assert.equal(moveSnake(next), next);
  });
}

test('вход в середину тела останавливает игру', () => {
  const state = running({
    direction: 'up',
    snake: [
      { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 2 },
      { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 },
    ],
  });
  const next = moveSnake(state);
  assert.equal(next.status, 'game-over');
  assert.equal(next.collision, 'self');
  assert.equal(next.snake, state.snake);
});

test('вход в текущий хвост запрещён по правилу методички', () => {
  const state = running({
    direction: 'left',
    snake: [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }, { x: 0, y: 1 }],
  });
  assert.equal(moveSnake(state).collision, 'self');
});

test('обратное и повторное направления игнорируются', () => {
  const state = running();
  assert.equal(queueDirection(state, 'left'), state);
  assert.equal(queueDirection(state, 'right'), state);
  const queued = queueDirection(state, 'up');
  assert.equal(queueDirection(queued, 'down'), queued);
  assert.equal(queueDirection(queued, 'up'), queued);
});

test('быстрые повороты выполняются последовательно, по одному на тик', () => {
  const state = queueDirection(queueDirection(running(), 'up'), 'left');
  assert.deepEqual(state.turnQueue, ['up', 'left']);
  assert.equal(queueDirection(state, 'down'), state);
  const first = moveSnake(state);
  assert.deepEqual(first.snake[0], { x: 4, y: 1 });
  assert.equal(first.direction, 'up');
  assert.deepEqual(first.turnQueue, ['left']);
  const second = moveSnake(first);
  assert.deepEqual(second.snake[0], { x: 3, y: 1 });
  assert.equal(second.direction, 'left');
  assert.deepEqual(second.turnQueue, []);
});

test('до запуска и после завершения игра не реагирует на шаги и повороты', () => {
  for (const status of ['ready', 'game-over', 'won']) {
    const state = { ...createGameState(), status };
    assert.equal(moveSnake(state), state);
    assert.equal(queueDirection(state, 'up'), state);
  }
});

test('генератор охватывает все свободные клетки и ни одной занятой', () => {
  const state = createGameState();
  const occupied = new Set(state.snake.map(({ x, y }) => `${x},${y}`));
  const generated = new Set();
  const freeCount = 20 * 17 - state.snake.length;
  for (let index = 0; index < freeCount; index += 1) {
    const food = generateFood(state.snake, () => (index + 0.5) / freeCount);
    assert.ok(food.x >= 0 && food.x < 20 && food.y >= 0 && food.y < 17);
    assert.ok(!occupied.has(`${food.x},${food.y}`));
    generated.add(`${food.x},${food.y}`);
  }
  assert.equal(generated.size, freeCount);
});

test('последняя еда завершает заполнение поля без обращения к генератору случайных чисел', () => {
  const snake = [];
  for (let y = 0; y < 17; y += 1) {
    for (let step = 0; step < 20; step += 1) {
      const x = y % 2 === 0 ? step : 19 - step;
      if (x !== 0 || y !== 0) snake.push({ x, y });
    }
  }
  assert.deepEqual(generateFood(snake, () => 0), { x: 0, y: 0 });
  const next = moveSnake(running({ snake, direction: 'left', food: { x: 0, y: 0 } }), () => {
    assert.fail('На полном поле случайный выбор не нужен');
  });
  assert.equal(next.status, 'won');
  assert.equal(next.food, null);
  assert.equal(next.snake.length, 340);
  assert.equal(generateFood(next.snake), null);
});
