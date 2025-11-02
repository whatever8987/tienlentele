import { setTimer } from "@helpers/setTimer"
import { updateMetadata } from "@helpers/updateMetadata"
import { updateUser } from "@helpers/updateUser"
import config from "@typings/config"
import { MyRoom } from "@typings/room"
import { CardDataClass } from "common"
import { calculateCardValue } from "common/utils"
import { Game } from "common/database"
import { shuffle, sortTienLenCards } from "common/utils"
import { findPlayerWithThreeOfSpades } from "./tienLenRules"

/**
 * Build a standard 52-card deck for Tien Len
 */
function buildTienLenDeck(): CardDataClass[] {
  const suits: Array<"hearts" | "diamonds" | "clubs" | "spades"> = [
    "hearts",
    "diamonds",
    "clubs",
    "spades"
  ]
  const ranks: Array<
    "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A" | "2"
  > = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"]

  const deck: CardDataClass[] = []

  for (const suit of suits) {
    for (const rank of ranks) {
      const value = calculateCardValue(rank, suit)
      deck.push(new CardDataClass(suit, rank, value))
    }
  }

  return deck
}

export async function startGame(room: MyRoom): Promise<void> {
  // Build 52-card deck
  const deck = buildTienLenDeck()

  // Shuffle deck
  const shuffledDeck = shuffle(deck)

  // Deal 13 cards to each player
  const playersArray = Array.from(room.state.players.values())
  let cardIndex = 0

  playersArray.forEach((player) => {
    const playerCards = shuffledDeck.slice(cardIndex, cardIndex + 13)
    player.cards = sortTienLenCards(playerCards) as any
    player.cardsCount = player.cards.length
    player.ready = false
    player.penaltyPoints = 0
    player.roundsWon = 0
    cardIndex += 13
  })

  // Find player with 3♠ to start
  const startingPlayer = findPlayerWithThreeOfSpades(room.state.players)
  if (!startingPlayer) {
    // Fallback: use first player if no one has 3♠ (shouldn't happen)
    room.state.currentPlayer = playersArray[0].info.id
  } else {
    room.state.currentPlayer = startingPlayer.info.id
  }

  // Initialize game state
  room.state.currentCombination = null
  room.state.passedPlayers.clear()
  room.state.roundNumber = 1
  room.state.lastPlayedPlayer = room.state.currentPlayer
  room.state.previousPlayer = 0

  room.state.status = "playing"
  await room.lock()
  updateMetadata(room)

  setTimer(room, room.state.currentPlayer, "playerPlaying")

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access
  await Promise.all([
    ...playersArray.map((player) =>
      updateUser(player.info.id, {
        $inc: { balance: -room.state.bet }
      }).then(async () => {
        if (player.isFirstGame && player.referrerId)
          await updateUser(player.referrerId, {
            $inc: {
              balance: config.REFERRAL_BONUS,
              referralAccrual: config.REFERRAL_BONUS
            }
          })
      })
    ),
    Game.create({
      bet: room.state.bet,
      createdAt: new Date(),
      id: room.roomId,
      players: playersArray.map((player) => ({ id: player.info.id })),
      status: "started",
      tax: 0
    })
  ])
}
