// Раскладка фасада. Источник: https://xn--80aacbf7aoci4abq3c.xn--p1ai/calculator/ · Снимок: 2026-12-16
const sizes = {
  "tiny": {
    "label": "Малый",
    "dimensions": "300×250×200",
    "block_length": 0.3,
    "block_height": 0.2,
    "block_width": 0.25,
    "cap_dimensions": "300×250×50",
    "wall_size": "tiny"
  },
  "small": {
    "label": "Стандартный",
    "dimensions": "500×200×200",
    "block_length": 0.5,
    "block_height": 0.2,
    "block_width": 0.2,
    "cap_dimensions": "500×200×50",
    "wall_size": "small"
  },
  "medium": {
    "label": "Медиум",
    "dimensions": "500×300×200",
    "block_length": 0.5,
    "block_height": 0.2,
    "block_width": 0.3,
    "cap_dimensions": "500×300×50",
    "wall_size": "small"
  },
  "large": {
    "label": "Большой",
    "dimensions": "500×400×200",
    "block_length": 0.5,
    "block_height": 0.2,
    "block_width": 0.4,
    "cap_dimensions": "500×400×50",
    "wall_size": "small"
  }
};
const prices = {
  "tiny": {
    "block": 680,
    "cap": 550
  },
  "small": {
    "block": 830,
    "cap": 730
  },
  "large": {
    "block": 1490,
    "cap": 1350
  },
  "medium": {
    "block": 1100,
    "cap": 900
  }
};
function planWing(budget, post, cap, endMin) {
  if (!budget) return [];
  let best = null;
  const first = Math.max(1, Math.ceil(budget / (cap + post)));
  const last = Math.floor((budget + 2000 - endMin) / (2000 + post));
  for (let count = first; count <= last; count++) {
    const clear = budget - count * post, inner = count - 1;
    // Only the last bay may be cut. Enumerate its few possible lengths.
    for (let end = clear - Math.ceil((clear - cap) / 500) * 500; end >= endMin; end -= 500) {
      const floor = Math.max(2000, Math.ceil(end / 500) * 500);
      const sum = clear - end;
      if (sum < inner * floor || sum > inner * cap) continue;
      // Fewer spans first, then as many full-size bays by the entrance as possible.
      if (!best || end < best.end) best = {inner, end, floor, sum};
    }
    if (best) break;
  }
  if (!best) return null;
  let extra = best.sum - best.inner * best.floor;
  const widths = Array.from({length: best.inner}, () => {
    const add = Math.min(extra, cap - best.floor);
    extra -= add;
    return best.floor + add;
  });
  return widths.concat(best.end);
}

function planSpans(budget, post, desired, hasEntrance, masonry) {
  const preferred = Math.max(2000, Math.min(masonry ? 3000 : 6000, Math.round(desired / 500) * 500));
  const caps = preferred < 3000 ? [preferred, 3000] : [preferred];
  function split(cap, endMin) {
    const middle = Math.floor(budget / 2);
    function at(left) {
      if (left <= 0) return null;
      const a = planWing(left, post, cap, endMin);
      const b = a && planWing(budget - left, post, cap, endMin);
      return b ? {widths:a.reverse().concat(b), leftCount:a.length} : null;
    }
    const centred = at(middle);
    if (centred) return centred;
    // Feasible wing lengths form intervals. Their ends equal n * post plus
    // a multiple of 500 mm, or the mirror of such an end on the other wing.
    const grid = post % 500 === 0 ? 500 : 100; // supported posts: 500 or 300 mm
    let a = Math.floor(middle / grid) * grid;
    let b = budget - Math.ceil((budget - middle) / grid) * grid;
    while (Math.max(a, b) >= endMin + post) {
      const left = Math.max(a, b);
      if (left === a) a -= grid;
      if (left === b) b -= grid;
      if (left !== middle) {
        const result = at(left);
        if (result) return result;
      }
    }
    return null;
  }
  for (const endMin of [2000, 1500]) {
    for (const cap of caps) {
      if (hasEntrance) {
        const result = split(cap, endMin);
        if (result) return result;
      } else {
        const widths = planWing(budget, post, cap, endMin);
        if (widths) return {widths, leftCount:widths.length};
      }
    }
    // A frontage too short for two wings may have its entrance at the boundary.
    if (hasEntrance && budget < 2 * (post + endMin)) {
      for (const cap of caps) {
        const widths = planWing(budget, post, cap, endMin);
        if (widths) return {widths, leftCount:0};
      }
    }
  }
  if (hasEntrance) {
    for (const cap of caps) {
      const widths = planWing(budget, post, cap, 1500);
      if (widths) return {widths, leftCount:0};
    }
  }
  return null;
}

function calculateSide(length, openingWidths, desiredSpan, pillarWidth, wallBlockLength, cornerDepth, corners, masonry) {
  const mm = value => Math.round(value * 1000);
  const post = mm(pillarWidth), module = mm(wallBlockLength);
  const opening = openingWidths.reduce((sum, width) => sum + mm(width), 0);
  const fixedPosts = openingWidths.length + 1;
  const budget = mm(length) - opening - fixedPosts * post + corners * (post - mm(cornerDepth));
  const side = {length, openingWidth: opening / 1000, solidLength: length - opening / 1000,
    spans:0, posts:fixedPosts, blocksPerRow:0, widths:[], leftCount:0, error:''};
  if (budget < 0 || (!budget && !opening)) {
    side.error = 'Недостаточно места для столбов и проёмов. Проверьте длину стороны и размеры проёмов.';
    return side;
  }
  if (!budget) return side;
  const plan = planSpans(budget, post, mm(desiredSpan), openingWidths.length > 0, masonry);
  if (!plan) {
    side.error = 'Не удаётся разместить пролёты: обычный пролёт — от 2 м, крайний — не короче 1,5 м. Проверьте длину стороны и ширину проёмов.';
    return side;
  }
  side.widths = plan.widths.map(width => width / 1000);
  side.leftCount = plan.leftCount;
  if (opening) {
    const leftLength = plan.widths.slice(0, plan.leftCount).reduce((sum, width) => sum + width + post, 0);
    side.shiftMm = Math.max(0, Math.round(budget / 2 - leftLength));
  }
  side.spans = plan.widths.length;
  side.posts += side.spans;
  side.blocksPerRow = post === 300 ? 0 : plan.widths.reduce((sum, width) => sum + Math.ceil(width / module), 0);
  side.cut = post !== 300 && plan.widths.some(width => width % module !== 0);
  return side;
}

// Прямоугольные сквозные полости: у малого блока нет перемычки,
// у остальных одна поперечная перемычка. Все стенки приняты по 50 мм.
function cavityVolume(size) {
  const block = sizes[size];
  const length = Math.round(block.block_length * 1000);
  const width = Math.round(block.block_width * 1000);
  const height = Math.round(block.block_height * 1000);
  return (length - (size === 'tiny' ? 2 : 3) * 50) * (width - 100) * height;
}

function estimate(length, height, size, span, openings, rows) {
  const post = sizes[size], wall = sizes[post.wall_size];
  const side = calculateSide(length, openings, span, post.block_length, wall.block_length, post.block_width, 0, size !== 'tiny' && rows > 0);
  if (side.error) return {error: side.error};
  const courses = Math.max(1, Math.ceil(Math.round(height * 1000) / Math.round(post.block_height * 1000)));
  const top = rows && size !== 'tiny' ? side.blocksPerRow : 0;
  const units = [side.posts * courses, side.posts, top * Math.min(rows, courses), top];
  const rates = [prices[size].block, prices[size].cap, prices[post.wall_size].block, prices[post.wall_size].cap];
  const total = units.reduce((sum, qty, index) => sum + qty * rates[index], 0);
  const mixKg = 8 * (units[0] * cavityVolume(size) + units[2] * cavityVolume(post.wall_size)) / cavityVolume('small');
  const postRods = 8 * side.posts;
  const postRodMm = Math.round(height * 1000) + 200;
  const wallRods = 2 * top; // Два непрерывных стержня на столбец кладки.
  const wallRodMm = wallRods ? Math.min(rows, courses) * Math.round(wall.block_height * 1000) + 200 : 0;
  const postSteelMetres = postRods * postRodMm / 1000;
  const wallSteelMetres = wallRods * wallRodMm / 1000;
  return {side, units, rates, total, mixKg, postRods, postRodMetres: postRodMm / 1000,
    wallRods, wallRodMetres: wallRodMm / 1000, postSteelMetres, wallSteelMetres};
}
