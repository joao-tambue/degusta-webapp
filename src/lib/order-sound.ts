const SOUND = "/sons/pedido-novo.mp3";
const LENGTH = 1800;

async function play(): Promise<boolean> {
  try {
    await new Audio(SOUND).play();
    return true;
  } catch {
    return false;
  }
}

export async function playOrderSound(): Promise<boolean> {
  if (!navigator.locks) return play();
  return new Promise((resolve) => {
    void navigator.locks.request(
      "degusta:som",
      { ifAvailable: true },
      async (lock) => {
        if (!lock) {
          resolve(true);
          return;
        }
        const played = await play();
        resolve(played);
        if (played) await new Promise((done) => setTimeout(done, LENGTH));
      },
    );
  });
}
