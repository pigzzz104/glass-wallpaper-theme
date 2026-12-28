export async function evaluateOnTarget(wsUrl, expression, timeoutMs = 4500) {
  const WS = globalThis.WebSocket;
  if (typeof WS !== 'function') {
    throw new Error('Node.js built-in WebSocket is unavailable (requires Node 22+)');
  }
  let ws = null;
  let timer = null;
  try {
    ws = new WS(wsUrl);
    return await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (ok, val) => {
        if (settled) return;
        settled = true;
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (ok) resolve(val);
        else reject(val);
      };

      timer = setTimeout(() => finish(false, new Error('CDP evaluate timeout')), Math.max(600, timeoutMs));

      ws.addEventListener(
        'open',
        () => {
          if (settled) return;
          try {
            ws.send(
              JSON.stringify({
                id: 1,
                method: 'Runtime.evaluate',
                params: {
                  expression,
                  returnByValue: true,
                  awaitPromise: true,
                },
              })
            );
          } catch (err) {
            finish(false, err);
          }
        },
        { once: true }
      );

      ws.addEventListener('message', (ev) => {
        if (settled) return;
        try {
          const raw = typeof ev?.data === 'string' ? ev.data : String(ev?.data || '');
          const msg = JSON.parse(raw);
          if (msg && msg.id === 1) {
            finish(true, msg);
          }
        } catch {
          // 忽略非 JSON 事件帧
        }
      });

      ws.addEventListener(
        'error',
        (err) => finish(false, err instanceof Error ? err : new Error('CDP WebSocket error')),
        { once: true }
      );
      ws.addEventListener(
        'close',
        () => finish(false, new Error('CDP WebSocket closed')),
        { once: true }
      );
    });
  } finally {
    if (timer) clearTimeout(timer);
    if (ws) {
      try {
        ws.close();
      } catch {
        // 忽略关闭异常
      }
    }
  }
}
