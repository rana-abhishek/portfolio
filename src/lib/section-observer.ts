export function observeSections(
  root: Pick<Document, "querySelectorAll">,
  onViewed: (id: string) => void
): () => void {
  if (typeof IntersectionObserver !== "function") {
    return () => {};
  }

  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (entry.isIntersecting && id && !seen.has(id)) {
          seen.add(id);
          observer.unobserve(entry.target);
          onViewed(id);
        }
      }
    },
    { threshold: 0.5 }
  );

  root.querySelectorAll("section[id]").forEach((el) => observer.observe(el));

  return () => observer.disconnect();
}
