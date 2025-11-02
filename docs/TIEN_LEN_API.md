# Tien Len (Dem La) API Documentation

## Overview

This document describes the API for the Tien Len (Vietnamese Thirteen Cards) game backend. The game supports 2-4 players and uses a penalty-based scoring system with Dem La progressive multipliers.

## Game Flow

### 1. Room Creation

**Client → Server**: `onCreate` hook is called when a room is created.

**Room Configuration**:
- `minPlayers`: 2
- `maxPlayers`: 4
- `maxRoundDuration`: 15000ms (15 seconds)
- `gameTimeout`: 600000ms (10 minutes)
- `bet`: Minimum bet amount

### 2. Player Ready

**Message Type**: `playerToggledReady`

**Request**:
```typescript
{
  type: "playerToggledReady"
}
```

**Behavior**:
- Toggles player ready status
- Validates player balance vs bet
- Auto-starts game when minimum players ready

### 3. Game Start

**Automatic**: When minimum players are ready, game starts automatically.

**Game Initialization**:
- Builds 52-card deck
- Deals 13 cards to each player
- Finds player with 3♠ (three of spades) to start first round
- Initializes round counter to 1

## Game Actions

### Play Cards

**Message Type**: `playerPlayCards`

**Request**:
```typescript
{
  type: "playerPlayCards",
  cards: [
    { suit: "spades", rank: "3", value: 1.0 },
    { suit: "spades", rank: "4", value: 5.0 }
  ]
}
```

**Validation**:
- Must be current player's turn
- Combination must be valid (single, pair, three, straight, four-of-a-kind)
- Must beat current combination (if one exists)
- On first round, player with 3♠ must play it

**Response - Success**:
```typescript
{
  ok: true,
  type: "playerPlayCards",
  cards: [...],
  playerFrom: "123456"
}
```

**Response - Error**:
```typescript
{
  ok: false,
  type: "invalidCombination" | "cannotBeat" | "mustPlayThreeOfSpades" | "notYourMove"
}
```

### Pass Turn

**Message Type**: `playerPassTurn`

**Request**:
```typescript
{
  type: "playerPassTurn"
}
```

**Behavior**:
- Marks player as passed for current round
- Advances turn to next player
- Starts new round if all players pass

**Response - Success**:
```typescript
{
  ok: true,
  type: "playerPassTurn",
  playerFrom: "123456"
}
```

### Surrender

**Message Type**: `playerSurrender`

**Request**:
```typescript
{
  type: "playerSurrender"
}
```

**Behavior**:
- Immediately ends game
- Calculates penalties for remaining cards
- Applies Dem La multipliers
- Distributes winnings

## Game Events (Broadcast)

### `playerPlayCards`

Broadcasted when a player plays a valid combination.

```typescript
{
  ok: true,
  type: "playerPlayCards",
  cards: CardData[],
  playerFrom: string
}
```

### `playerPassTurn`

Broadcasted when a player passes.

```typescript
{
  ok: true,
  type: "playerPassTurn",
  playerFrom: string
}
```

### `roundComplete`

Broadcasted when a round ends (all players pass).

```typescript
{
  ok: true,
  type: "roundComplete",
  roundNumber: number
}
```

### `autoWinDetected`

Broadcasted when a player has an auto-win condition.

```typescript
{
  ok: true,
  type: "autoWinDetected",
  playerFrom: string
}
```

### `lastCardAnnounced`

Broadcasted when a player plays their last card.

```typescript
{
  ok: true,
  type: "lastCardAnnounced",
  playerFrom: string
}
```

### `gameEnded`

Broadcasted when game ends.

```typescript
{
  ok: true,
  type: "gameEnded"
}
```

## Card Structure

### Card Data Class

```typescript
{
  suit: "hearts" | "diamonds" | "clubs" | "spades",
  rank: "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A" | "2",
  value: number // Numeric value for comparison (3♠ = 1.0, 2♠ = 52.0)
}
```

### Card Hierarchy

Cards are ranked from lowest to highest:
- 3♠ (lowest) → 3♣ → 3♦ → 3♥
- 4♠ → 4♣ → 4♦ → 4♥
- ...
- 2♠ (highest) → 2♣ → 2♦ → 2♥

## Valid Combinations

### 1. Single Card
- One card of any rank and suit

### 2. Pair
- Two cards of the same rank

### 3. Three of a Kind
- Three cards of the same rank

### 4. Four of a Kind
- Four cards of the same rank

### 5. Straight
- 3+ consecutive cards of the same suit
- Cards must be in sequence (3-4-5, etc.)
- A-2 sequence is valid
- 2-3 sequence is invalid (2 is highest)

## Beating Rules

### Same Type Required
- New combination must be the same type as current combination
- Cannot beat a pair with a single card
- Cannot beat a straight with a pair

### Higher Value
- For single, pair, three, four: compare by highest card value
- For straight: compare by highest card value in sequence
- Must be strictly higher (not equal)

### Round Start
- If no current combination exists, any valid combination can be played
- On first round, player with 3♠ must start with it

## Auto-Win Conditions

A player automatically wins if they have:

1. **6 Pairs**: Exactly 6 pairs (12 cards total)
2. **4 Three-of-a-Kinds**: Exactly 4 three-of-a-kinds (12 cards total)
3. **13 Different Cards**: All 13 cards have different ranks (no pairs)

## Scoring System (Dem La)

### Penalty Points

Cards remaining in hand at game end are worth:
- Cards 3-10: Face value (3 = 3 points, 10 = 10 points)
- J: 11 points
- Q: 12 points
- K: 13 points
- A: 15 points
- 2: 20 points

### Dem La Multipliers

Based on player ranking (by penalty points):
- **1st place** (lowest penalties): -1.0x (wins money)
- **2nd place**: +0.5x (pays less)
- **3rd place**: +1.0x (pays normal)
- **4th place**: +1.5x (pays more)

### Monetary Conversion

```
winAmount = bet * penaltyMultiplier * penaltyPoints
```

For winners (negative multiplier), they receive: `bet + |winAmount|`
For losers (positive multiplier), they pay: `bet + winAmount`

## Round Management

### Round Flow

1. **Round Start**: First player (or last player to play) starts new round
2. **Turn Progression**: Players take turns clockwise
3. **Combination Play**: Player must beat current combination or pass
4. **Round End**: When all players pass, round ends
5. **New Round**: Previous round winner starts new round

### Game End Conditions

1. **Player Wins**: Player plays all cards
2. **Auto-Win**: Player has auto-win condition
3. **Surrender**: Player surrenders
4. **Game Timeout**: 10 minutes maximum game duration

## Timer System

### Turn Timer

- **Duration**: 15 seconds per turn
- **Auto-Action**: 
  - If valid combination exists: plays lowest valid combination
  - If no valid combination: auto-passes
- **AFK Handling**: After timeout, player marked as AFK, then surrendered

### Ready Timer

- Kicks inactive players who don't toggle ready
- Starts game when enough players ready

## Error Types

### `alreadyStarted`
Game has already started, cannot join

### `invalidCombination`
Cards played do not form a valid combination

### `cannotBeat`
Combination cannot beat current combination

### `mustPlayThreeOfSpades`
On first round, player with 3♠ must play it

### `notYourMove`
Not the current player's turn

### `notStarted`
Game has not started yet

### `notEnoughBalance`
Player balance is less than bet amount

### `unknownAction`
Invalid message type received

## State Schema

### MyState

```typescript
{
  bet: number,
  createdAt: number,
  minPlayers: number,
  maxPlayers: number,
  status: "waiting" | "playing" | "round_complete" | "ended",
  currentPlayer: number,
  lastPlayedPlayer: number,
  previousPlayer: number,
  maxRoundDuration: number,
  timer: number,
  gameTimeout: number,
  roundNumber: number,
  currentCombination: CombinationDataClass | null,
  passedPlayers: string[],
  players: Map<string, PlayerDataClass>,
  visitors: Map<string, PlayerClass>
}
```

### PlayerDataClass

```typescript
{
  info: {
    id: number,
    name: string,
    sessionId: string
  },
  status: "online" | "offline" | "afk",
  ready: boolean,
  lastActivity?: number,
  points?: number,
  winAmount?: number,
  penaltyPoints?: number,
  roundsWon?: number,
  playerState?: null | "passed" | "mustPlay",
  cards?: CardDataClass[],
  cardsCount?: number,
  isFirstGame?: boolean,
  referrerId?: number
}
```

### CombinationDataClass

```typescript
{
  cards: CardDataClass[],
  type: "single" | "pair" | "three" | "straight" | "four" | null,
  playerId: number,
  beatCount: number
}
```

## Examples

### Example: Playing a Pair

```typescript
// Client sends
{
  type: "playerPlayCards",
  cards: [
    { suit: "spades", rank: "5", value: 17.0 },
    { suit: "clubs", rank: "5", value: 18.0 }
  ]
}

// Server validates:
// 1. It's player's turn ✓
// 2. Cards form valid pair ✓
// 3. Can beat current combination ✓

// Server broadcasts to all clients
{
  ok: true,
  type: "playerPlayCards",
  cards: [...],
  playerFrom: "123456"
}
```

### Example: Passing Turn

```typescript
// Client sends
{
  type: "playerPassTurn"
}

// Server broadcasts
{
  ok: true,
  type: "playerPassTurn",
  playerFrom: "123456"
}
```

### Example: Round Completion

```typescript
// All players pass - Server broadcasts
{
  ok: true,
  type: "roundComplete",
  roundNumber: 2
}

// New round starts automatically
// Turn advances to next player
```

## Testing Recommendations

1. **Combination Validation**: Test all combination types
2. **Beating Logic**: Test same-type beating scenarios
3. **Round Transitions**: Test round completion and new round start
4. **Auto-Win**: Test all three auto-win conditions
5. **Scoring**: Test penalty calculation and Dem La multipliers
6. **Timer**: Test auto-pass and auto-play behaviors
7. **Edge Cases**: Test empty combinations, all players pass, last card

## Notes

- Cards are filtered per-client (players only see their own cards)
- Game state is synchronized in real-time via Colyseus
- All actions are validated server-side
- Timer handles auto-actions for inactive players
- Scoring is calculated at game end using penalty system

