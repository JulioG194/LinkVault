import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { buildSearchVectorSql } from "@/lib/db/search-vector";
import {
  collectionLinks,
  collections,
  linkTags,
  links,
  tags,
  users,
} from "@/lib/db/schema";

const DEMO_EMAIL = process.env.SEED_DEMO_EMAIL ?? "demo@linkvault.dev";
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "demopassword123";
const DEMO_NAME = process.env.SEED_DEMO_NAME ?? "Demo User";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const client = postgres(connectionString, { max: 1 });
const db = drizzle(client);

type SeedLink = {
  url: string;
  title: string;
  description: string;
  tagNames: string[];
};

const seedLinks: SeedLink[] = [
  {
    url: "https://nextjs.org",
    title: "Next.js",
    description: "The React framework for production.",
    tagNames: ["nextjs", "react"],
  },
  {
    url: "https://www.typescriptlang.org",
    title: "TypeScript",
    description: "JavaScript with syntax for types.",
    tagNames: ["typescript"],
  },
  {
    url: "https://orm.drizzle.team",
    title: "Drizzle ORM",
    description: "TypeScript ORM for SQL databases.",
    tagNames: ["drizzle", "typescript"],
  },
];

async function upsertTag(userId: string, name: string): Promise<string> {
  await db
    .insert(tags)
    .values({ userId, name })
    .onConflictDoNothing({ target: [tags.userId, tags.name] });

  const [tag] = await db
    .select({ id: tags.id })
    .from(tags)
    .where(and(eq(tags.userId, userId), eq(tags.name, name)))
    .limit(1);

  if (!tag) {
    throw new Error(`Failed to upsert tag: ${name}`);
  }

  return tag.id;
}

async function seed(): Promise<void> {
  const force = process.env.SEED_FORCE === "1";

  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1);

  if (existingUser && !force) {
    console.log(
      `Demo user ${DEMO_EMAIL} already exists. Set SEED_FORCE=1 to recreate.`,
    );
    await client.end();
    return;
  }

  if (existingUser && force) {
    await db.delete(users).where(eq(users.id, existingUser.id));
    console.log("Removed existing demo user and related data.");
  }

  const passwordHash = await hash(DEMO_PASSWORD, 12);

  const [user] = await db
    .insert(users)
    .values({
      email: DEMO_EMAIL,
      name: DEMO_NAME,
      passwordHash,
    })
    .returning({ id: users.id });

  const createdLinkIds: string[] = [];

  for (const item of seedLinks) {
    const [link] = await db
      .insert(links)
      .values({
        userId: user.id,
        url: item.url,
        title: item.title,
        description: item.description,
        searchVector: buildSearchVectorSql(
          item.title,
          item.description,
          item.url,
        ),
      })
      .returning({ id: links.id });

    createdLinkIds.push(link.id);

    for (const tagName of item.tagNames) {
      const tagId = await upsertTag(user.id, tagName);
      await db
        .insert(linkTags)
        .values({ linkId: link.id, tagId })
        .onConflictDoNothing();
    }
  }

  const collectionSlug = "reading-list";
  const [collection] = await db
    .insert(collections)
    .values({
      userId: user.id,
      name: "Reading List",
      slug: collectionSlug,
      description: "A public demo collection for interviews and local testing.",
      isPublic: true,
    })
    .returning({ id: collections.id });

  for (const [index, linkId] of createdLinkIds.entries()) {
    await db.insert(collectionLinks).values({
      collectionId: collection.id,
      linkId,
      position: index,
    });
  }

  console.log("Seed complete.");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log(`  Public:   /c/${collectionSlug}`);

  await client.end();
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
