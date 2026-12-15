#!/usr/bin/env node

const fs = require(`node:fs`);
const path = require(`node:path`);
const { loadInstalledSnapshot } = require(`../game/load-installed-snapshot.js`);

const ROOT_DIR = path.resolve(__dirname, `..`, `..`);
const PAL_DATA_PATH = path.join(ROOT_DIR, `data`, `palData.json`);
const PAL_BREEDING_PATH = path.join(ROOT_DIR, `data`, `palBreeding.json`);
const BREEDING_ELIGIBILITY_OVERRIDES = new Map([
	[`Astralym`, { canBeParent: false, canBeChild: false }],
	// A single Panthalus can breed with another species, but the one-per-base rule makes Panthalus + Panthalus impossible.
	[`Panthalus`, { canBeParent: true, canBeChild: false }],
]);

function unqualifiedName(value) {
	return String(value || ``).split(`::`).at(-1).toLowerCase();
}

function normalizeGender(value) {
	const gender = unqualifiedName(value);
	return gender && gender !== `none` ? gender : null;
}

function applyEligibilityOverride(pal) {
	const eligibilityOverride = BREEDING_ELIGIBILITY_OVERRIDES.get(pal.name);
	if (eligibilityOverride) {
		Object.assign(pal.breeding, eligibilityOverride);
	}
}

function buildUniqueCombinations(palFile, combinations) {
	const namesById = new Map(palFile.Pals.map(pal => [String(pal.breeding.id).toLowerCase(), pal.name]));
	return Object.entries(combinations).map(([row, source]) => ({
		row,
		parentA: namesById.get(unqualifiedName(source.ParentTribeA)),
		parentAGender: normalizeGender(source.ParentGenderA),
		parentB: namesById.get(unqualifiedName(source.ParentTribeB)),
		parentBGender: normalizeGender(source.ParentGenderB),
		child: namesById.get(unqualifiedName(source.ChildCharacterID)),
	})).filter(row => {
		if (!row.parentA || !row.parentB || !row.child) {
			throw new Error(`Unmapped installed-game combination row ${row.row}.`);
		}
		return row.parentA !== row.parentB || row.parentA !== row.child;
	}).map(row => {
		if (!row.parentAGender && !row.parentBGender) {
			delete row.parentAGender;
			delete row.parentBGender;
		}
		return row;
	});
}

function synchronizeBreedingData({ palFile, breedingFile, parameters, combinations }) {
	// Preserve the original table order for ties in breeding rank and priority.
	const rows = new Map(Object.entries(parameters)
		.map(([id, row], index) => [id.toLowerCase(), { ...row, index }]));
	const uniqueCombinations = buildUniqueCombinations(palFile, combinations);
	const uniqueChildren = new Set(uniqueCombinations.map(row => row.child));
	for (const pal of palFile.Pals) {
		const row = rows.get(String(pal.breeding?.id).toLowerCase());
		if (!row || typeof row.IgnoreCombi !== `boolean`) {
			throw new Error(`Missing installed-game breeding row for ${pal.name} (${pal.breeding?.id}).`);
		}
		const hasRank = Number.isInteger(row.CombiRank) && row.CombiRank < 9999;
		pal.breeding.rank = hasRank ? row.CombiRank : null;
		pal.breeding.priority = hasRank ? row.CombiDuplicatePriority : null;
		pal.breeding.index = row.index;
		pal.breeding.ignoreCombi = row.IgnoreCombi;
		pal.breeding.canBeParent = hasRank && !pal.hidden;
		pal.breeding.canBeChild = hasRank && !pal.hidden;
		pal.breeding.canBeStandardChild = hasRank && !row.IgnoreCombi && !uniqueChildren.has(pal.name);
		applyEligibilityOverride(pal);
	}
	breedingFile.UniqueCombinations = uniqueCombinations;
	delete breedingFile.GenderedPairResults;
	return { breedingFile, palFile };
}

function serialize(value) {
	return `${JSON.stringify(value, null, `\t`)}\n`;
}

const write = process.argv.includes(`--write`);
const snapshot = loadInstalledSnapshot();
// The simplified Pal export can omit breeding flags and fixed combinations.
const combinations = snapshot.tables._decodedTables[`Pal/Content/Pal/DataTable/Character/DT_PalCombiUnique`];
const parameters = snapshot.tables._decodedTables[`Pal/Content/Pal/DataTable/Character/DT_PalMonsterParameter`];
if (!Object.keys(combinations || {}).length) {
	throw new Error(`Installed game table snapshot has no fixed breeding combinations.`);
}
const originalPalData = fs.readFileSync(PAL_DATA_PATH, `utf8`);
const originalBreedingData = fs.readFileSync(PAL_BREEDING_PATH, `utf8`);
const synchronized = synchronizeBreedingData({
	palFile: JSON.parse(originalPalData),
	breedingFile: JSON.parse(originalBreedingData),
	parameters,
	combinations,
});
const palOutput = serialize(synchronized.palFile);
const breedingOutput = serialize(synchronized.breedingFile);
if (write) {
	fs.writeFileSync(PAL_DATA_PATH, palOutput);
	fs.writeFileSync(PAL_BREEDING_PATH, breedingOutput);
}
console.log(`${write ? `Updated` : `Checked`} installed breeding data for ${synchronized.palFile.Pals.length} Pals and ${synchronized.breedingFile.UniqueCombinations.length} fixed combinations from build ${snapshot.buildId}.`);
if (!write && (palOutput !== originalPalData || breedingOutput !== originalBreedingData)) {
	console.log(`Breeding data requires synchronization; rerun with --write.`);
	process.exitCode = 1;
}

module.exports = { buildUniqueCombinations, synchronizeBreedingData };
