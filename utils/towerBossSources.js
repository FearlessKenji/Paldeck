const curatedTowerBossMarkers = require(`../data/curatedTowerBossMarkers.json`);
const gameBossData = require(`../data/gameBossData.json`);

function towerBossSources(itemData) {
	const byGameId = new Map(itemData.Items.map(item => [String(item.code || ``).split(`/`).at(-1), item]));
	const sources = {};
	for (const bossEntry of gameBossData.bosses) {
		const bossType = bossEntry.key.replace(`EPalBossType::`, ``);
		const config = curatedTowerBossMarkers[bossType];
		if (!config) {
			continue;
		}
		const marker = config.marker;
		const rewards = [];
		for (const item of bossEntry.value.OneTimeRewards || []) {
			rewards.push({ gameId: item.Key, difficulty: `Normal`, firstClear: true, quantity: `1`, probability: `100%` });
		}
		const difficultyLabels = { Normal: `Normal`, Hard: `Hard`, Ultra: `Extreme` };
		for (const { key, value } of bossEntry.value.DifficultyParameter) {
			const difficulty = difficultyLabels[key.split(`::`).at(-1)];
			for (const item of value.SuccessItemList || []) {
				rewards.push({ gameId: item.ItemName.Key, difficulty, firstClear: false,
					quantity: item.Min === item.Max ? String(item.Min) : `${item.Min}–${item.Max}`, probability: `${item.Rate}%` });
			}
		}
		for (const reward of rewards) {
			const item = byGameId.get(reward.gameId);
			if (!item) {
				throw new Error(`Unknown tower reward item ${reward.gameId}.`);
			}
			const source = sources[item.id] ||= { entries: [], markers: [], map: config.map };
			source.entries.push({ location: `${config.name}, ${reward.difficulty}${reward.firstClear ? `, first clear only` : ``}`,
				quantity: reward.quantity, probability: reward.probability });
			if (!source.markers.some(value => value.href === marker.href)) {
				source.markers.push(JSON.parse(JSON.stringify(marker)));
			}
		}
	}
	return sources;
}

function withoutTowerMarkers(panel) {
	if (!panel?.markers) {
		return panel;
	}
	return { ...panel, markers: panel.markers.filter(marker => marker.legendType !== `Tower Boss`) };
}

function applyTowerBossSources(itemData) {
	const decodedTowerBossSources = towerBossSources(itemData);
	for (const item of itemData.Items) {
		const tower = decodedTowerBossSources[item.id];
		if (!tower) {
			removeObsoleteTowerSource(item.acquisition);
			continue;
		}
		item.acquisition ||= { sources: [] };
		item.acquisition.sources = (item.acquisition.sources || []).filter(source => source.type !== `Tower Boss`);
		item.acquisition.sources.push({ type: `Tower Boss`, entries: JSON.parse(JSON.stringify(tower.entries)) });
		const markers = JSON.parse(JSON.stringify(tower.markers || [tower.marker]));
		if (item.id.startsWith(`key-sphere-`)) {
			item.acquisition.mapSources = { map: `palpagos`, markers };
			continue;
		}
		const current = item.acquisition.mapSources?.maps || [item.acquisition.mapSources].filter(Boolean);
		const currentTowerMarkers = current.flatMap(panel => (panel.markers || [])
			.filter(marker => marker.legendType === `Tower Boss`).map(marker => [panel.map, marker]));
		const map = tower.map || `palpagos`;
		const mapPath = `data/item-maps/${item.id}-tower-sources.png`;
		// Preserve marker order when the renderer already has the same tower placements.
		if (item.acquisition.map === mapPath &&
			JSON.stringify(currentTowerMarkers) === JSON.stringify(markers.map(marker => [map, marker]))) {
			continue;
		}
		const panels = current.map(withoutTowerMarkers).filter(panel => panel?.markers?.length);
		panels.push({ map, markers });
		const mergedPanels = [];
		for (const panel of panels) {
			const existing = mergedPanels.find(value => value.map === panel.map);
			if (existing) {
				existing.markers.push(...panel.markers);
			} else {
				mergedPanels.push(panel);
			}
		}
		item.acquisition.map = mapPath;
		item.acquisition.mapSources = mergedPanels.length === 1 ? mergedPanels[0] : { maps: mergedPanels };
	}
	return itemData;
}

function removeObsoleteTowerSource(acquisition) {
	if (!acquisition?.sources?.some(source => source.type === `Tower Boss`)) {
		return;
	}
	acquisition.sources = acquisition.sources.filter(source => source.type !== `Tower Boss`);
	const current = acquisition.mapSources?.maps || [acquisition.mapSources].filter(Boolean);
	const panels = current.map(withoutTowerMarkers).filter(panel => panel?.markers?.length);
	// The old image still shows the removed tower pin until the remaining map is rendered.
	delete acquisition.map;
	if (panels.length) {
		acquisition.mapSources = panels.length === 1 ? panels[0] : { maps: panels };
	} else {
		delete acquisition.mapSources;
	}
}

module.exports = { applyTowerBossSources, curatedTowerBossMarkers, towerBossSources };
