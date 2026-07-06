# Contributing

## Development Setup

```bash
git clone https://github.com/roam/roam.git
cd roam
pnpm install
cp .env.example .env.local
pnpm dev
```

## Code Style

- TypeScript strict mode — no `any`
- ESLint + Prettier — run `pnpm lint` before committing
- Functional components with hooks (no class components)
- Server components by default, client components only when needed
- Named exports for all components and utilities

## Pull Request Process

1. Create a branch from `main`: `feature/your-feature-name` or `fix/your-fix-name`
2. Write tests for new functionality
3. Ensure all existing tests pass
4. Run `pnpm typecheck` and `pnpm lint` — zero errors required
5. Create PR with description of changes
6. Request review from at least one team member
7. Squash merge when approved

### PR Template

```markdown
## Description
Brief description of changes

## Type
- [ ] Feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Documentation
- [ ] Test

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests pass
- [ ] Manual testing completed

## Checklist
- [ ] pnpm typecheck passes
- [ ] pnpm lint passes
- [ ] pnpm test passes
- [ ] pnpm build passes
- [ ] Documentation updated
- [ ] No secrets committed
```

## Commit Convention

Follow conventional commits: `type(scope): description`

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `test`: Tests
- `refactor`: Code refactoring
- `style`: Formatting
- `chore`: Maintenance

## Branch Naming

- `feature/*` — New features
- `fix/*` — Bug fixes
- `docs/*` — Documentation
- `refactor/*` — Code refactoring
- `test/*` — Test additions

## Code Review

- All PRs require at least one approval
- Reviewers check: correctness, security, performance, accessibility, test coverage
- Address all review comments before merge
