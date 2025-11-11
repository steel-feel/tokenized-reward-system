# Phillip rewards (frontend)

A simple rewards DApp frontend where users earn PHIL tokens by completing learning activities and can transfer tokens between addresses. All state is simulated in browser localStorage (no backend/blockchain).

## Run with Bun

Prereq: Install Bun (`curl -fsSL https://bun.sh/install | bash`)

Development:

```bash
bun run dev
```

Build:

```bash
bun run build
```

Preview production build:

```bash
bun run preview
```

## App structure

- Dashboard: select/create current address, view balance, quick transfer.
- Rewards: activities tab with a DeFi quiz (3 MCQs, 10 PHIL per correct, once per address).

## Notes

- Tokens are imaginary and stored in localStorage under `phillip_rewards_state_v1`.
- Use any string as an address (e.g., `0xAlice`, `bob`).
