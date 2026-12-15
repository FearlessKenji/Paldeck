#!/usr/bin/env node

const fs = require(`node:fs`);
const path = require(`node:path`);
const { loadInstalledSnapshot } = require(`../game/load-installed-snapshot.js`);

const root = path.resolve(__dirname, `../..`);
const itemFile = path.join(root, `data/itemData.json`);
const palFile = path.join(root, `data/palData.json`);
const itemData = JSON.parse(fs.readFileSync(itemFile, `utf8`));
const palData = JSON.parse(fs.readFileSync(palFile, `utf8`));

function id(value) {
	return String(value).split(`/`).at(-1).toLowerCase();
}

function slotDrops(row, area) {
	const prefix = area ? `Area` : ``;
	return Array.from({ length: 10 }, (_, index) => index + 1).flatMap(slot => {
		const item = row[`${prefix}ItemId${slot}`];
		const rate = row[`${prefix}Rate${slot}`];
		if (!item || item === `None` || !(rate > 0)) {
			return [];
		}
		const min = row[`${area ? `AreaMin` : `min`}${slot}`];
		const max = row[`${prefix}Max${slot}`];
		return [{ item, quantity: min === max ? String(min) : `${min}–${max}`, probability: `${rate}%` }];
	});
}

function encounterKey({ pal, variant, level }) {
	return [pal, variant, level].join(`\0`);
}

function collectPublishedEncounters(items, confirmedItemIds) {
	const encounters = new Map();
	for (const item of items.filter(candidate => confirmedItemIds.has(id(candidate.code)))) {
		for (const drop of item.droppedBy || []) {
			if (drop.level && [`World Tree`, `Alpha`].includes(drop.variant)) {
				encounters.set(encounterKey(drop), { pal: drop.pal, variant: drop.variant, level: drop.level });
			}
		}
	}
	return encounters;
}

function areaDrops(row) {
	return row.AreaType === `EPalDropItemAreaType::WorldTree` ? slotDrops(row, true) : [];
}

function matchesPublished(items, key, drops) {
	const published = items.flatMap(item => (item.droppedBy || [])
		.filter(drop => encounterKey(drop) === key)
		.map(drop => ({ item: id(item.code), quantity: drop.quantity, probability: drop.probability })));
	return published.length === drops.length && published.every(drop => drops.some(value =>
		id(value.item) === drop.item && value.quantity === drop.quantity && value.probability === drop.probability));
}

function updatePalCard(pal, encounter, regionalItems, dropNames) {
	if (encounter.variant !== `World Tree` || !pal.worldTreeDrops?.[encounter.level]) {
		return;
	}
	const old = pal.worldTreeDrops[encounter.level].split(`, `);
	const regionalNames = new Set(regionalItems.map(item => item.name));
	const retained = old.filter(name => !regionalNames.has(name) || dropNames.includes(name));
	pal.worldTreeDrops[encounter.level] = [...new Set([...retained, ...dropNames])].join(`, `);
}

function updatePublishedEncounters(rows, items, pals) {
	const confirmedItemIds = new Set(rows.flatMap(areaDrops).map(drop => id(drop.item)));
	if (!confirmedItemIds.size) {
		throw new Error(`No decoded World Tree area drop slots.`);
	}
	const encounters = collectPublishedEncounters(items, confirmedItemIds);
	const byPal = new Map(pals.map(pal => [pal.name, pal]));
	const byItem = new Map(items.map(item => [id(item.code), item]));
	const regionalItems = items.filter(item => confirmedItemIds.has(id(item.code)));
	const synchronized = new Set();
	let changed = 0;
	for (const [key, encounter] of encounters) {
		const pal = byPal.get(encounter.pal);
		const actor = `${encounter.variant === `Alpha` ? `boss_` : ``}${pal?.breeding?.id}`;
		// The native lookup iterates the table and keeps the last matching row at or below the actor's level.
		const row = rows.findLast(candidate => candidate.CharacterID.toLowerCase() === actor && candidate.Level <= encounter.level);
		if (!row) {
			continue;
		}
		// The selected row contributes its regular slots, then its area slots when the region matches.
		const drops = [...slotDrops(row, false), ...areaDrops(row)].filter(drop => confirmedItemIds.has(id(drop.item)));
		if (new Set(drops.map(drop => id(drop.item))).size !== drops.length) {
			continue;
		}
		synchronized.add(key);
		if (matchesPublished(regionalItems, key, drops)) {
			continue;
		}
		for (const item of regionalItems) {
			item.droppedBy = (item.droppedBy || []).filter(drop => encounterKey(drop) !== key);
		}
		for (const { item, quantity, probability } of drops) {
			const product = byItem.get(id(item));
			if (!product) {
				throw new Error(`Uncatalogued regional drop: ${item}`);
			}
			product.droppedBy.push({ ...encounter, quantity, probability });
		}
		updatePalCard(pal, encounter, regionalItems, drops.map(drop => byItem.get(id(drop.item)).name));
		changed += 1;
	}
	return {
		synchronized: synchronized.size,
		changed,
		unverified: encounters.size - synchronized.size,
	};
}

const snapshot = loadInstalledSnapshot();
const rows = Object.values(snapshot.tables.palDrops || {});
const common = snapshot.tables._decodedTables[`Pal/Content/Pal/DataTable/Character/DT_PalDropItem_Common`];
if (JSON.stringify(common) !== JSON.stringify(snapshot.tables.palDrops)) {
	throw new Error(`World Tree drop verification requires identical composite and common row order.`);
}
const result = updatePublishedEncounters(rows, itemData.Items, palData.Pals);
console.log(`Build ${snapshot.buildId}: ${result.synchronized} World Tree drop groups verified.`);
console.log(`${result.changed} differ from the catalog and ${result.unverified} require review.`);
if (process.argv.includes(`--write`)) {
	fs.writeFileSync(itemFile, `${JSON.stringify(itemData, null, `\t`)}\n`);
	fs.writeFileSync(palFile, `${JSON.stringify(palData, null, `\t`)}\n`);
}
