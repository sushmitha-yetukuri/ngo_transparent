-- Create storage bucket for NGO documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-9op2p3o5hfy9_ngo_documents',
  'app-9op2p3o5hfy9_ngo_documents',
  true,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
);

-- Storage policies for document uploads
CREATE POLICY "Anyone can view documents"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'app-9op2p3o5hfy9_ngo_documents');

CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'app-9op2p3o5hfy9_ngo_documents');

CREATE POLICY "Users can update their own documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'app-9op2p3o5hfy9_ngo_documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'app-9op2p3o5hfy9_ngo_documents' AND auth.uid()::text = (storage.foldername(name))[1]);