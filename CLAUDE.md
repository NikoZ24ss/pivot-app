@AGENTS.md

## Git discipline
- Commit after every verified feature or fix — not at the end of a
  long session. "Verified" means typecheck/lint clean and manually
  confirmed working, per this doc's existing verification habits.
- Small, scoped commits (one feature/fix per commit) with a clear
  message — not one giant commit covering unrelated work.
- Never leave more than one verified feature's worth of work
  uncommitted at a time. If you're about to start a new feature and
  the last one hasn't been committed yet, commit first.
- Check `git status` at the start of every session to confirm the
  working tree matches expectations before making changes.
