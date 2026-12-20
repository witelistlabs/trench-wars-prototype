# Trench Wars: design

A turn-based trading floor game. Players run a firm, hire staff and raid rival firms. Turns are scarce and refill over time.

Everything below marked **Built** exists in the rules module. Everything marked **Planned** is a design note and has no code. All numbers are untested starting values and live in `config/`. Planned items are only built once the core loop is shown to keep players coming back.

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

## Starting firm (Built)

A new firm has 1,000 capital, 50 junior analysts and 30 junior traders, which gives it a score of 1,950.

## Units (Built)

| Unit | Cost | Role |
|---|---|---|
| Junior analyst | 10 | 0.3 capital per turn |
| Senior analyst | 40 | 1.4 capital per turn, unlocks scouting |
| Junior trader | 15 | 5 attack, 5 defence |
| Risk manager | 30 | 12 defence, reduces trader casualties |

Recruiting costs 1 turn per batch of up to 50.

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
- Attack is the sum of trader attack, multiplied by a random value from 0.75 to 1.25. The attacker wins if attack is greater than the target's defence.
- A win takes 10% of the target's capital, capped at 25% of the attacker's own capital.
- The losing side loses 10% of its traders. Each risk manager cuts that by 1%, up to 30%. Fractions of a trader carry over between fights.
- The losing side loses 5 morale.
- Both sides get a combat log.

## New player protection (Built)

A new firm is shielded for 24 hours or until it first raids. A firm with no staff and little capital can claim a small recovery: ten analysts and five traders.

## Bot firms (Built, scheduler not built)

- 60 bot firms are spread across scores from 1,000 to 8,000, in three types. Turtles defend, raiders attack, and farmers hold capital with weak defence. Turtles are too weak in attack to beat a new firm.
- Bots keep their own state between raids and follow the same rules as players.
- Each player is intended to receive a bot raid every 6 to 12 hours. The function that picks the time exists. The job that runs the raids does not.
- A scripted tutorial bot with 40 analysts and no traders loses to any new player.

## Money

The prototype has no real-money purchases, no token and no randomised paid items. All capital is in-game.

## Planned: security and intelligence upgrades

Upgrades should change what a player can do, not just add to a number. Start with four or five, each with a trade-off:

- **Counter-intelligence:** makes a firm harder to scout, with a wider defence range and hidden capital.
- **Deep scouting:** shows a rival's exact defence and upgrades.
- **Vault:** cuts the share of capital a raid can take.
- **Desk expansion:** raises income, but raises the share of capital a raid can take.

Once counter-intelligence exists, scouting stops being free information and gets a limit or a cost.

## Planned: raid types

Raids gain a purpose beyond stealing capital. All types use the same eligibility rules (score band, shield, cooldown).

- **Treasury raid (current):** takes capital.
- **Intelligence raid:** takes no capital. It reveals a rival's exact numbers and upgrades for a limited time.
- **Sabotage:** takes no capital. It disables one of the target's upgrades for a short time.

Each type has its own turn cost and its own result in the combat log.

## Planned: weekly market events

One event per week, announced in advance, each changing one number for the week:

- Bull market: income up.
- Liquidity crisis: loot down.
- Crypto crash: casualties up.
- Central bank announcement: scouting costs more or less.

Events are settings in config, so they cost little to add.

## Planned: firm types

After reaching a set level, a firm picks a specialisation. Each has a real weakness, so the choice matters.

| Type | Strength | Weakness |
|---|---|---|
| Quant firm | Higher income from research | Weak defence |
| Hedge fund | Loses less capital in raids | Slower growth |
| Prop firm | More traders and higher attack | Higher casualties |
| Intelligence firm | Stronger scouting and counter-intelligence | Weaker raiding |
| Syndicate | Bonuses for group actions | Needs a fund to use them |

The three bot types are a rough early version of the same idea. Changing type later should cost something.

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
