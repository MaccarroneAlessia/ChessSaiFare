export type EvaluationResult = {
  bestMove: string;
  scoreCp: number | null;
  mate: number | null;
  depth: number | null;
};

/** Port: anything that can suggest the best move for a position. */
export interface ChessEngine {
  /** `skill` goes from 0 (weakest) to 20 (full strength, the default). */
  evaluate(fen: string, depth?: number, skill?: number): Promise<EvaluationResult>;
  dispose(): void;
}

/** Raised when the engine does not answer in time or cannot start. Callers show a fallback. */
export class EngineUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EngineUnavailableError';
  }
}
