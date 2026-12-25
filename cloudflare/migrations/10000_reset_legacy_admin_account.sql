-- NOVELTY DÉLICES — one-time removal of the legacy administrator account.
-- This intentionally resets ONLY authentication records so the owner can create
-- a fresh administrator account through the protected first-setup flow.
-- Products, orders, customers, media, reviews, settings and analytics are untouched.

DELETE FROM auth_recovery_codes;
DELETE FROM auth_recovery_limits;
DELETE FROM auth_attempts;
DELETE FROM admins;
