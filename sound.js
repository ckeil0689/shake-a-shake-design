// Original mono effects. Each hit is [start ms, length ms, start Hz, end Hz, level, noise mix].
const Sound = (() => {
  const snap = [[0, 42, 780, 400, .09, .16]];
  const pop = [[0, 105, 430, 770, .12], [10, 70, 910, 1240, .037]];
  const save = [[0, 84, 523, 523, .074], [66, 94, 784, 784, .081]];
  const ice = [[86, 56, 1220, 780, .102, .74], [156, 63, 940, 530, .11, .8], [239, 76, 1340, 580, .099, .77]];
  const cache = new Map();
  let context, voice, generation = 0;

  function clip(cue, timing) {
    const key = cue==='shake' ? timing : cue;
    if (cache.has(key)) return cache.get(key);
    const stretch = timing / 800;
    const notes = cue==='tap' ? snap : cue==='save' ? save : timing===130 ? pop : [
      ...snap, ...ice.map(([at,...hit])=>[at*stretch,...hit]), ...pop.map(([at,...hit])=>[480*stretch+at,...hit])
    ];
    const rate = context.sampleRate / 1000;
    const end = Math.max(...notes.map(([at,ms])=>at+ms));
    const buffer = context.createBuffer(1,Math.ceil(end*rate),context.sampleRate);
    const samples = buffer.getChannelData(0);
    const radians = (2*Math.PI) / context.sampleRate;
    for (const [at,ms,from,to,level,texture=0] of notes) {
      const offset = Math.round(at*rate), frames = Math.round((at+ms)*rate)-offset;
      let phase=0, noise=0, seed=offset+1;
      for (let i=0; i<frames; ++i) {
        const t=i/frames, tail=1-t;
        phase+=(from+(to-from)*t)*radians;
        if (texture) {
          seed=(Math.imul(seed,1664525)+1013904223)|0;
          noise+=.42*(seed/0x80000000-noise);
        }
        const body=.87*Math.sin(phase)+.13*Math.sin(2*phase);
        samples[offset+i]+=level*Math.min(1,i/(2.5*rate))*tail*tail*(body*(1-texture)+noise*texture);
      }
    }
    cache.set(key,buffer);
    return buffer;
  }

  function stop() {
    ++generation;
    if (voice) {
      voice.stop();
      voice=null;
    }
  }

  async function play(cue, timing=800) {
    if (document.hidden || !window.AudioContext) return;
    stop();
    const ticket=generation;
    try {
      context ??= new AudioContext();
      if (context.state!=='running') {
        const deadline=performance.now()+120;
        await context.resume();
        if (ticket!==generation || document.hidden || performance.now()>deadline) return;
      }
    } catch (error) {
      // Audio output is optional; missing or restricted playback never blocks the action.
      if (!(error instanceof DOMException)) throw error;
      return;
    }
    const node=context.createBufferSource();
    node.buffer=clip(cue,timing);
    node.connect(context.destination);
    node.addEventListener('ended',()=>{
      node.disconnect();
      if (voice===node) voice=null;
    },{once:true});
    voice=node;
    node.start();
  }

  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop(); });
  return {play,stop};
})();