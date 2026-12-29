<p align="center"><img src="https://raw.githubusercontent.com/kynthesis/Nofu/main/assets/logo/nofu_logo.png" alt="Nofu logo: a cream cat sitting on a grey block of tofu on a plate, with the three dots of a window on its front" width="320"></p>

# Nofu

An open-source, AI-first library that shows web pages inside apps made with [Noice](https://github.com/kynthesis/Noice), for [Noira](https://github.com/kynthesis/Noira).

**Status:** early. Nofu shows websites and pages that are saved on the computer, on Windows and on Linux with Wayland. It runs the scripts of websites, but parts of JavaScript are still missing, so some websites stay empty or show a mistake. Names can still change.

[Nonion](https://github.com/kynthesis/Nonion), our own web engine, reads the pages, runs their scripts and gives everything its place. `fetch`, a part of Nonion, gets them from the internet with its own encryption. Nofu gets the files, draws the pages with Noice, hands on the mouse and the keys, and keeps the pages of before for going back. Nothing from another browser is in it. Nonion's README says what is still missing.

On Windows, an app can also ask for WebView2, the engine of Microsoft Edge, which opens nearly every website. The functions stay the same. We don't add to that part any more.

It has a repository of its own so that apps without web pages stay as small and fast as they are.

## An app with a page

```
use noice
use nofu

fn main()
  if nofu.run_page()
    return
  let window = noice.open_app("A page", 900, 600)
  let ui = noice.Ui()
  let folder = noice.app_folder("A page") else ""
  let web = nofu.open_web(window, folder)
  let page = nofu.open_page(web, "file:///C:/pages/tofu.html")
  while noice.next_frame(window, ui, [-1.0, 0.0])
    nofu.hear(web, window)
    noice.words(ui, page.title, ui.front)
    nofu.show_page(web, window, ui, page)
  nofu.close_web(web)
```

Each page runs in a process of its own, which is the same app started once more. That is why `main` begins with `run_page`, before it does anything else: it runs a page when the app was started for one.

The page takes a part of the layout like any widget, and moves with it. In a frame that doesn't call `show_page`, the page is hidden, which is all that tabs need. [main.na](main.na) is a small browser with an address bar, and Nonion draws the page in it:

<p align="center"><img src="https://raw.githubusercontent.com/kynthesis/Nofu/main/assets/browser.png" alt="A window with the buttons Back, Forward and Reload, an address bar, and an open menu above a page about tofu with three cards and a form" width="640"></p>

## Functions

- `run_page() -> bool`: the first thing in `main`. When it gives back true, this was the process of a page and has to end
- `open_web(window, folder: text) -> Web`: gets a window ready. Cookies, sign-ins and what websites keep with `localStorage` stay in `folder`. `web.problem` says why no page can be shown, or is ""
- `open_web_with(window, folder: text, engine: text) -> Web`: the same with an engine by its name, `"Nonion"` or `"WebView2"`
- `open_private_web(window) -> Web`: for private pages. Their cookies are never written into a file
- `clear_cookies(web)`: forgets all cookies and all that websites keep, and with them the sign-ins
- `open_page(web, address: text) -> Page`: opens a page, which loads as soon as the engine is ready
- `open_wanted(web, page, address: text) -> Page`: the same for an address from `page.wants`. Use it for these, so that the new page counts as opened by that website and doesn't get cookies that are only for its own pages
- `go_wanted(page, address: text)`: opens such an address in the same page
- `hear(web, window)`: once in every frame, before the pages. It brings what is in each `Page` up to date
- `show_page(web, window, ui, page)`: shows a page in the next part of the layout
- `show_page_at(web, window, ui, page, place: [number])`: the same at a left, top, width and height
- `go(page, address: text)`, `go_back(page)`, `go_forward(page)`, `reload(page)` and `stop(page)`
- `give_keys(page)`: gives the keyboard to the page, as a click on it does. `noice.take_back_keys(window)` takes it back
- `shortcut(web, ui, keys: text) -> bool`: whether keys such as `Ctrl+L` were pressed, also while somebody types in a page, which doesn't get them then. Ask in every frame, in place of `noice.shortcut`
- `close_page(web, number: int)`: closes the page with this `number`
- `page_with(web, number: int) -> Page?`: finds it again. Noira doesn't let a program use a page that it got before `close_page`, so an app with tabs keeps their numbers
- `close_web(web)`: closes all pages
- `block(web, list: text) -> int`: from now on, pages don't ask for what this list is against, such as ads and trackers. `list` is the text of a list for ad blockers, such as EasyList, or of a `hosts` file. Several calls add up, and each gives back how many rules count
- `block_nothing(web)`: forgets these lists
- `spare(web, address: text, all: bool)`: whether pages of this website get everything, also what the lists are against
- `refused_on(page) -> int`: how often the lists kept something from this page
- `pause_download(download)`, `resume_download(download)` and `stop_download(download)`
- `forget_download(web, number: int)`: takes one that has ended out of `web.downloads`. The file stays
- `address_from(typed: text) -> text`: the address that somebody means who types `example.com`, or "" for words that need a search engine

A `Page` has these fields to read: `address`, `title`, `loading`, `can_go_back`, `can_go_forward`, `problem` (why the last address didn't open, or ""), `busy` (the page hasn't answered for more than 5 seconds, mostly because of its scripts, and what it drew last still shows), `closes` (the page asked to be closed), `number`, and `process` (the number that the system gives its process, or 0). `full` says that a part of the page, such as a film, wants the whole screen, and `picture` is the small picture of the website as a PNG file. When a page wants to open another one, that address comes into the list `wants`. The app decides what to do with it, and takes it out. `said` has the last lines that the page wrote into its console, and mistakes in its scripts. On Windows it also gets the last line of a page whose process ended, which says what went wrong. On Linux that line goes where the error output of the app goes. `main.na` prints them when it is started with `--said`.

A `Download` has `address`, `file`, `size` (-1 while nobody knows it), `got`, `problem`, the `page` that began it and a `number`. Its `state` is `Loads.going`, `Loads.paused`, `Loads.done` or `Loads.failed`.

## What to know

- Menus, dialogs, tips and messages of Noice are above the page, which doesn't react while a dialog is open.
- While somebody types in a page, keys that the app asks for with `nofu.shortcut` don't reach it, and everything else does.
- A page from the web can't open files of the computer, and doesn't get pictures or style sheets from there. It gets nothing from the network at home or from this computer's own servers either. A link that somebody clicks may lead there, because the page can't read what comes.
- Each website gets a process of its own. When a link leads to another website, the old process ends, and pages of before load again when somebody goes back to them. Each file from the disk counts as a website of its own.
- A page can only open a new page, a mail or a second download after a click or a key, and each of them counts once. Addresses in `wants` begin with `http:`, `https:` or `about:blank`, or with `file:` when a file asked for them.
- A page can use some things of other websites that its scripts mustn't read, as in all browsers. Its process gets them only when they are what the page asked for: a picture or a font by its first bytes, a style sheet by its type `text/css`, and a script by its type. Many old websites send scripts as plain text, as bytes or without a type, so those pass too, unless the website sends `nosniff` or they begin like a web page, JSON, a PDF or a ZIP file. Everything else needs a yes from the other website.
- When a page crashes, only its own process ends. The app goes on, and `page.problem` says "The page stopped working." When a page doesn't answer for 5 seconds, `page.busy` is true until it does. `reload` starts a new process in both cases.

`find_in(page, "words")` marks all places with these words, without a difference between large and small letters or those with accents, and scrolls to the first one. `page.hits` says how many there are and `page.hit` which one is the current one. `find_next(page, 1)` goes on to the next, and `-1` back. It doesn't look into frames yet.

`page.safety` is `Safety.encrypted` when the page came over https from the website that its address says, and `Safety.open` when anybody on the way could have read or changed it. It's `Safety.distrusted` when nothing shows because the certificate doesn't prove that this is the right website. `page.problem` says why, and there is no way to open such a page all the same. In all other cases it's `Safety.unknown`, for example for files.

Some certificates are withdrawn before they end, for example after somebody stole a key. `nofu.keep_withdrawn(web, folder)` keeps Mozilla's lists of them in a folder and looks every website up there on the computer itself, so nobody hears which websites a person visits. The lists are about 10 MB the first time, and Nofu gets them a few seconds after the first page.

Lists of `block` count for scripts, pictures, style sheets, fonts, films, frames and what scripts ask for. Rules that change a request or use regular expressions don't count, and neither do those about new windows. Rules that hide a part of a page, such as `one.example##.ad`, count when they are plain CSS. They also take away the empty room of an ad that was blocked. A page gets only the rules for the classes and ids that it has, so all of EasyList adds about 0.2 MB to each page. They count for pages that open after the call. When an address that is allowed leads on to one that isn't, that one loads. Nofu brings no list along.

A form on a page that came over https isn't sent by POST to an address without encryption. The page says so to the person.

When a click on a page asks for files, `page.picks` is set. Show a dialog, for example with `noice.ask_open`, and call `give_files(page, picks.number, files)`, with an empty list when the person chose none. `picks.from` is the website that asks, which can be the one of a frame, so name it in the dialog. `picks.several` says whether it can be more than one file, `ends_of(picks)` gives the endings for the dialog, and `takes_file(picks, file)` says whether one fits. The page only gets what is in these files, with their names and dates, and never where they are. It can have 128 MB at once.

A part of a page, such as a film, can ask for the whole screen after a click or a key. `page.full` is true then, and `page.full_from` is the website that asked, such as `https://one.example`, so give the page all of a window without borders, as `main.na` does. Esc and `leave_full(page)` end it. Pages in frames can only ask when the page around them allows it. A website can draw something there that looks like your app, so say for a moment which website has the screen, and that Esc leaves it.

`set_zoom(page, 1.25)` shows a page larger or smaller, from 0.25 to 5, and `step_zoom(page, 1)` or `-1` goes to the next step. The page is laid out again, as in other browsers, and the words at the top of the window stay there. Ctrl with the wheel does the same without the program, unless the website wants the wheel for itself. `page.zoom` always says how large the page is.

After a click with the right mouse button, `page.menu` says what was there: `link`, `picture`, `marked` with the marked text, and `types` for a field to type in, with `x` and `y` in the window. It stays empty when the website shows a menu of its own. The program draws the menu and then sets `page.menu` to none. For the items there are `copy_marked`, `cut_marked`, `paste`, `mark_all` and `save_file(web, page, address)`. The example in `main.na` uses all of them except `cut_marked`.

People can mark words on a page with the mouse, with two clicks for a word and three for a paragraph, and with Ctrl+A. Ctrl+C copies them.

When a page's process ends by a fault on Windows, `page.said` gets a line with the kind of fault and where in the program it was, in bytes after its start, with the places that called it. For a film's process, the app prints it.

When your app starts with `NOFU_WEIGH=1` in its environment, each page's process tells what it keeps in memory, in `page.said`, each time it has given back what it no longer needs. The app's own process adds what it keeps for that page, such as pictures and fonts, and how much memory each of the processes takes.

`freeze_page(page)` puts the page as one HTML file into `page.frozen` a little later: as scripts have made it by then, with its style sheets and without its scripts. Such a file opens in any browser, so it helps to find out what is drawn wrong. The example writes one with `--freeze page.html address`.
- The process of a page can't open files, reach the internet or start programs, and the scripts of the page run in there. Your app gets the files that a page needs, and hands on only what is a picture, a font or a style sheet. Pictures are read in the page's process too, and your app only gets their dots. A font that a website brings is unpacked and tried there before your app draws with it. On Linux, the kernel turns everything else down (seccomp), and on Windows the process has a token without rights. Nobody outside has checked this yet.
- Scripts can send requests to their own website. Another website has to allow a request that a form couldn't send, and it decides whether the page may read the answer. The app checks this itself, and doesn't trust the page's process with it. Scripts never see cookies that are only for the website's server.
- When something above the window changes its height, such as an ad that closes, the words that somebody reads stay where they are. `overflow-anchor` isn't read yet.
- Pages inside of pages (`iframe`) work with the mouse, the wheel, the keys and messages between pages. One from another website gets a process of its own, and so does one that `sandbox` keeps apart. A page can have 12 such processes, and further frames stay empty. These frames get no cookies when their website isn't the one in the address bar, and what they store is gone with them. They need a click to open a tab, save a file or lead the page around them somewhere else.
- Each website can keep 10 MB with `localStorage`, and after the fifth website of the same owner, such as `f.example.com`, 256 KB. An answer can have 128 MB, and downloads can be of any size. A script that takes longer than 10 seconds is stopped.
- On Windows, the process of a page is on a desktop of its own that nobody sees, and can't use the clipboard or other windows. If the system doesn't lock a page's process in, the page doesn't open.
- A page never reads the clipboard by itself. It gets what the person pastes, and can put a text there once within five seconds after each click or key. A file that is dropped on a page only goes to it when the page takes files there.
- Cookies, databases and what else websites keep are encrypted on Windows with the key of the person who is signed in. On Linux only that person's programs can read these files. A program that the person starts can read them in both cases.
- A page from the disk can lead to other pages there (`.html`, `.htm`, `.xhtml`, `.svg`), but not to any other file.
- Scripts can read an answer while it still arrives, as chats do that write word by word, and `EventSource` works. When a server packs an answer with gzip, the script gets it at the end.
- A website can say which scripts, styles, pictures, fonts and frames its pages may load (`Content-Security-Policy`), and pages follow that. A page with `sandbox` in these rules gets no cookies and a process of its own. When a website leads something on to another one, Nofu asks the page's rules before it asks there. A script that stands still until its answer is there, as with a synchronous `XMLHttpRequest`, isn't led to another website when its page has such rules.
- Websites can keep databases with `indexedDB`, up to 4 GB for each website, in the folder of your app. `clear_cookies` deletes them too. A website can have 200 of them open at once. In frames of other websites they are only in memory, where all pages together have 200 MB.
- Service workers can answer for a page, its frames, pictures and style sheets, so a website that made itself ready for it also opens without the internet. The window checks each answer and takes it only for the website that the worker belongs to. A worker that doesn't answer within five seconds is left out, and the page comes from the internet.
- A page can keep up to 200 connections open with `WebSocket`, for chats and live news. They end when the person goes to another page. The app makes the connections, so a page can't hide where it is from, and a page from the internet can't reach your network at home this way.
- `alert`, `confirm` and `prompt` show their question above the page, with the name of the website, and only this page waits for the answer. From the second question on, the person can tell the page to stop asking. Pages of other websites in frames can't ask, as in other browsers. Without `run_page`, `alert` only writes a line at the bottom, and the other two get no answer.
- In an app without `run_page`, all pages run in the app itself, and a page that Nonion can't handle ends it.
- **Don't type passwords or anything else that has to stay secret into websites yet.** The encryption was written from scratch, and nobody outside of this project has reviewed it.
- Files from websites go to the folder for downloads of the person, and `web.downloads` has them. Unless `web.own_downloads` is true, a few words at the bottom of the page say so. `resume_download` begins again from the start. Windows marks the files as coming from the internet.
- A website that doesn't answer for 20 seconds makes a `problem`.
- GIFs don't move. `reload` gets a page again without sending the form that led to it.

With WebView2:

- What you draw in the place of the page is behind it, apart from the menus and dialogs of Noice. For a menu of your own, call `noice.put_above` between `noice.start_top` and `noice.end_top`.
- WebView2 has shortcuts of its own, such as Ctrl+F and F5.
- Google doesn't allow signing in to its accounts inside of apps like this one.
- WebView2 shows each download in a small window of its own. With `web.own_downloads = true`, your app shows them instead, from the list `web.downloads`. The files go to the folder for downloads of the person either way.
- Two apps that run at the same time need a folder each.

On Windows, `<video>` and `<audio>` play films that a website's script hands over in pieces, as YouTube does it, with the H.264 and AAC decoders of Windows. WebM plays when Windows has the VP9 extension of its Store, which also unpacks VP8, and its own decoder for Opus. Each film is unpacked in a locked process of its own, so the program has to begin with `run_page`. The sound goes to Noice's speaker, and the pictures follow it. Films don't play on Linux yet, and neither do AV1 and protected films.

## Build

Nofu needs Noira 0.3.187 or later, which has no release yet. On Windows, `bootstrap.bat` in [Noira's repository](https://github.com/kynthesis/Noira) builds it as `build\bootstrap\stage2.exe`. Then:

```sh
noira run get.na
noira build main.na --window --out build/nofu.exe
```

`get.na` puts [Noice](https://github.com/kynthesis/Noice) and [Nonion](https://github.com/kynthesis/Nonion) into `libraries`, with `fetch`, in the versions that Nofu was tested with. An app of your own needs the folders `noice`, `nonion`, `fetch` and `nofu` in a folder `libraries` next to its `main.na`. The finished app is one file.

`noira test tests.na` runs the tests that need no window, on Windows and Linux. `apart_test.na` needs none either. It ends and stops the processes of pages, and looks at what they may do. `noira test libraries/nofu/checks.na` plays a process that belongs to a stranger, and tries to get at files, the network at home, the memory of the app and what belongs to other websites. `film_test.na` plays a small film on Windows, jumps in it, ends its process and gives it damaged pieces. `internet_test.na` opens a few real websites. `web_test.na` opens real pages with both engines on Windows, and needs its window in front to try the keyboard and the colors on the screen.

Everything here is written in Noira.

## Thanks

[OpenWebView2Loader](https://github.com/jchv/OpenWebView2Loader) by John Chadwick shows how WebView2 starts without Microsoft's loader. Nofu's own way was written anew after it.

## License

[Apache 2.0](LICENSE) with the [LLVM exception](EXCEPTION.txt), so our own code in your app asks nothing of you. Noice contains parts from others, and its [NOTICES.txt](https://github.com/kynthesis/Noice/blob/main/libraries/noice/NOTICES.txt) says what to put next to your app. So does the [NOTICES.txt](https://github.com/kynthesis/Nonion/blob/main/libraries/nonion/NOTICES.txt) of Nonion. A changed version needs a name of its own, and [NAMES.md](NAMES.md) says how you can use ours.
