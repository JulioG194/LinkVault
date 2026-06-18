import { relations } from "drizzle-orm";
import { accounts, sessions, users, verificationTokens } from "./auth";
import { links } from "./links";
import { linkTags, tags } from "./tags";
import { collectionLinks, collections } from "./collections";

export * from "./auth";
export * from "./links";
export * from "./tags";
export * from "./collections";

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  links: many(links),
  tags: many(tags),
  collections: many(collections),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const linksRelations = relations(links, ({ one, many }) => ({
  user: one(users, {
    fields: [links.userId],
    references: [users.id],
  }),
  linkTags: many(linkTags),
  collectionLinks: many(collectionLinks),
}));

export const tagsRelations = relations(tags, ({ one, many }) => ({
  user: one(users, {
    fields: [tags.userId],
    references: [users.id],
  }),
  linkTags: many(linkTags),
}));

export const linkTagsRelations = relations(linkTags, ({ one }) => ({
  link: one(links, {
    fields: [linkTags.linkId],
    references: [links.id],
  }),
  tag: one(tags, {
    fields: [linkTags.tagId],
    references: [tags.id],
  }),
}));

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  user: one(users, {
    fields: [collections.userId],
    references: [users.id],
  }),
  collectionLinks: many(collectionLinks),
}));

export const collectionLinksRelations = relations(collectionLinks, ({ one }) => ({
  collection: one(collections, {
    fields: [collectionLinks.collectionId],
    references: [collections.id],
  }),
  link: one(links, {
    fields: [collectionLinks.linkId],
    references: [links.id],
  }),
}));

// Re-export verification tokens for the Auth.js adapter.
export { verificationTokens };
