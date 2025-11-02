# Tien Len (Dem La) Game Rules & Implementation

## Game Overview

Tien Len (Vietnamese Thirteen Cards) is a trick-taking card game for 2-4 players. Players are dealt 13 cards each and must play valid combinations to beat previous plays or pass their turn.

## Card System

### Deck
- **Total Cards**: 52 (standard deck)
- **Suits**: Spades (♠), Clubs (♣), Diamonds (♦), Hearts (♥)
- **Ranks**: 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A, 2

### Card Hierarchy

Cards are ranked from **3♠ (lowest)** to **2♠ (highest)**:

```
3♠ < 3♣ < 3♦ < 3♥ < 4♠ < 4♣ < ... < 2♥ < 2♠
```

**Suit Order** (within same rank): Spades > Clubs > Diamonds > Hearts
**Rank Order**: 3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < 2

### Card Value Calculation

```typescript
value = (rankValue - 1) * 4 + suitValue + 1
```

Where:
- Rank values: 3=1, 4=2, ..., 2=13
- Suit values: Spades=0, Clubs=1, Diamonds=2, Hearts=3

**Examples**:
- 3♠ = (1-1)*4 + 0 + 1 = **1.0** (lowest)
- 3♣ = (1-1)*4 + 1 + 1 = **2.0**
- 2♠ = (13-1)*4 + 0 + 1 = **49.0** (highest)
- 2♥ = (13-1)*4 + 3 + 1 = **52.0** (highest hearts)

## Valid Combinations

### 1. Single Card (1 card)
- Any single card
- **Beating**: Higher card value

**Examples**:
- Valid: `3♠`, `5♣`, `A♦`
- Invalid: N/A (all single cards are valid)

### 2. Pair (2 cards)
- Two cards of the same rank
- **Beating**: Pair with higher rank, or higher suit within same rank

**Examples**:
- Valid: `5♠, 5♣` (pair of 5s)
- Valid: `K♦, K♥` (pair of Kings)
- Invalid: `5♠, 6♣` (different ranks)
- Invalid: `5♠, 5♠` (same card twice - not possible in deck)

**Beating**:
- `5♠, 5♣` beats `4♠, 4♣` (higher rank)
- `5♠, 5♣` beats `5♦, 5♥` (higher suit for highest card)

### 3. Three of a Kind (3 cards)
- Three cards of the same rank
- **Beating**: Three with higher rank

**Examples**:
- Valid: `7♠, 7♣, 7♦` (three 7s)
- Invalid: `7♠, 7♣, 8♦` (not all same rank)

### 4. Four of a Kind (4 cards)
- Four cards of the same rank (one of each suit)
- **Beating**: Four with higher rank

**Examples**:
- Valid: `10♠, 10♣, 10♦, 10♥` (four 10s)

### 5. Straight (3+ cards)
- 3+ consecutive cards of the same suit
- Cards must be in sequence by rank
- **Special Sequences**:
  - A-2 sequence is valid
  - 2-3 sequence is invalid (2 is highest)

**Examples**:
- Valid: `3♠, 4♠, 5♠` (straight of 3s in spades)
- Valid: `9♦, 10♦, J♦, Q♦, K♦` (straight of 5 in diamonds)
- Valid: `A♣, 2♣` (A-2 sequence)
- Invalid: `3♠, 4♠, 6♠` (not consecutive - missing 5)
- Invalid: `3♠, 4♣` (different suits)
- Invalid: `2♠, 3♠` (2-3 sequence invalid)

**Beating**: Straight with higher highest card value

## Game Flow

### Initialization

1. **Deal Cards**: 13 cards to each player (52 total)
2. **Find Starter**: Player with 3♠ starts first round
3. **Round Counter**: Starts at 1

### Turn Structure

1. **Current Player Turn**:
   - Must play valid combination that beats current (if exists)
   - OR pass turn
   - If first round and player has 3♠, must play it

2. **After Play**:
   - Cards removed from hand
   - Combination becomes new current combination
   - Passed players list cleared
   - Turn advances clockwise

3. **After Pass**:
   - Player marked as passed
   - Turn advances clockwise
   - If all players pass → new round starts

### Round Completion

**Triggers**:
- All active players pass
- Only one player has cards remaining

**New Round**:
- Round counter increments
- Current combination cleared
- Passed players list cleared
- Last player to play starts new round (or first active player)

### Game End

**Win Conditions**:
1. Player plays all cards (wins immediately)
2. Player has auto-win condition
3. Player surrenders
4. Game timeout (10 minutes)

## Auto-Win Conditions

### 1. Six Pairs (12 cards)
Player has exactly 6 pairs:

**Example**:
```
3♠, 3♣, 5♦, 5♥, 7♠, 7♣, 9♦, 9♥, J♠, J♣, K♦, K♥, (one extra card)
```

### 2. Four Three-of-a-Kinds (12 cards)
Player has exactly 4 sets of three-of-a-kind:

**Example**:
```
3♠, 3♣, 3♦, 5♠, 5♣, 5♦, 7♠, 7♣, 7♦, 9♠, 9♣, 9♦, (one extra card)
```

### 3. Thirteen Different Cards (13 cards)
All 13 cards have different ranks (no pairs):

**Example**:
```
3♠, 4♣, 5♦, 6♥, 7♠, 8♣, 9♦, 10♥, J♠, Q♣, K♦, A♥, 2♠
```

**Auto-win is declared immediately** when detected after a card play.

## Scoring System (Dem La)

### Penalty Points

At game end, remaining cards in hand are worth:

| Card | Points |
|------|--------|
| 3-10 | Face value (3=3, 10=10) |
| J | 11 |
| Q | 12 |
| K | 13 |
| A | 15 |
| 2 | 20 |

**Example**:
- Hand: `5♠, 8♦, J♣, Q♥, 2♠`
- Penalty: 5 + 8 + 11 + 12 + 20 = **56 points**

### Dem La Multipliers

Players ranked by penalty points (ascending - lower is better):

| Position | Multiplier | Effect |
|----------|------------|--------|
| 1st (winner) | -1.0x | Receives money |
| 2nd | +0.5x | Pays less |
| 3rd | +1.0x | Pays normal |
| 4th | +1.5x | Pays more |

### Monetary Calculation

```
finalPenalty = basePenalty * multiplier
winAmount = bet * finalPenalty
```

**Winner**: Receives `bet + |winAmount|`
**Losers**: Pay `bet + winAmount`

**Example** (bet = 100):
- Player 1: 10 penalty points, 1st place → -10 * (-1.0) = +10 → wins 110 total
- Player 2: 30 penalty points, 2nd place → 30 * 0.5 = 15 → pays 115 total
- Player 3: 50 penalty points, 3rd place → 50 * 1.0 = 50 → pays 150 total
- Player 4: 80 penalty points, 4th place → 80 * 1.5 = 120 → pays 220 total

## Special Rules

### First Round - Three of Spades

- Player with 3♠ must start first round
- If player has 3♠, they must play it (can be single or part of combination)
- If no player has 3♠ (shouldn't happen), first player starts

### Exact Beat Requirement

- Must beat current combination with same type
- Cannot play different type even if higher value
- Example: Cannot beat a pair with a single card

### Round Progression

- Last player to play valid combination starts next round
- If that player has no cards, next active player starts
- Round continues until all pass or game ends

### Timer & Auto-Actions

**Turn Timer**: 15 seconds
- **Auto-Play**: Plays lowest valid combination if available
- **Auto-Pass**: Passes if no valid combination
- **AFK**: After timeout, player marked AFK, then surrendered

## Implementation Details

### Card Filtering

- Players only see their own cards (client-side filtering)
- Other players' card counts are visible
- Combination validation is server-side only

### State Synchronization

- Game state synced via Colyseus Schema
- Real-time updates to all clients
- Optimistic updates not recommended (server authoritative)

### Combination Finding Algorithm

The auto-play system finds valid combinations by:
1. Generating all possible combinations from player's cards
2. Filtering by valid combination types
3. Filtering by ability to beat current combination
4. Selecting combination with lowest highest card value

**Performance**: Optimized for 13-card hands, considers all combination types.

### Database Schema

Game records include:
- `gameType`: "tien_len_dem_la"
- `rounds`: Number of rounds played
- `finalHands`: Map of player ID → remaining cards
- `penalties`: Map of player ID → penalty points
- `players`: Array with penaltyPoints field

## Common Scenarios

### Scenario 1: Starting Game

1. 4 players join and ready up
2. Each receives 13 cards
3. Player with 3♠ is identified as starter
4. First round begins with that player

### Scenario 2: Playing and Beating

1. Player 1 plays: `3♠` (single)
2. Player 2 can beat with: `4♠`, `3♣`, `5♠`, etc.
3. Player 2 plays: `5♠, 5♣` (pair)
4. Player 3 must beat with pair of higher rank (cannot play single)

### Scenario 3: All Players Pass

1. Player 1 plays: `K♠, K♣` (pair)
2. Players 2, 3, 4 all pass
3. Round completes
4. Player 1 starts new round (can play any valid combination)

### Scenario 4: Game End by Win

1. Player 1 has 1 card remaining: `2♠`
2. Player 1 plays it (single)
3. Game ends immediately
4. Scoring calculated from remaining cards

### Scenario 5: Auto-Win

1. Player 2 has 6 pairs: `3♠3♣, 5♦5♥, 7♠7♣, 9♦9♥, J♠J♣, K♦K♥, + 1 extra`
2. Player 2 plays any card
3. Auto-win detected
4. Game ends immediately
5. Player 2 wins, others get penalties

## Best Practices

### For Players
- Count cards carefully (13 total)
- Plan combinations in advance
- Consider penalty points when passing
- Watch for auto-win opportunities

### For Developers
- Always validate combinations server-side
- Use card filtering for client privacy
- Handle timer edge cases (disconnects, etc.)
- Log game events for debugging
- Test all combination types thoroughly

## Variations

### Dem La (Current Implementation)
- Progressive multipliers based on position
- Standard penalty points
- All auto-win conditions enabled

### Future Variations
- **Tien Len Standard**: Fixed win amounts
- **Ba Cay**: 3-card variant
- **Dem La Progressive**: Accumulated penalties across rounds

