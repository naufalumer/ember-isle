// Gathering, eating and crafting: the survival loop. Wood + stone become a
// campfire, more wood + stone become a shelter, berries and apples keep Pip
// fed. Every action spends one resource to save another — the game's trade-off.
export const RECIPES = {
  campfire: { wood: 2, stone: 1, label: 'Campfire' },
  shelter: { wood: 3, stone: 1, label: 'Shelter' },
};

const FOOD = {
  berry: { hunger: 25, health: 4, label: 'berries' },
  apple: { hunger: 35, health: 6, label: 'an apple' },
};

export class GatherCraft {
  constructor(world) {
    this.world = world;
    this.inventory = { wood: 0, stone: 0, berry: 0, apple: 0 };
    this.gathered = 0;
    this.builtCount = 0;
  }

  canBuild(kind) {
    const r = RECIPES[kind];
    return this.inventory.wood >= r.wood && this.inventory.stone >= r.stone;
  }

  // E: pick up the nearest resource node. Returns a message for the HUD.
  gather(playerPos) {
    const node = this.world.nearestNode(playerPos.x, playerPos.z);
    if (!node) return null;
    this.world.gather(node);
    this.inventory[node.kind] += 1;
    this.gathered += 1;
    const names = { wood: '+1 wood 🪵', stone: '+1 stone 🪨', berry: '+1 berry 🍒', apple: '+1 apple 🍎' };
    return names[node.kind] + ' — it will regrow';
  }

  // Q: eat the best food on hand. Returns a message, or null when nothing to eat.
  eat() {
    const kind = this.inventory.apple > 0 ? 'apple' : this.inventory.berry > 0 ? 'berry' : null;
    if (!kind) return null;
    this.inventory[kind] -= 1;
    return { kind, ...FOOD[kind] };
  }

  // 1 / 2: build at Pip's feet (a step ahead, so he is not inside it).
  build(kind, playerPos, facing) {
    if (!this.canBuild(kind)) {
      const r = RECIPES[kind];
      return { ok: false, msg: `Need ${r.wood} wood + ${r.stone} stone for a ${r.label.toLowerCase()}` };
    }
    if (kind === 'campfire' && this.world.campfire) return { ok: false, msg: 'Campfire already built!' };
    if (kind === 'shelter' && this.world.shelter) return { ok: false, msg: 'Shelter already built!' };
    const r = RECIPES[kind];
    this.inventory.wood -= r.wood;
    this.inventory.stone -= r.stone;
    const bx = playerPos.x + Math.sin(facing) * 0.9;
    const bz = playerPos.z + Math.cos(facing) * 0.9;
    const clamped = Math.hypot(bx, bz) > 2.4 ? 2.4 / Math.hypot(bx, bz) : 1;
    const x = bx * clamped;
    const z = bz * clamped;
    if (kind === 'campfire') this.world.buildCampfire(x, z);
    else this.world.buildShelter(x, z);
    this.builtCount += 1;
    return { ok: true, msg: `${r.label} built! 🔥`, kind };
  }

  reset() {
    this.inventory = { wood: 0, stone: 0, berry: 0, apple: 0 };
    this.gathered = 0;
    this.builtCount = 0;
  }
}
