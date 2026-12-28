<p align="center"><img src="https://raw.githubusercontent.com/Noiraverse/Nofu/main/assets/logo/nofu_logo.png" alt="Nofu logo: a cream cat sitting on a grey block of tofu on a plate, with the three dots of a window on its front" width="320"></p>

# Nofu

An open-source, AI-first library that shows web pages inside apps made with [Noice](https://github.com/Noiraverse/Noice), for [Noira](https://github.com/Noiraverse/Noira).

**Status:** a first version that shows pages on Windows, on Intel and AMD processors. Mac and Linux come later, and names can still change.

Nofu draws no pages itself. On Windows it uses WebView2, the engine of Microsoft Edge, which comes with Windows 11 and is on most computers with Windows 10. The functions that an app calls don't say so. When [Nonion](https://github.com/Noiraverse/Nonion), our own web engine, can show pages, it can take that place without a change to the apps.

It has a repository of its own so that apps without web pages stay as small and fast as they are.

## An app with a page

```
use noice
use nofu

fn main()
  let window = noice.open_app("A page", 900, 600)
  let ui = noice.Ui()
  let folder = noice.app_folder("A page") else ""
  let web = nofu.open_web(window, folder)
  let page = nofu.open_page(web, "https://example.com")
  while noice.next_frame(window, ui, [-1.0, 0.0])
    nofu.hear(web, window)
    noice.words(ui, page.title, ui.front)
    nofu.show_page(web, window, ui, page)
  nofu.close_web(web)
```

The page takes a part of the layout like any widget, and moves with it. In a frame that doesn't call `show_page`, the page is hidden, which is all that tabs need. [main.na](main.na) is a small browser with an address bar:

<p align="center"><img src="https://raw.githubusercontent.com/Noiraverse/Nofu/main/assets/browser.png" alt="A window with the buttons Back, Forward and Reload, an address bar, and an open menu above the page example.com" width="640"></p>

## Functions

- `open_web(window, folder: text) -> Web`: gets a window ready. Cookies and sign-ins stay in `folder`. `web.problem` says why no page can be shown, or is ""
- `open_page(web, address: text) -> Page`: opens a page, which loads as soon as the engine is ready
- `hear(web, window)`: once in every frame, before the pages. It brings what is in each `Page` up to date
- `show_page(web, window, ui, page)`: shows a page in the next part of the layout
- `show_page_at(web, window, ui, page, place: [number])`: the same at a left, top, width and height
- `go(page, address: text)`, `go_back(page)`, `go_forward(page)`, `reload(page)` and `stop(page)`
- `give_keys(page)`: gives the keyboard to the page, as a click on it does. `noice.take_back_keys(window)` takes it back
- `shortcut(web, ui, keys: text) -> bool`: whether keys such as `Ctrl+L` were pressed, also while somebody types in a page, which doesn't get them then. Ask in every frame, in place of `noice.shortcut`
- `close_page(web, number: int)`: closes the page with this `number`
- `page_with(web, number: int) -> Page?`: finds it again. Noira doesn't let a program use a page that it got before `close_page`, so an app with tabs keeps their numbers
- `close_web(web)`: closes all pages
- `pause_download(download)`, `resume_download(download)` and `stop_download(download)`
- `forget_download(web, number: int)`: takes one that has ended out of `web.downloads`. The file stays
- `address_from(typed: text) -> text`: the address that somebody means who types `example.com`, or "" for words that need a search engine

A `Page` has these fields to read: `address`, `title`, `loading`, `can_go_back`, `can_go_forward`, `problem` (why the last address didn't open, or ""), `closes` (the page asked to be closed) and `number`. `full` says that a part of the page, such as a film, wants the whole screen, and `picture` is the small picture of the website as a PNG file. When a page wants to open another one, that address comes into the list `wants`. The app decides what to do with it, and takes it out.

A `Download` has `address`, `file`, `size` (-1 while nobody knows it), `got`, `problem`, the `page` that began it and a `number`. Its `state` is `Loads.going`, `Loads.paused`, `Loads.done` or `Loads.failed`.

## What to know

- Menus, dialogs, tips and messages of Noice are above the page. The page goes on around them, and doesn't react while a dialog is open. What else you draw in the place of the page is behind it. For a menu of your own, call `noice.put_above` between `noice.start_top` and `noice.end_top`.
- While somebody types in a page, the app only sees the keys that it asks for with `nofu.shortcut`. Everything else goes to the page, with the shortcuts of WebView2, such as Ctrl+F and F5.
- Google doesn't allow signing in to its accounts inside of apps like this one.
- WebView2 shows each download in a small window of its own. With `web.own_downloads = true`, your app shows them instead, from the list `web.downloads`. The files go to the folder for downloads of the person either way.
- Two apps that run at the same time need a folder each.

## Build

Nofu needs Noira 0.3.157 or later, which has no release yet. On Windows, `bootstrap.bat` in [Noira's repository](https://github.com/Noiraverse/Noira) builds it as `build\bootstrap\stage2.exe`. Then:

```sh
noira run get.na
noira build main.na --window --out build/nofu.exe
```

`get.na` puts [Noice](https://github.com/Noiraverse/Noice) into `libraries/noice`, in the version that Nofu was tested with. An app of your own needs both folders, `libraries/noice` and `libraries/nofu`, next to its `main.na`. The finished app is one file.

`noira test tests.na` runs the tests that need no window. `web_test.na` opens real pages on Windows, and needs its window in front to try the keyboard and the colors on the screen.

Everything here is written in Noira.

## Thanks

[OpenWebView2Loader](https://github.com/jchv/OpenWebView2Loader) by John Chadwick shows how WebView2 starts without Microsoft's loader. Nofu's own way was written anew after it.

## License

[Apache 2.0](LICENSE) with the [LLVM exception](EXCEPTION.txt), so our own code in your app asks nothing of you. Noice contains parts from others, and its [NOTICES.txt](https://github.com/Noiraverse/Noice/blob/main/libraries/noice/NOTICES.txt) says what to put next to your app. A changed version needs a name of its own, and [NAMES.md](NAMES.md) says how you can use ours.
