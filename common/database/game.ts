import { InferSchemaType, model, Schema } from "mongoose"

const gameSchema = new Schema({
  bet: Number,
  createdAt: Date,
  id: String,
  lastActivity: Date,
  players: [
    {
      _id: false,
      id: Number,
      points: Number,
      surrender: Boolean,
      winAmount: Number,
      penaltyPoints: Number
    }
  ],
  status: {
    enum: ["started", "surrender", "ended"],
    type: String
  },
  tax: Number,
  gameType: String, // "tien_len_dem_la"
  rounds: Number, // Number of rounds played
  finalHands: Schema.Types.Mixed, // Record<string, Card[]>
  penalties: Schema.Types.Mixed // Record<string, number>
})

export type IGame = InferSchemaType<typeof gameSchema>

export const Game = model("Game", gameSchema)
