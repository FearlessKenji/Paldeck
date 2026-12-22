function splitIdText(value) {
	return String(value || ``)
		.split(/[\s,]+/u)
		.map(part => part.trim())
		.filter(part => part && !part.includes(`(REQUIRED)`));
}

function normalizeIdList(value) {
	if (Array.isArray(value)) {
		return value
			.flatMap(item => normalizeIdList(item))
			.filter(Boolean);
	}

	return splitIdText(value);
}

function uniqueIdList(values) {
	return [...new Set(values.map(value => String(value).trim()).filter(Boolean))];
}

function getConfiguredOwnerIds(config = {}) {
	return uniqueIdList(normalizeIdList(config.botOwners ?? config.ownerIds ?? config.botOwner ?? config.ownerId));
}

function getConfiguredGuildIds(config = {}) {
	return uniqueIdList(normalizeIdList(config.guildIds ?? config.guildIDs ?? config.guildId ?? config.guildID));
}

function getConfiguredSuggestionsChannelId(config = {}) {
	const raw = config.suggestionsChannelId ?? config.suggestionsChannelID ?? config.suggestionChannelId ?? ``;
	const normalized = String(raw || ``).trim();

	if (!normalized || normalized.includes(`(REQUIRED)`) || normalized.includes(`(OPTIONAL)`)) {
		return null;
	}

	return normalized;
}

function isConfiguredOwner(config = {}, userId) {
	const ownerIds = getConfiguredOwnerIds(config);

	return Boolean(userId && ownerIds.includes(String(userId)));
}

module.exports = {
	getConfiguredGuildIds,
	getConfiguredOwnerIds,
	getConfiguredSuggestionsChannelId,
	isConfiguredOwner,
	normalizeIdList,
};
