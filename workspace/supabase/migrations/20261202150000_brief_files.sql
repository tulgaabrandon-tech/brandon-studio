-- Brief files and client logos: the private "work" bucket also takes documents (pptx, pdf, docx, xlsx, ai, zip...).
-- Still private: files open only for people logged in to the studio, through short-lived links.
update storage.buckets set allowed_mime_types = null, file_size_limit = 52428800 where id = 'work';
