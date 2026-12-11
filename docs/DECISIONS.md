# Decisions

One line each: decision - why - trade-off.

- D-001 LF line endings enforced via .gitattributes - Windows CRLF would break the shell commit hook and add diff noise - none material.
- D-002 Commits go through `git commit -F <file> --cleanup=verbatim` - default cleanup collapses the two blank lines before the trailer - commits must use that route (the hook warns otherwise).
- D-003 commit-msg hook warns, never blocks - brief requires a warning only - a missing trailer is still possible if the warning is ignored.
- D-004 Requirements files pinned from `pip freeze` (transitive deps included) - reproducible installs - longer files.
- D-005 Each dependency is added in the phase that first uses it - keeps the dependency list honest - more small installs.
- D-006 pydantic-settings for env config - typed, validated settings - one extra dependency.
