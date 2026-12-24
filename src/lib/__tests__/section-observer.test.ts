import { afterEach, describe, expect, it, vi } from "vitest";
import { observeSections } from "../section-observer";

type Cb = (entries: Array<{ target: { id: string }; isIntersecting: boolean }>) => void;

function setup() {
  const instances: Array<{
    cb: Cb;
    observe: ReturnType<typeof vi.fn>;
    unobserve: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(cb: Cb) {
        instances.push({ cb, observe: this.observe, unobserve: this.unobserve, disconnect: this.disconnect });
      }
    }
  );
  const root = (ids: string[]) =>
    ({ querySelectorAll: () => ids.map((id) => ({ id })) }) as unknown as Document;
  return { instances, root };
}

afterEach(() => vi.unstubAllGlobals());

describe("observeSections", () => {
  it("fires once per id", () => {
    const { instances, root } = setup();
    const onViewed = vi.fn();
    observeSections(root(["a", "b"]), onViewed);
    const [{ cb, observe }] = instances;
    expect(observe).toHaveBeenCalledTimes(2);
    const hit = { target: { id: "a" }, isIntersecting: true };
    cb([hit, hit, { target: { id: "b" }, isIntersecting: false }]);
    expect(onViewed).toHaveBeenCalledTimes(1);
    expect(onViewed).toHaveBeenCalledWith("a");
  });

  it("disconnects on cleanup", () => {
    const { instances, root } = setup();
    const stop = observeSections(root(["a"]), vi.fn());
    stop();
    expect(instances[0].disconnect).toHaveBeenCalled();
  });

  it("re-observes with fresh state on a second call", () => {
    const { instances, root } = setup();
    const onViewed = vi.fn();
    observeSections(root(["a"]), onViewed)();
    observeSections(root(["a"]), onViewed);
    const hit = { target: { id: "a" }, isIntersecting: true };
    instances[0].cb([hit]);
    instances[1].cb([hit]);
    expect(onViewed).toHaveBeenCalledTimes(2);
  });
});
