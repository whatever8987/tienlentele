# Tien Len Testing Guide

## Overview

This guide provides comprehensive test cases and expected behaviors for the Tien Len (Dem La) game backend.

## Test Structure

Tests are organized by functionality:

1. **Card System Tests** - Card creation, value calculation, sorting
2. **Combination Validation Tests** - Valid/invalid combinations
3. **Beating Logic Tests** - Combination comparison rules
4. **Game Flow Tests** - Turn progression, round management
5. **Scoring Tests** - Penalty calculation, Dem La multipliers
6. **Edge Case Tests** - Auto-wins, timeouts, errors

## Test Setup

### Prerequisites

```bash
# Install testing dependencies (if not already installed)
cd backend
yarn add -D @colyseus/testing jest @types/jest ts-jest
```

### Test Configuration

Create `backend/jest.config.js`:

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@actions/(.*)$': '<rootDir>/src/actions/$1',
    '^@helpers/(.*)$': '<rootDir>/src/helpers/$1',
    '^@typings/(.*)$': '<rootDir>/src/typings/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
  },
};
```

## Test Cases

### 1. Card System Tests

#### Test: Card Value Calculation

**Test**: Verify card values are calculated correctly

**Cases**:
- 3♠ should have value 1.0 (lowest)
- 2♠ should have value 49.0 (highest)
- 3♣ should be higher than 3♠
- Same rank different suits should have correct ordering

**Expected**:
```typescript
calculateCardValue("3", "spades") === 1.0
calculateCardValue("2", "spades") === 49.0
calculateCardValue("3", "clubs") === 2.0
calculateCardValue("3", "hearts") === 4.0
```

#### Test: Card Sorting

**Test**: Verify cards are sorted correctly for Tien Len

**Cases**:
- Sort by suit first (spades > clubs > diamonds > hearts)
- Then by rank within suit
- Verify entire deck sorted correctly

**Expected**:
```
[3♠, 3♣, 3♦, 3♥, 4♠, 4♣, ..., 2♠, 2♣, 2♦, 2♥]
```

### 2. Combination Validation Tests

#### Test: Single Card

**Test**: Validate single card combinations

**Cases**:
- Any single card is valid
- All 52 cards should be valid singles

**Expected**: All return `"single"`

#### Test: Pair

**Test**: Validate pair combinations

**Cases**:
- ✅ Valid: `5♠, 5♣` (same rank)
- ✅ Valid: `K♦, K♥` (same rank)
- ❌ Invalid: `5♠, 6♣` (different ranks)
- ❌ Invalid: `5♠, 5♠` (duplicate - impossible)
- ❌ Invalid: `5♠` (only one card)

**Expected**: Returns `"pair"` for valid, `null` for invalid

#### Test: Three of a Kind

**Test**: Validate three-of-a-kind combinations

**Cases**:
- ✅ Valid: `7♠, 7♣, 7♦`
- ❌ Invalid: `7♠, 7♣, 8♦` (not all same rank)
- ❌ Invalid: `7♠, 7♣` (only 2 cards)

**Expected**: Returns `"three"` for valid, `null` for invalid

#### Test: Four of a Kind

**Test**: Validate four-of-a-kind combinations

**Cases**:
- ✅ Valid: `10♠, 10♣, 10♦, 10♥`
- ❌ Invalid: `10♠, 10♣, 10♦` (only 3 cards)
- ❌ Invalid: `10♠, 10♣, 10♦, 11♥` (not all same rank)

**Expected**: Returns `"four"` for valid, `null` for invalid

#### Test: Straight

**Test**: Validate straight combinations

**Cases**:
- ✅ Valid: `3♠, 4♠, 5♠` (consecutive, same suit)
- ✅ Valid: `9♦, 10♦, J♦, Q♦, K♦` (5 cards)
- ✅ Valid: `A♣, 2♣` (A-2 sequence valid)
- ❌ Invalid: `3♠, 4♠, 6♠` (not consecutive)
- ❌ Invalid: `3♠, 4♣` (different suits)
- ❌ Invalid: `2♠, 3♠` (2-3 sequence invalid)

**Expected**: Returns `"straight"` for valid, `null` for invalid

### 3. Beating Logic Tests

#### Test: Single Card Beating

**Test**: Verify single card beating logic

**Cases**:
- `4♠` beats `3♠` (higher value)
- `3♣` beats `3♠` (same rank, higher suit)
- `3♠` does NOT beat `4♠` (lower value)
- `3♠` does NOT beat `3♠` (equal value)

**Expected**: Returns `true` for valid beats, `false` for invalid

#### Test: Pair Beating

**Test**: Verify pair beating logic

**Cases**:
- `5♠, 5♣` beats `4♠, 4♣` (higher rank)
- `5♠, 5♣` beats `5♦, 5♥` (same rank, higher suit)
- `5♠, 5♣` does NOT beat `6♠, 6♣` (lower rank)
- Cannot beat pair with single (different type)

**Expected**: Type must match, then compare values

#### Test: Straight Beating

**Test**: Verify straight beating logic

**Cases**:
- `4♠, 5♠, 6♠` beats `3♠, 4♠, 5♠` (higher highest card)
- `3♣, 4♣, 5♣` beats `3♦, 4♦, 5♦` (same ranks, higher suit)
- Same-length straights compared by highest card
- Different-length straights cannot beat each other

**Expected**: Same length required, compare by highest card

### 4. Game Flow Tests

#### Test: Game Initialization

**Test**: Verify game starts correctly

**Setup**:
- 4 players join room
- All toggle ready
- Game auto-starts

**Expected**:
- Each player receives 13 cards
- Player with 3♠ is current player
- Round number is 1
- Status is "playing"
- Current combination is null

#### Test: First Round - Three of Spades Rule

**Test**: Verify 3♠ rule on first round

**Cases**:
- Player with 3♠ must play it (can be single or part of combination)
- Cannot play other cards if has 3♠
- Error if player with 3♠ tries to play without it

**Expected**: Returns `mustPlayThreeOfSpades` error if violation

#### Test: Turn Progression

**Test**: Verify turns advance correctly

**Cases**:
- After player plays, turn advances clockwise
- After player passes, turn advances clockwise
- Turn wraps around (player 4 → player 1)

**Expected**: Current player updates correctly

#### Test: Round Completion

**Test**: Verify round ends when all players pass

**Setup**:
- Player 1 plays combination
- Players 2, 3, 4 all pass

**Expected**:
- Round completes
- Round number increments
- Current combination cleared
- Passed players cleared
- Last player to play starts new round

#### Test: Game End - Player Wins

**Test**: Verify game ends when player plays all cards

**Setup**:
- Player has 1 card remaining
- Player plays it

**Expected**:
- Game ends immediately
- Status becomes "ended"
- Scoring calculated
- Game record saved

### 5. Scoring Tests

#### Test: Penalty Point Calculation

**Test**: Verify penalty points calculated correctly

**Cases**:
- Cards 3-10: Face value
- J: 11 points
- Q: 12 points
- K: 13 points
- A: 15 points
- 2: 20 points

**Example**:
```
Hand: [5♠, 8♦, J♣, Q♥, 2♠]
Expected: 5 + 8 + 11 + 12 + 20 = 56 points
```

#### Test: Dem La Multipliers

**Test**: Verify multipliers applied correctly

**Setup**: 4 players with penalties [10, 30, 50, 80]

**Expected**:
- Player 1 (10 pts, 1st): -1.0x → -10 final → wins money
- Player 2 (30 pts, 2nd): +0.5x → +15 final → pays less
- Player 3 (50 pts, 3rd): +1.0x → +50 final → pays normal
- Player 4 (80 pts, 4nd): +1.5x → +120 final → pays more

#### Test: Monetary Conversion

**Test**: Verify bet + penalty = total payment

**Setup**: Bet = 100, Player has 50 penalty points, multiplier 1.0x

**Expected**:
- winAmount = 100 * 1.0 * 50 = 5000
- Total = 100 + 5000 = 5100

**Winner (negative multiplier)**:
- winAmount = 100 * (-1.0) * 10 = -1000
- Total = 100 + |-1000| = 1100 (receives money)

### 6. Edge Case Tests

#### Test: Auto-Win - Six Pairs

**Test**: Verify 6 pairs auto-win detected

**Setup**:
- Player has 6 pairs + 1 extra card (13 total)

**Expected**:
- Auto-win detected after any play
- Game ends immediately
- Player wins

#### Test: Auto-Win - Four Three-of-a-Kinds

**Test**: Verify 4 three-of-a-kinds auto-win detected

**Setup**:
- Player has 4 sets of three + 1 extra card (13 total)

**Expected**:
- Auto-win detected
- Game ends immediately

#### Test: Auto-Win - Thirteen Different

**Test**: Verify 13 different cards auto-win detected

**Setup**:
- Player has 13 cards, all different ranks

**Expected**:
- Auto-win detected
- Game ends immediately

#### Test: All Players Pass

**Test**: Verify round ends when all players pass

**Setup**:
- All 4 players pass consecutively

**Expected**:
- Round completes
- New round starts
- Last player to play starts new round

#### Test: Timer Auto-Actions

**Test**: Verify timer handles timeout correctly

**Setup**:
- Player turn times out (15 seconds)

**Expected**:
- If valid combination exists: plays lowest valid
- If no valid combination: auto-passes
- If still inactive: marked AFK, then surrendered

#### Test: Game Timeout

**Test**: Verify game ends after 10 minutes

**Setup**:
- Game running for 10+ minutes

**Expected**:
- Game ends
- Scoring calculated from current state
- Game record saved

#### Test: Player Disconnect

**Test**: Verify player disconnect handled

**Setup**:
- Player disconnects during game

**Expected**:
- Player marked offline
- Turn advances
- If all disconnect: room disconnects
- If game active: player surrendered after timeout

#### Test: Invalid Combinations

**Test**: Verify invalid combinations rejected

**Cases**:
- Wrong type (trying to beat pair with single)
- Invalid combination structure
- Cards not in player's hand
- Not player's turn

**Expected**: Appropriate error returned

## Running Tests

### Unit Tests

```bash
cd backend
yarn test
```

### Integration Tests

```bash
cd backend
yarn test:integration
```

### Test Coverage

```bash
cd backend
yarn test:coverage
```

## Test File Structure

```
backend/src/
├── __tests__/
│   ├── card/
│   │   ├── cardValue.test.ts
│   │   └── sortCards.test.ts
│   ├── combinations/
│   │   ├── validation.test.ts
│   │   └── beating.test.ts
│   ├── game/
│   │   ├── startGame.test.ts
│   │   ├── roundManagement.test.ts
│   │   └── scoring.test.ts
│   └── rules/
│       └── autoWin.test.ts
```

## Continuous Testing

### Pre-commit Hooks

Tests should run before commits:

```bash
# .husky/pre-commit
yarn test
```

### CI/CD Integration

Add to CI pipeline:

```yaml
test:
  script:
    - cd backend && yarn test
    - cd common && yarn test
```

## Debugging Tests

### Common Issues

1. **Schema Serialization**: Colyseus Schema requires proper serialization
2. **Async Operations**: Ensure proper async/await handling
3. **State Mutation**: Avoid direct state mutation, use room methods

### Test Helpers

Create test utilities:

```typescript
// test/helpers.ts
export function createMockRoom(): MyRoom {
  // Mock room creation
}

export function createMockPlayer(): PlayerDataClass {
  // Mock player creation
}

export function createMockCard(suit: string, rank: string): CardDataClass {
  // Mock card creation
}
```

## Performance Testing

### Load Testing

Use `@colyseus/loadtest` for load testing:

```typescript
import { loadtest } from "@colyseus/loadtest";

loadtest({
  server: "http://localhost:2567",
  room: "MyRoom",
  numClients: 100,
  // ...
});
```

## Manual Testing Checklist

### Basic Flow

- [ ] 4 players can join room
- [ ] All players can toggle ready
- [ ] Game starts automatically
- [ ] Each player receives 13 cards
- [ ] Player with 3♠ starts first round

### Gameplay

- [ ] Players can play valid combinations
- [ ] Players can pass turn
- [ ] Turn advances correctly
- [ ] Rounds complete when all pass
- [ ] New rounds start correctly

### Scoring

- [ ] Penalty points calculated correctly
- [ ] Dem La multipliers applied
- [ ] Monetary amounts correct
- [ ] Winners receive money
- [ ] Losers pay correctly

### Edge Cases

- [ ] Auto-wins detected
- [ ] Timer auto-actions work
- [ ] Disconnects handled
- [ ] Errors returned appropriately

## Success Criteria

All tests should pass:
- ✅ 100% combination validation coverage
- ✅ All beating scenarios tested
- ✅ All scoring scenarios tested
- ✅ All edge cases handled
- ✅ No memory leaks
- ✅ Performance within acceptable limits

