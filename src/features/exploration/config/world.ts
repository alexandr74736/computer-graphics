export const PLAYER = {
  height: 20,
  radius: 2.5,
  speed: 32,
  gravity: -60,
  jumpSpeed: 43,
  step: 1 / 120,
  reach: 12,
  floorHalfSize: 100,
} as const;

export const BOXES = [
  { name: 'step1', size: [18, 6, 10], x: 0, z: 25, color: 0xe5ac55 },
  { name: 'step2', size: [18, 12, 10], x: 0, z: 35, color: 0xd29843 },
  { name: 'step3', size: [18, 18, 10], x: 0, z: 45, color: 0xbc8235 },
  { name: 'platform', size: [28, 24, 20], x: 0, z: 60, color: 0x426d83 },
  { name: 'crate1', size: [20, 32, 20], x: -38, z: 26, color: 0xb46d4e },
  { name: 'crate2', size: [18, 10, 18], x: 38, z: 25, color: 0x77986d },
  { name: 'crate3', size: [22, 38, 18], x: 48, z: -38, color: 0x597ca0 },
  { name: 'crate4', size: [26, 12, 20], x: -45, z: -40, color: 0xa77a57 },
  { name: 'crate5', size: [18, 26, 16], x: -65, z: 55, color: 0xb46d4e },
  { name: 'crate6', size: [24, 8, 16], x: 55, z: 65, color: 0x77986d },
  { name: 'wallNorth', size: [200, 42, 4], x: 0, z: 98, color: 0x73848b },
  { name: 'wallSouth', size: [200, 42, 4], x: 0, z: -98, color: 0x73848b },
  { name: 'wallWest', size: [4, 42, 192], x: -98, z: 0, color: 0x85959a },
  { name: 'wallEast', size: [4, 42, 192], x: 98, z: 0, color: 0x85959a },
] as const;

export const CYLINDERS = [
  { name: 'tank1', radius: 8, height: 36, x: 40, z: -4, color: 0x6e9e9b },
  { name: 'tank2', radius: 7, height: 14, x: -36, z: -5, color: 0x9379ad },
  { name: 'tank3', radius: 9, height: 30, x: -66, z: -65, color: 0x6e9e9b },
] as const;
