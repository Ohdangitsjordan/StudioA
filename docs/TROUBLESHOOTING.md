# Troubleshooting

Errors we've hit and how we fixed them. Newest at the bottom.

## PowerShell says "running scripts is disabled" when I type `npm`
PowerShell blocks the `npm.ps1` script by default.
**Fix:** type `npm.cmd` instead of `npm` (same for `npx.cmd`). Example: `npm.cmd run dev`.

## GitHub CLI login (`gh auth login`) didn't save
The GitHub CLI login kept failing to stick.
**Fix:** we don't need it. Git Credential Manager (comes with Git for Windows) signs in
through the browser the first time you `git push`, and remembers it. Use plain `git push`.

## Remotion skills are missing in Claude Code after a fresh download of the project
Claude Code reads skills from `.claude/skills`, which is a link to `.agents/skills`.
Git doesn't store links, so a fresh copy doesn't have it.
**Fix:** run `npm.cmd install` (it recreates the link automatically).

## `npm audit` says "6 high severity vulnerabilities"
They all come from `ws`, a library Remotion uses only on your own computer for the Studio
preview and rendering. Nothing ships to viewers, so it doesn't matter for us.
**Don't** run `npm audit fix --force`: it downgrades Remotion to a 2022 version and breaks
the project. The warning goes away when Remotion updates (`npm.cmd run upgrade`).
