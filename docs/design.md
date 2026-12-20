# Trench Wars: design

A turn-based trading floor game. Players run a firm, hire staff and raid rival firms. Turns are scarce and refill over time.

Everything below marked **Built** exists in the rules module. Everything marked **Planned** is a design note and has no code. All numbers are untested starting values and live in `config/`.

## Core loop

1. Turns refill over time.
2. Spend capital and turns to recruit staff.
3. Staff produce capital.
4. Scout a rival, then raid it for capital.
5. Defend your floor and recover from losses.
6. Climb the score ranking.

## Turns and income (Built)

- 2 turns refill every 2 minutes, up to a cap of 40.
- Offline catch-up is capped at 24 hours.
- Staff income is paid for every turn refilled, and keeps paying while the turn bank is full.

## Units (Built)

| Unit | Cost | Role |
|---|---|---|
| Junior analyst | 100 | 3 capital per turn |
| Senior analyst | 400 | 14 capital per turn, unlocks scouting |
| Junior trader | 150 | 5 attack, 5 defence |
| Risk manager | 300 | 12 defence, reduces trader casualties |

Recruiting costs 1 turn per batch of up to 10.

## Morale (Built)

- Morale starts at 100 and drops 0.1 every 2 minutes.
- Below 70, income scales down in proportion to morale.
- A lost raid costs 5 morale.
- A coffee round costs 50 capital and 1 turn and restores 10 morale. It can't be bought at full morale.
- Morale affects income only. It does not affect combat, and staff never quit because of it.

## Score (Built)

Score is capital plus the recruitment cost of all staff. Hiring does not change a firm's score. Score decides who can raid whom and the ranking.

## Scouting (Built)

A scout costs 1 turn and needs a senior analyst. It shows a rival's capital rounded to the nearest 100, a defence range of 15% either side, its score and whether it is shielded.

## Raiding (Built)

- A raid costs 3 turns and needs at least one trader.
- The target must be within 30% of the attacker's score, must not be shielded, and must not have been raided by the attacker in the last 30 minutes.
- Attack is the sum of trader attack, multiplied by a random value from 0.85 to 1.15. The attacker wins if attack is greater than the target's defence.
- A win takes 10% of the target's capital, capped at 25% of the attacker's own capital.
- The losing side loses 10% of its traders. Each risk manager cuts that by 10%, up to 30%. Fractions of a trader carry over between fights.
- The losing side loses 5 morale.
- Both sides get a combat log.

## New player protection (Built)

A new firm is shielded for 24 hours or until it first raids. A firm with no staff and little capital can claim a small recovery: one analyst and one trader.

## Bot firms (Built, scheduler not built)

- 60 bot firms are spread across scores from 1,000 to 8,000, in three types. Turtles defend, raiders attack, and farmers hold capital with weak defence.
- Bots keep their own state between raids and follow the same rules as players.
- Each player is intended to receive a bot raid every 6 to 12 hours. The function that picks the time exists. The job that runs the raids does not.
- A scripted tutorial bot loses to any new player.

## Money

The prototype has no real-money purchases, no token and no randomised paid items. All capital is in-game.

## Planned: defensive upgrade

One purchasable defence upgrade, so capital has a second use besides recruiting.

## Planned: expansion and territory

- Firms grow from one floor to several floors, buildings and districts. A floor raises a firm's staff cap and income.
- Higher districts pay more and cost more to hold.
- A large raid win can seize one floor. Every firm keeps one floor that can't be seized.
- A seized floor is permanent within a season unless reclaimed. Reclaim routes: a counter-raid while the new owner is weakened, a buy-back at a cost, or a short comeback objective.
- Later, groups of firms could hold a building together.

## Planned: the Regulator

A player-triggered brake on dominant firms.

- A firm can only be reported once it crosses a public dominance line, such as a share of a district's floors.
- Only firms that the target has raided, or that share its district, can file. Filing costs capital and a turn.
- An investigation opens when several different firms file within a set window, for example three firms in 48 hours.
- The target sees a public countdown and takes reduced income or loot. It can settle early or divest voluntarily.
- If the firm is still over the line at the end, it must give up a floor, which goes to a bidding pool. Fees and fines go to the smallest firms in the district.
- A dismissed case costs the filers their fee and puts a cooldown on refiling against that firm.
- Only human players can file. Bots never do.
