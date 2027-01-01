// Atlas CRT start check, run as a worker: asks the GPU for one pixel. When the browser's graphics are
// stuck this waits for ever, which is the point: the worker is what freezes, and the page isn't.
let answer = 'unknown';
try {
  const gl = new OffscreenCanvas(4, 4).getContext('webgl2');
  if (gl) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    answer = 'ok';
  }
} catch (e) { /* no WebGL2 in workers here; the page finds out for itself */ }
postMessage(answer);
