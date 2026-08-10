"""Tower game logic for Monkey Tower Casino bot."""
import random


class TowerGame:
    FLOORS = 9

    COLS = {
        "easy":   3,
        "medium": 4,
        "hard":   2,
    }

    SNAKES = {
        "easy":   1,
        "medium": 2,
        "hard":   1,
    }

    MULTIPLIERS = {
        "easy":   1.18,
        "medium": 1.28,
        "hard":   1.45,
    }

    def __init__(self, user_id: int, mode: str = "medium", bet: float = 1.0, seed: str = None):
        self.user_id      = user_id
        self.mode         = mode
        self.bet          = bet
        self.floor        = 0
        self.finished     = False
        self.lost         = False
        self.user_choices = {}

        cols = self.COLS.get(mode, 3)

        # Build the layout: True = safe (🌴), False = snake (🐍)
        # Each row has exactly 1 snake regardless of difficulty.
        # If a provably-fair seed hash is provided, use a seeded RNG so the
        # layout is deterministic and verifiable; otherwise fall back to the
        # global random module (backwards-compat / non-PF games).
        snakes = self.SNAKES.get(mode, 1)
        rng = random.Random(seed) if seed else random
        self.layout = []
        for _ in range(self.FLOORS):
            row = [True] * cols
            snake_cols = rng.sample(range(cols), snakes)
            for sc in snake_cols:
                row[sc] = False
            self.layout.append(row)

    def num_cols(self) -> int:
        return self.COLS.get(self.mode, 3)

    def current_multiplier(self) -> float:
        m = self.MULTIPLIERS.get(self.mode, 1.28)
        return round(m ** self.floor, 4) if self.floor > 0 else 1.0

    def current_payout(self) -> float:
        return round(self.bet * self.current_multiplier(), 2)

    def click_tile(self, col: int) -> dict:
        """
        Click a tile on the current floor.
        Returns a dict:
          {
            'success': bool,   # True = safe, False = snake
            'tile':    str,    # '🌴' or '🐍'
            'won':     bool,   # True only when all floors completed safely
            'message': str,    # human-readable result
          }
        """
        if self.finished or self.lost:
            return {'success': False, 'tile': '🐍', 'won': False,
                    'message': 'Game is already over.'}

        safe = self.layout[self.floor][col]
        self.user_choices[self.floor] = col

        if not safe:
            self.lost     = True
            self.finished = True
            return {
                'success': False,
                'tile':    '🐍',
                'won':     False,
                'message': '🐍 You found the snake and lost.',
            }

        self.floor += 1
        if self.floor >= self.FLOORS:
            # Reached the top!
            self.finished = True
            return {
                'success': True,
                'tile':    '🍌',
                'won':     True,
                'message': '🍌 You climbed to the top and won!',
            }

        return {
            'success': True,
            'tile':    '🌴',
            'won':     False,
            'message': '🌴 Safe! Keep climbing!',
        }

    def cashout(self) -> float:
        """Cash out and return the payout amount."""
        self.finished = True
        return self.current_payout()
