# Changelog

## [0.5.2] - 2027-01-02

### Added

- Added `StructureLogicMirror` and `StructureLogicTransmitter` to the device catalog and generated device classes; the device hash lookup now also covers other connectable structures without a static logic list

### Fixed

- Empty `lb`, `lbn`, `lbs`, and `lbns` batch reads now match the game per batch mode (`Average` returns `NaN`, `Maximum` returns `-Infinity`/`ninf`, `Sum`/`Minimum`/`Count` return `0`), and invalid batch modes still report an error when no devices match (issue #26)
- `ninf` constant now evaluates to `-Infinity` instead of `+Infinity` (issue #26)
- `jal` and branch-and-link instructions now store the next line index in `ra` instead of the jumping instruction's own line (issue #26)
- Device hash arguments accept prefabs that have dynamic logic or no static logic list (such as `StructureLogicMirror` and `StructureLogicTransmitter`), so `sb`/`lb` targeting a Logic Mirror no longer report `Invalid argument must be valid device Hash` (vscode-ic10 issue #5)

## [0.5.1] - 2027-01-02

### Fixed

- Implemented `Count` batch mode (`batchMode = 4`) for `lb`, `lbn`, `lbs`, and `lbns`; previously it fell through to the default branch and returned 0
- Allowed register aliases and defines in enum arguments such as `batchMode`, `logic`, `logicSlot`, and `logicReagentMode`

## [0.5.0] - 2026-12-27

### Added

- Fractional per-stack reagent composition for items such as Reagent Mix, including environment slot serialization and public ItemEntity accessors

## [0.4.0] - 2026-12-27

### Added

- Per-device plugin bindings in environment schemas and public device behavior contracts for debugger hosts

## [0.3.17] - 2026-12-19

### Changed

- Rebuilt the distribution with the current source and release tooling

## [0.3.16] - 2026-12-19

### Changed

- Build ESM, CommonJS, and UMD packages with Bun 1.5 library mode and publish the generated `dist` package
- Replace Biome with Bun linting, formatting, and type checking
- Updated `@stationeers-ic/exact-ic10-math` to 1.1.3

## [0.3.15] - 2026-12-18

### Added

- Device classes and environment schema entries for Forge and Large Payload Bay

### Changed

- Updated game constants, devices, items, logic metadata, and translations from the latest Stationeers assets

## [0.3.14] - 2026-12-16

### Fixed

- Real runner initialization preserves initial device and chip state, including Filtration and Air Conditioner properties read through housing pins

## [0.3.13] - 2026-12-15

### Changed

- Improved npm release validation and registry propagation checks

## [0.3.12] - 2026-12-13

### Fixed

- Error collection and environment serialization now work on Node.js 20 without Iterator Helpers

## [0.3.11] - 2026-12-13

### Fixed

- `define` now accepts zero as a constant value

## [0.3.10] - 2026-12-13

### Added

- Overlay ports for Liquid Pipe Analyzer and Cable Analyzer devices
- Regression coverage for analyzer overlays, integrated chip slots, pipe-only Filtration execution, and sleep timing

### Fixed

- Programmable chips now use the slot declared by device metadata, including slot 2 for Filtration
- Legacy serialized IC entries no longer replace the real Chip object or occupy Gas Filter slots
- Error collection works for Housing devices without a default data network while preserving portless network support
- `sleep` converts seconds to milliseconds exactly once
