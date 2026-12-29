/** Disjoint sets: joins items into groups and says which group an item is in. */
export class UnionFind<T> {
  private readonly parent = new Map<T, T>();

  constructor(items: Iterable<T>) {
    for (const item of items) this.parent.set(item, item);
  }

  /** The representative of the item's group; shortens the path on the way. */
  find(item: T): T {
    const up = this.parent.get(item);
    if (up === undefined || up === item) return item;
    const root = this.find(up);
    this.parent.set(item, root);
    return root;
  }

  /** Joins the groups of two items. */
  union(a: T, b: T): void {
    this.parent.set(this.find(b), this.find(a));
  }

  /** Every group, in the order its first item was added. */
  groups(): T[][] {
    const byRoot = new Map<T, T[]>();
    for (const item of this.parent.keys()) {
      const root = this.find(item);
      byRoot.set(root, [...(byRoot.get(root) ?? []), item]);
    }
    return [...byRoot.values()];
  }
}
