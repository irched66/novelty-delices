-- Additive metadata for grouping existing media into named albums.
-- Existing records remain intact and are assigned to the default album.
ALTER TABLE media ADD COLUMN album_name TEXT NOT NULL DEFAULT 'عام';
ALTER TABLE media ADD COLUMN caption TEXT;
