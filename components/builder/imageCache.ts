// The share images (PNGs from /lineup-image) the builder has fetched, by
// address: the address holds the lineup's link value, the format and the
// language, so an edited lineup is a new image. Used by useShareImage.
//
// An image on its way can be cancelled when the lineup moves past it
// (settle), unless a share is waiting for it (keep). Images that arrived
// stay for the last few addresses, so switching back to one is instant.

type Fetcher = (path: string, init: { signal: AbortSignal }) => Promise<Response>;

type Entry = {
  blob: Promise<Blob>;
  // Set once the image is in, so Share can use it without waiting.
  value?: Blob;
  controller: AbortController;
  // A share is waiting for it: never cancelled.
  keep: boolean;
};

export class ImageCache {
  private entries = new Map<string, Entry>();

  constructor(
    private fetcher: Fetcher,
    private max = 4
  ) {}

  load(path: string, { keep = false }: { keep?: boolean } = {}): Promise<Blob> {
    const known = this.entries.get(path);
    if (known) {
      if (keep) known.keep = true;
      return known.blob;
    }
    const controller = new AbortController();
    const entry: Entry = {
      controller,
      keep,
      blob: this.fetcher(path, { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`lineup image: ${response.status}`);
        return response.blob();
      }),
    };
    entry.blob.then(
      (blob) => {
        entry.value = blob;
      },
      () => {
        if (this.entries.get(path) === entry) this.entries.delete(path);
      }
    );
    this.entries.set(path, entry);
    this.trim();
    return entry.blob;
  }

  // The image, if it is already in.
  peek(path: string): Blob | undefined {
    return this.entries.get(path)?.value;
  }

  // The lineup now wants `path`: images still on their way for other
  // addresses are cancelled, unless a share waits for them.
  settle(path: string): void {
    for (const [key, entry] of this.entries) {
      if (key !== path && !entry.value && !entry.keep) this.drop(key, entry);
    }
  }

  // The step closed: cancel everything nobody waits for.
  dispose(): void {
    for (const [key, entry] of this.entries) {
      if (!entry.value && !entry.keep) this.drop(key, entry);
    }
  }

  private drop(key: string, entry: Entry) {
    entry.controller.abort();
    this.entries.delete(key);
  }

  private trim() {
    for (const [key, entry] of this.entries) {
      if (this.entries.size <= this.max) break;
      if (entry.keep && !entry.value) continue;
      this.drop(key, entry);
    }
  }
}
