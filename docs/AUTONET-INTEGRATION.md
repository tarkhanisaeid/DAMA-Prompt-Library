# AUTONET integration (deferred)
DAMA is the content source. AUTONET owns channel credentials, schedules, delivery, retries and delivery reports. Direct Bale routes are disabled; legacy adapter retained but not imported. No AUTONET repository changes or network calls.

Existing read contract: GET /api/prompts and GET /api/prompts/{id}, published only. Records include id, version, title, category, kind, prompt, examples and updated_at. AUTONET should pin id+version and snapshot content at scheduling time; do not silently substitute newer versions. Future authenticated integration must define service credentials, idempotency, cancellation and status callbacks after reviewing AUTONET's actual architecture. No tokens shared in repository.

Image uploads: optional R2 binding IMAGES, max 8 MiB each, PNG/JPEG/WebP signature checks (not full image decoding). Save prompt before upload, then save URLs. First URL is cover. Only current published references are served publicly. Removing a URL hides it but does not delete storage; orphan cleanup and authenticated preview are pending. R2 not provisioned; external HTTPS URLs remain supported.
