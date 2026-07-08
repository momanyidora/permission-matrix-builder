# Permission Matrix Builder

A role-based access control (RBAC) library that lets define who can do what, in one place, 
and then enforce that everywhere instead of every route handler having
its own scattered `if (user.role === 'admin')` check.

I can say what it was about in brief: a team's app was checking permissions by hand in every handler, 
some handlers forgot to check at all, and a contractor ended up deleting stuff they shouldn't have had access to.
 This library is the fix for that one matrix, declared once, enforced consitently.

## What This Library Does

For example you give it:
- a **user** with an (an id and a list of roles)
- an **action** (like `"update"` or `"delete"`)
- a **resource type** (like `"article"`)
- a **permission matrix** (the rules you defined)

and it answers the question: **is this allowed, or not?**

It supports:

- users holding **multiple roles** at once
- **wildcard** actions (`"*"` = every action on that resource)
- **deny** rules that always beat allow rules, even wildcards
- **ownership** checks (a user can edit their own article, but not someone else's)
- **role inheritance** (a role can extend another role and pick up all its permissions)
- an **Express middleware** so you can drop it straight onto a route

Everything defaults to **deny**. If the matrix doesn't explicitly say yes, the answer is no.

## Installation

Clone the repo, then:

```bash
npm install
```

That's ie no external RBAC library is used anywhere in the core logic. This is all hand-rolled on purpose.


## Running Tests

```bash
npm run test:run
```

This runs the full Vitest suite. Right now that's:

- `tests/library.test.ts`
- `tests/matrix.test.ts`
- `tests/canUser.test.ts`
- `tests/authorize.test.ts`
- `tests/inheritance.test.ts`

If you want the watch mode while you're working on something:

```bash
npm run test
```

## Defining the Matrix (DSL Reference)

The matrix is just a plain object, built with `createPermissionMatrix()`. 
Top level keys are role names. Under each role, keys are resource types, and each resource type gets a `Rule`.

```ts
import { createPermissionMatrix } from "./src";

const matrix = createPermissionMatrix({
  admin: {
    article: {
      allow: ["*"],
    },
  },

  editor: {
    article: {
      allow: ["read"],
      own: ["update"],
      deny: ["delete"],
    },
  },

  writer: {
    article: {
      allow: ["create"],
      own: ["update"],
    },
  },
});
```

A `Rule` has three optional arrays:

| Key     | Meaning                                                              |
|---------|-----------------------------------------------------------------------|
| `allow` | actions this role can perform on this resource type, for anyone       |
| `deny`  | actions this role is explicitly blocked froe always wins over allow |
| `own`   | actions this role can perform, but only on resources it actually owns 

If a role isn't in the matrix at all, or a resource type isn't listed under that role, 
the answer is always **deny**. Nothing crashee it just says no.


`createPermissionMatrix()` also validates what you pass it. 
If `allow`, `deny`, or `own` isn't an array, or the whole matrix is missing, 
it throws a clear error at load time instead of blowing up later on some random request.

## Checking a Permission

You don't need Express or HTTP to use this. `canUser()` is a plain function:

```ts
import { canUser } from "./src";

canUser(
  { id: "1", roles: ["writer"] },
  "create",
  "article",
  matrix,
); // true
```

For ownership checks, pass a fourth argument describing who actually owns the resource:

```ts
canUser(
  { id: "1", roles: ["writer"] },
  "update",
  "article",
  matrix,
  { ownerId: "1" }, // this comes from  database, never from the request
); // true

canUser(
  { id: "1", roles: ["writer"] },
  "update",
  "article",
  matrix,
  { ownerId: "999" },
); // false
```

That `ownerId` has to come from a real lookup (e.g. `article.authorId` from your DB row). 
It is never something the caller gets to asus that would defeat the whole point of an ownership check.

## Attaching the Middleware

`authorize()` wraps `canUser()` so it can sit directly on an Express route:

```ts
import express from "express";
import { authorize } from "./src";
import { matrix } from "./exampleMatrix";

const app = express();

app.put(
  "/articles/:id",
  authorize("update", "article", matrix, (req) => ({
    ownerId: getArticleOwnerFromDb(req.params.id),
  })),
  (req, res) => {
    res.json({ success: true });
  },
);
```

What happens on a request:

- if there's no `req.user`, it responds `401 Unauthorized`
- if `canUser()` says no, it responds `403 Forbidden` and the handler never runs
- if `canUser()` says yes, it calls `next()` and the handler runs like normal

The route only ever declares the action and resource type it needs (plus an optional 
"how do I find the owner" callback for own-scoped routes). No permission logic ever lives inside the handler itself.

## Multiple Roles

A user can hold as many roles as they want. The rule is: **if any one role grants the action, the user is allowed** 
(unless a deny from another role steps ie see below). The order the roles are listed in never changes the result.

```ts
canUser(
  { id: "1", roles: ["writer", "reviewer"] },
  "create",
  "article",
  matrix,
); // true writer grants it

canUser(
  { id: "1", roles: ["reviewer", "writer"] }, // same roles, different order
  "create",
  "article",
  matrix,
); // true still true
```

## Wildcard Actions

`"*"` inside an `allow` array means "every action on this resource," including 
actions that were never named anywhere in the matrix.

```ts
admin: {
  article: {
    allow: ["*"],
  },
},
```

```ts
canUser({ id: "1", roles: ["admin"] }, "archive", "article", matrix); // true
canUser({ id: "1", roles: ["admin"] }, "publish", "article", matrix); // true
```

A wildcard only applies to the resource type it's declared undee an admin with `article: { allow: ["*"] }` gets nothing on `comment` 
unless that's declared too.

## Deny Rules and Precedence

This is the rule the whole matrix is built around: **an explicit deny always wins**, 
no matter what else says yee including a wildcard, and including a wildcard coming from a *different* role the same user holds.

```ts
editor: {
  article: {
    allow: ["read"],
    deny: ["delete"],
  },
},
```

```ts
canUser({ id: "1", roles: ["editor"] }, "delete", "article", matrix); // false

// even stacked with an admin wildcard role, deny still wins:
canUser({ id: "1", roles: ["admin", "editor"] }, "delete", "article", matrix); // false
canUser({ id: "1", roles: ["editor", "admin"] }, "delete", "article", matrix); // false order doesn't matter here either
```

The reasoning: allow rules are additive and easy to accumulate by accident once you have multiple roles and inheritance in play. Deny is the one tool for saying "no, never, not even if something else says yese so it has to be the strongest rule in the system, or it's useless as a safety mechanism.

## Ownership Checks

Some actions should only be allowed on resources the user actually owne the classic case is "an editor can update their own articles, not everyone else's."

```ts
editor: {
  article: {
    allow: ["read"],
    own: ["update"],
    deny: ["delete"],
  },
},
```

`canUser()` takes an optional `ResourceInstance` (just `{ ownerId: string }`) as its last argument. It compares `resourceInstance.ownerId` to `user.ide it never takes anyone's word for who owns something. Your application is responsible for fetching the real owner (from your database) and passing it in. The library will not accept a `req.body.ownerId` or anything a client could fake.

```ts
canUser(
  { id: "1", roles: ["editor"] },
  "update",
  "article",
  matrix,
  { ownerId: "1" },
); // true

canUser(
  { id: "1", roles: ["editor"] },
  "update",
  "article",
  matrix,
  { ownerId: "2" },
); // false
```

## Role Inheritance

A role can `extend` another role and pick up everything the parent grants, without re-declaring it:

```ts
editor: {
  extends: ["writer"],
  article: {
    own: ["update"],
    deny: ["delete"],
  },
},
```

Inheritance resolves through chains toe if A extends B and B extends C, 
A ends up with its own rules plus everything from B and C. 
The resolving happens once, when the matrix is loaded (not on every request), by walking the `extends` chain and merging rules together.

A child's own `deny` still beats anything it inheritee so a role can extend a
 very permissive parent and still lock down one specific action for itself.

Circular inheritance (A extends B, B extends e or a role extending itself) is 
rejected the moment the matrix loads, with an error naming the roles involved in the cycle.
 It's caught at configuration time on purpose if it were only caught at request time, you'd get either an 
 infinite loop or a stack overflow on some unlucky user's request in production, which is a much worse place to find out your config is broken.

## Known Limitations

- There's no support yet for resource-instance-level deny (e.g. "deny this one specific article to this one specific role"e deny is scoped to resource *type*, same as allow.
- The DSL doesn't currently validate that role names referenced in `extends` actually exist in the matrix before resolvine a typo'd parent role name silently resolves to "no extra permissions" rather than throwing.
- Middleware assumes `req.user` is already populated by an earlier auth step. This library does not do authenticatioe it only makes the yes/no decision once identity is known.
- Wildcard actions are all-or-nothing per resource type there's no way to wildcard "everything except delete" in one line; you'd combine `allow: ["*"]` with an explicit `deny`.

