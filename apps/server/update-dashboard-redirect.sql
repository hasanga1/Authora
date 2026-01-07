-- Update the dashboard application redirect URI to point to backend callback
UPDATE application_redirect_uris 
SET uri = 'http://localhost:4000/auth/callback'
WHERE application_id IN (
  SELECT id FROM applications WHERE client_id = 'iam_dashboard_client'
);

-- Verify the update
SELECT 
  a.name,
  a.client_id,
  a.is_public_client,
  aru.uri as redirect_uri
FROM applications a
JOIN application_redirect_uris aru ON a.id = aru.application_id
WHERE a.client_id = 'iam_dashboard_client';
