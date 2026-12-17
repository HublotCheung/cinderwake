<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Uploaded CINDERWAKE art kit

Source: user-supplied `9fa1d16ced934305b6ba9e5997de2f53.zip`, targeting
source revision `464d2f5`. The archive was inspected before integration.
Runtime selection: 522 PNG assets; concept boards and contact sheets are not
loaded as game textures. `art-manifest.json` preserves the original manifest
and source hashes.

Terms: Hublot_Cheung non-commercial study and collaborative development,
as supplied with the pack and recorded in the repository LICENSE.
Third-party runtime dependencies retain their own licenses.

52 adapted images are recorded in `docs/accord-art-adaptations.json`: opaque
sky compositing and distinct shield/spiker idle-cycle indicators. Final file
hashes, including copyright metadata, are in the repository OWNERSHIP.json.
New supply cases are painted by `src/art/experience.ts` and used in the
patrol reward loop. Existing procedural textures remain fallback artwork.

Reproduction: run `scripts/import-accord-art.py` with the original archive,
then `scripts/adapt-accord-art.py` with that archive (Pillow required), build,
and run `npm run test:accord-art`. Consult script argument parsers before use.
