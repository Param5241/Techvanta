import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const roles = pgTable('user_roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  authProvider: text('auth_provider').notNull().default('email'),
  roleId: integer('role_id')
    .references(() => roles.id)
    .notNull(),
  role: text('role').notNull().default('user'),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  icon: text('icon').notNull().default('Code2'),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  deliverables: jsonb('deliverables').$type<string[]>().notNull().default([]),
  sortOrder: integer('sort_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const technologies = pgTable('technologies', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const websiteContent = pgTable('website_content', {
  id: serial('id').primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  title: text('title').notNull().default(''),
  subtitle: text('subtitle').notNull().default(''),
  body: text('body').notNull().default(''),
  ctaLabel: text('cta_label').notNull().default(''),
  ctaLink: text('cta_link').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  extraData: jsonb('extra_data').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactEnquiries = pgTable('contact_enquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('New'),
  adminNotes: text('admin_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const websiteSettings = pgTable('website_settings', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull().default('Techvanta Solutions'),
  tagline: text('tagline').notNull().default('Innovate. Develop. Transform.'),
  logoUrl: text('logo_url').notNull().default('/assets/aistudio/Logo_2d6dc28f.png'),
  contactEmail: text('contact_email').notNull().default('techvantasolutions1@gmail.com'),
  contactPhone: text('contact_phone').notNull().default(''),
  address: text('address')
    .notNull()
    .default('SG Highway, Prahlad Nagar, Ahmedabad, Gujarat 380015, India'),
  linkedinUrl: text('linkedin_url')
    .notNull()
    .default('https://www.linkedin.com/company/techvanta-solutions'),
  githubUrl: text('github_url').notNull().default(''),
  twitterUrl: text('twitter_url').notNull().default(''),
  footerCopyright: text('footer_copyright')
    .notNull()
    .default('© 2026 Techvanta Solutions. All rights reserved.'),
  footerSummary: text('footer_summary')
    .notNull()
    .default(
      'Custom software engineering, cloud infrastructure, QA automation, and network systems from Ahmedabad, India.'
    ),
  seoTitle: text('seo_title')
    .notNull()
    .default('Techvanta Solutions | Innovate. Develop. Transform.'),
  seoDescription: text('seo_description')
    .notNull()
    .default(
      'Techvanta Solutions is an IT services and technology company in Ahmedabad, Gujarat, India delivering custom software, web & mobile applications, cloud DevOps, QA, and network automation.'
    ),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  category: text('category').notNull().default('website'),
  uploadedBy: integer('uploaded_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const passwordResets = pgTable('password_resets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  tokenHash: text('token_hash').notNull(),
  status: text('status').notNull().default('pending'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  roleRecord: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  mediaAssets: many(mediaAssets),
  passwordResets: many(passwordResets),
}));

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  uploader: one(users, {
    fields: [mediaAssets.uploadedBy],
    references: [users.id],
  }),
}));

export const passwordResetsRelations = relations(passwordResets, ({ one }) => ({
  user: one(users, {
    fields: [passwordResets.userId],
    references: [users.id],
  }),
}));
