# The words of the tool pages

One TOML file per category of the catalog, one table per tool. `scripts/sync.py` puts them on
each tool's page, card and Markdown, above the tool's own README. A tool with no table here
still gets a page, made from its signed manifest alone. `scripts/copy_check.py` checks the
rules below.

| Field | What it is | Rule |
|:--|:--|:--|
| `title` | What the tool is, in the words a person would search. The page's heading | 12 to 48 characters, unique, never the code name |
| `description` | The search result and the card | 80 to 155 characters, one or two full sentences, unique |
| `intro` | What it takes, what it gives back and why that is hard to do by hand | 25 to 75 words |
| `uses` | When someone needs it: concrete situations | 3 items, at most 18 words each |
| `ask` | What a person would type to their agent | 2 items, with real values the tool accepts |
| `limit` | The one limit that would mislead someone who did not know it | one sentence |
| `related` | Other tools of the catalog that go with it | 2 to 4 names |

Say only what the tool's README, schema or code says. Plain words, short sentences, sentence
case. No claims of "best", "powerful" or "easy", and no advice on health, law or money: the
tool computes, the person decides.
