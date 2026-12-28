const v = document.getElementById('v'), say = what => { console.log(what); document.title = what };
const from = words => Uint8Array.from(atob(words), c => c.charCodeAt(0));
const once = (o, type) => new Promise(done => o.addEventListener(type, done, { once: true }));
const add = async (to, data) => { const done = once(to, 'updateend'); to.appendBuffer(data); await done };
const film = from(media[0]), sound = from(media[1]);
const load = async () => {
  const m = new MediaSource(); v.src = URL.createObjectURL(m); await once(m, 'sourceopen');
  const a = m.addSourceBuffer('audio/mp4; codecs="mp4a.40.2"'), b = m.addSourceBuffer('video/mp4; codecs="avc1.4D400D"');
  await add(a, sound); await add(b, film); m.endOfStream();
};
