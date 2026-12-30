import type { Game } from "./activity";
import type { Item } from "./expedition";
import { earthGames } from "./earthGames";
import { orbitGames } from "./orbitGames";
import { rockGames } from "./rockGames";
import { marsGames } from "./marsGames";

export const games: Record<Exclude<Item, "dawn" | "crater">, Game> = { ...earthGames, ...orbitGames, ...rockGames, ...marsGames };
