# SolidJS Best Practices

Based on https://www.brenelz.com/posts/solid-js-best-practices/

## 1. Call signal functions when passing to JSX props

Components shouldn't need to distinguish between signal and non-signal props.

```tsx
// Good
<User id={id()} name="Brenley" />

// Bad — passes the signal accessor, not the value
<User id={id} name="Brenley" />
```

## 2. Don't destructure props

Destructuring breaks the reactive getter chain, preventing updates when parent props change.

```tsx
// Good
function User(props: { name: string }) {
  return <h1>{props.name}</h1>;
}

// Bad — loses reactivity
function User({ name }: { name: string }) {
  return <h1>{name}</h1>;
}
```

Use `splitProps` when you need to separate prop groups:

```tsx
function User(props: { name: string; class: string }) {
  const [local, rest] = splitProps(props, ["class"]);
  return <h1 class={local.class} {...rest}>{props.name}</h1>;
}
```

## 3. Use function wrappers for reactive derived values

Component bodies aren't reactive scopes. Signal reads must occur inside JSX or `createEffect` to track dependencies.

```tsx
// Good — reactive derivation
const doubled = () => count() * 2;

// Bad — evaluated once at component init
const doubled = count() * 2;
```

## 4. Prefer control flow components over JS expressions

Use `<Show>` for conditionals and `<For>` for lists. They optimize DOM updates.

```tsx
// Good
<Show when={open()} fallback={<EmptyState />}>
  <SidebarMenu />
</Show>

<For each={items()}>{item => <Item item={item} />}</For>

// Bad
{open() ? <SidebarMenu /> : <EmptyState />}
{items().map(item => <Item item={item} />)}
```

## 5. Use createEffect sparingly

Reserve effects for side effects interacting with external systems (DOM, third-party libraries). Don't use them for data fetching or state synchronization.

```tsx
// Bad — effect for data fetching
createEffect(async () => {
  const data = await fetch("/api/posts");
  setPosts(data);
});

// Good — use createResource
const [posts] = createResource(() =>
  fetch("/api/posts").then(r => r.json())
);
```

```tsx
// Bad — effect for state sync
createEffect(() => {
  setFullName(`${firstName()} ${lastName()}`);
});

// Good — derive instead
const fullName = () => `${firstName()} ${lastName()}`;
```

## 6. Derive values instead of synchronizing state

Derivation preserves Solid's fine-grained dependency graph; effects break it.

```tsx
// Good — derived memo
const double = createMemo(() => count() * 2);

// Bad — effect-based sync
createEffect(() => {
  setDouble(count() * 2);
});
```

Use `createMemo` when the derivation is expensive. Use a plain function wrapper (rule 3) when it's cheap.

## 7. Use stores for complex/nested objects

Stores provide fine-grained reactivity at the property level. Signals replace entire objects on every update.

```tsx
// Good — store, updates only specific properties
const [board, setBoard] = createStore({
  boards: ["Board 1"],
  notes: ["Note 1"],
});
setBoard("notes", notes => [...notes, "Note 3"]);

// Bad — signal, replaces entire object
const [board, setBoard] = createSignal({ boards: [], notes: [] });
setBoard({ ...board(), notes: [...board().notes, "Note 3"] });
```

## Summary

Work **with** Solid's reactivity model, not against it. Keep getters intact, derive instead of synchronize, and leverage the framework's dependency tracking.
