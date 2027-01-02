# Myline

**Do not send the whole table to everyone. Send each person their own row.**

[العربية](README.ar.md)

![Myline: a table, and one of its rows as a card for its person](brand/share-en.png)

Paste a table, or open an Excel file. You get one picture per row, named after the person: grades, shifts, dues. Then you send each picture yourself.

**[Try it](https://jssrom.github.io/myline/en/)** · [In Arabic](https://jssrom.github.io/myline/) · [What it is, in ten seconds](https://jssrom.github.io/myline/en/about.html)

> **Early version.** It works and it is tested, but only on invented tables so far. Look at the pictures before you send them.

## What it does

| | |
|---|---|
| **One picture per person** | Nobody sees anybody else's row. Two people with the same name get two pictures and a warning. |
| **A message for each person** | With a phone or e-mail column, each person gets a button. It opens WhatsApp or your mail with their number and their own row already written, and you press send. One big button takes you from each person to the next. |
| **The card in a link** | The message carries a link that opens that person's card. The card is inside the link itself, after the `#`, and it can be switched off. |
| **The check, in sight** | Every card is compared with its row, and the page says so: "30 cards match 30 rows ✓". If one differs, nothing comes out. |
| **A mend** | A row changed after you sent it? The mend goes to that person alone. |
| **Numbers kept once** | Paste your names and numbers once, and tables without phones work too. A name with two numbers is asked about, never guessed. |
| **Everybody in one press** | After a [setup you do once](src/postman.js), one press sends to all of them, from your own Gmail or through WhatsApp's official service. Nobody gets the same message twice. |
| **The month, kept on your device** | Only if you ask. Next month the same names and numbers are there, nobody has paid yet, and what somebody still owed is in a column of its own. After the first yes, new months are kept by themselves, and the page asks for a copy when the last one is old. One file hands it all to the next manager. |
| **The record** | To whom, what, when, and by whom. It goes with the month, and opens in Excel. |
| **Several people, one month** | The shared month lies in the organisation's own Google account, not with us. Each person has a key of their own, and can be let out again. When two write down one payment, it is counted once, and the second is told. |
| **Your organisation's name** | On every picture, receipt and message. |
| **Templates** | Nine Excel files for buildings, human resources, and private schools, in Arabic and English. |
| **From WhatsApp, on Android** | Install the page, and an Excel file can be shared to it straight from a chat. iPhone does not allow this. |
| **Who paid?** | One press on a name. What is left is worked out, and a numbered receipt is ready to send. |
| **How to pay, and a reply in one press** | Only those who owe see how to pay. "It reached me" and "I have paid" are links that write to you. |
| **Who is away today** | Press the names, and only their families are written to. |
| **Messy tables** | A sum at the bottom, a note under it, headings on two lines or again on every page: they are not people, and the page says what it left out. |
| **One department only** | With a department, team, or branch column, choose the engineers, and every picture and message is for them alone. |
| **Only the ones it concerns** | Who still has to pay, whose membership ends this week, whose row changed, or a condition of your own. A cell it cannot read is named, not guessed. |
| **Words for some of them** | "Well done" above 90, or one sentence for the engineers and another for sales. |
| **What each person had before** | Add the older table, and a card says `73 ▲ was 60`. Two people with one name are never compared. |
| **Mistakes in the shifts** | Too little rest between two shifts, a place with nobody, one person twice. |
| **A table for each head of department** | Each gets their own department and nothing of another. |
| **The sums, without a name** | What was collected, what was spent, and what is left. |
| **The reader's language** | Add a `Language` column, and each card comes out in Arabic, English, Urdu, Hindi or Bengali. Words that are not in the [list](src/words.js) stay as they are, and you can add your own. Nothing is guessed. |
| **One picture of it all** | With the size the text will have on a phone, and a warning if it is too small to read. |
| **What changed** | Paste last week's table too, and every number that went up or down is marked. |
| **A calendar for each person** | A row of shifts becomes events in the phone's calendar, with an alarm before each shift. |
| **Your logo** | On every picture. |
| **A code that gives the table back** | On the picture of the whole table, for one that is printed or put on a wall. Everybody who scans it reads all of it. |

Excel files are read as they look: `1.800` stays `1.800`, and what is hidden in the file stays hidden. `.xlsx`, `.xls`, `.ods` and `.csv` all open.

## The table stays with you

The page has no server and no account, and it asks no other site for anything, not even for its fonts. Its [first lines](index.html) tell the browser to refuse every request (`connect-src 'none'`), and a [test](tests/page.test.mjs) checks that it does.

Nothing is kept either, unless you press "keep this month" or paste your list of numbers. Then it is in this browser alone, unless you share it with your team: then it goes to your organisation's Google account, and everybody you invited sees it. Safari may forget it after a week without a visit, so take the file as a copy.

Something leaves only when you send it:

- The WhatsApp and e-mail buttons open that app with the message in it.
- The links to Myline itself (the card and the calendar) keep everything after the `#`, which a browser never sends to a server.
- Sending to everybody happens in a small page of its own, [post.html](post.html). It can reach your own Google account and nothing else. We tried it against a stand-in for Google and WhatsApp, not yet against a real account, so send the first one to yourself.

## Run it

```
npm start
```

Then open `http://127.0.0.1:8080`. There is nothing to install.

`npm run build` puts the site that people open into `dist/`. The live site is on GitHub Pages: the contents of `dist/` go onto the `gh-pages` branch, and a push to `main` does not change it. The number for support goes into [src/config.js](src/config.js).

**The English page is made, not written.** [tools/english.js](tools/english.js) takes the Arabic page and puts the words of [tools/english.json](tools/english.json) in it. A new Arabic text without an English one stops the build and is named. The pages that only speak (what it is, each task, templates, privacy, terms) come from [tools/pages.js](tools/pages.js), which also holds the address of the site and the switch that lets search engines in. It is off.

## Test it

```
npm test
npm install && npx playwright install chromium
npm run test:page
```

The second set opens the page in a phone-size browser, downloads every picture, reads its code with another program, and compares it with the row it came from.

## Do you read Urdu, Hindi or Bengali?

The words in [src/words.js](src/words.js) were written by an AI, and no native speaker has checked them. A wrong word for "day off" can cost somebody a day of work. If you can check one language, please tell the owner.

## Licence

A paid product. [All rights reserved](LICENSE). The fonts and the QR code library keep [their own licences](vendor/README.md).
