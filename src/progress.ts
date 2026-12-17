// A tiny meeting point between the circuit store and the player's saved work.
// (Kept free of imports, so neither side has to import the other.)

let codeLookup: (missionKey: string) => string | undefined = () => undefined

// the player's saved code for a mission ('free' = Free Build), if any
export const savedCode = (missionKey: string) => codeLookup(missionKey)

export function setCodeLookup(fn: (missionKey: string) => string | undefined) {
  codeLookup = fn
}

let boardLookup: (missionKey: string) => string | undefined = () => undefined

// the player's saved circuit and blocks for a mission (see savedBoard.ts), if any
export const savedBoard = (missionKey: string) => boardLookup(missionKey)

export function setBoardLookup(fn: (missionKey: string) => string | undefined) {
  boardLookup = fn
}
