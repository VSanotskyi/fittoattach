import type {
  OfflineCommand,
  OfflineReply,
} from "../../../scripts/offline-worker";

async function activeWorker() {
  const service = navigator.serviceWorker;
  const registration = await service.getRegistration("/");
  if (registration?.active?.scriptURL === location.origin + "/sw.js")
    return registration.active;
  await service.register("/sw.js", { type: "module", updateViaCache: "none" });
  const { active } = await service.ready;
  if (!active || active.scriptURL !== location.origin + "/sw.js")
    throw Error("Offline worker unavailable");
  return active;
}

export async function requestOffline(
  command: OfflineCommand,
  signal: AbortSignal,
  progress: (value: number) => void,
) {
  signal.throwIfAborted();
  const { port1, port2 } = new MessageChannel();
  let cancel: () => void = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  try {
    return await new Promise<Exclude<OfflineReply, { progress: number }>>(
      (resolve, reject) => {
        let dispatched = false;
        cancel = () => {
          if (dispatched) port1.postMessage("cancel");
          else reject(signal.reason);
        };
        function watch() {
          clearTimeout(timer);
          timer = setTimeout(() => {
            if (dispatched) port1.postMessage("cancel");
            reject(Error("Offline worker timeout"));
          }, 120_000);
        }
        watch();
        signal.addEventListener("abort", cancel, { once: true });
        port1.onmessage = ({ data }: MessageEvent<OfflineReply>) => {
          if ("progress" in data) {
            watch();
            progress(data.progress);
          } else resolve(data);
        };
        activeWorker()
          .then((worker) => {
            if (closed) return;
            signal.throwIfAborted();
            worker.postMessage(command, [port2]);
            dispatched = true;
          })
          .catch(reject);
      },
    );
  } finally {
    closed = true;
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
    port1.close();
    port2.close();
  }
}
