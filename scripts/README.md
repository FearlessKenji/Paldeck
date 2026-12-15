# Developer Scripts

Use the stable commands in `package.json` for normal workflows. Script entry points are grouped by the data or artifact they maintain:

- `breeding/`: breeding audits, synchronization, updates, and native inspection.
- `game/`: installed-game snapshot inspection and cross-table audits.
- `items/`: item validation, synchronization, compaction, and PalDB updates.
- `journals/`: installed-game and PalDB journal synchronization.
- `maps/`: Pal, item, journal, and source-map generation and maintenance.
- `pals/`: Pal validation, synchronization, location audits, and PalDB updates.
- `maintenance/`: narrow, repeatable catalog and map corrections.
- `lib/`: reusable helpers grouped by item, map, PalDB, and shared concerns.
- `smoke/`: repository and interaction regression suites used by `smokeTest.js`.

Naming conventions:

- `audit` compares local data with an external or installed authoritative source without writing.
- `validate` enforces local repository invariants.
- `sync` derives local data from an authoritative source and writes only with the documented write option.
- `update` fetches and merges upstream PalDB data.
- `generate` produces derived artifacts such as maps.
- `apply` performs a narrow maintenance correction and defaults to validation when supported.

## Palworld v1.1 extraction

For Steam build `27199634`, run `game/repair-installed-mapping.py` with the installed Windows shipping executable, its Steam manifest, and the verified build `25246127` mapping as the baseline. The build-specific repair checks the executable and baseline SHA-256 digests against the reviewed inputs before applying its named schema and enum changes. Decode the installed PAK with the resulting mapping and verify the new snapshot's build ID before use.

Run `node scripts/items/sync-world-tree-drops.js --snapshot <path>` to check World Tree drops against published encounters. Add `--write` to update differences. Build `27199634` uses the last qualifying row in table order and combines its regular slots with its matching area slots. The sync checks that the common and composite table order agree.

For the build `27199634` Windows executable, the drop row lookup at RVA `0x2ef9b80` copies one selected row, and the drop routine at RVA `0x2efa7b0` tests the area before processing the extra slots. The mutation routines at RVAs `0x2e62080` and `0x2ef5250` perform the ordinary mutation roll and then the Ancient Hatchery's conditional Radiant roll. The serialized settings override the Radiant rate to 0.6 and give Golden Chikipi five pool entries. The rank threshold of 140 comes from the settings constructor at RVA `0x2fbe0f0`, because the serialized asset inherits that default. The candidate pool at RVA `0x2eeb460` includes 260 distinct eligible base Pals before the extra entries.
