# makefun-nested-json-flattener-edb791ce-v3

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Zikri167/makefun-nested-json-flattener-edb791ce-v3/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Zikri167/makefun-nested-json-flattener-edb791ce-v3/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.

The program runs as node main.ts under Node.js 22. It reads the single JSON
file in the input directory, flattens nested plain objects into dotted column
names, sorts the columns with the JavaScript default string sort, and writes
the CSV table with LF line ends to the output directory. Arrays stay as
compact JSON text in one cell, null and missing fields are empty cells, and a
field is quoted exactly when it holds a comma, a double quote, a line feed,
or a carriage return, with inner double quotes doubled.

Design: JSON.parse for decoding, a trie of key paths so each distinct path is
resolved to a column once (dotted keys merge with the nested path of the same
name), flat arrays of cell columns and cell text, then either dense row joins
or, for very sparse tables, per-row sorted cells with cached comma runs.
Output is written in large synchronous chunks. The optimizing JIT is disabled
and the young generation is enlarged through the node:v8 module, because each
run is short and cold: measured locally, optimizer compilation cost more CPU
than it saved. The process exits explicitly after the final synchronous write
to skip heap teardown.

License: MIT, see the LICENSE file.

---

<sub>Entered on [make.fun](https://make.fun/?ref=63s6rw9w&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
