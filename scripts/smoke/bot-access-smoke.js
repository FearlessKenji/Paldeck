const { assert, requireFresh, resolveProject } = require(`./shared.js`);

function blockedInteraction({ guildId, handlers, replies, userId }, flags) {
	return {
		client: {
			commands: new Map([[`item`, handlers]]),
		},
		commandName: `item`,
		createdTimestamp: Date.now(),
		customId: `item:test`,
		deferred: false,
		guildId,
		isAutocomplete: () => flags.autocomplete,
		isButton: () => flags.button,
		isChatInputCommand: () => flags.command,
		isStringSelectMenu: () => flags.select,
		replied: false,
		reply: async payload => { replies.push(payload); },
		user: { id: userId },
	};
}

async function validateRestrictedUserInteractions({ bannedUserId, guildId, interactionEvent, messageEvent }) {
	const replies = [];
	const state = { calls: 0, forwardedDm: false };
	const handlers = {
		autocomplete: async () => { state.calls += 1; },
		execute: async () => { state.calls += 1; },
		handleButton: async () => { state.calls += 1; },
		handleSelectMenu: async () => { state.calls += 1; },
	};
	const fixture = { guildId, handlers, replies, userId: bannedUserId };

	await interactionEvent.execute(blockedInteraction(fixture, { command: true }));
	await interactionEvent.execute(blockedInteraction(fixture, { button: true }));
	await interactionEvent.execute(blockedInteraction(fixture, { select: true }));

	let autocompleteChoices = null;
	const autocomplete = blockedInteraction(fixture, { autocomplete: true });
	autocomplete.respond = async choices => {
		autocompleteChoices = choices;
	};
	await interactionEvent.execute(autocomplete);

	assert(state.calls === 0, `Banned users must not reach command or component handlers.`);
	assert(replies.length === 3 && replies.every(payload => payload.flags === 64),
		`Banned command and component interactions should receive private denials.`);
	assert(Array.isArray(autocompleteChoices) && autocompleteChoices.length === 0,
		`Banned autocomplete interactions should receive no choices.`);

	await messageEvent.execute({
		attachments: new Map(),
		author: { bot: false, id: bannedUserId },
		client: {
			channels: {
				fetch: async () => {
					state.forwardedDm = true;
					return null;
				},
			},
		},
		content: `Restricted direct message`,
		guildId: null,
		stickers: new Map(),
	});
	assert(!state.forwardedDm, `Banned users must not have direct messages processed or forwarded.`);
}

async function validateBannedOwnerHandling({ actorId, banCommand, guildCreateEvent, guildId, ownerId, targetId }) {
	const { BannedUsers, JoinedServers } = require(resolveProject(`database`, `dbObjects.js`));
	let inviteLeaveCalls = 0;
	let commandLeaveCalls = 0;

	await guildCreateEvent.execute({
		fetchOwner: async () => ({ id: ownerId, user: { username: `Restricted Smoke User` } }),
		id: guildId,
		leave: async () => { inviteLeaveCalls += 1; },
		name: `Restricted Reinvite Guild`,
	});
	assert(inviteLeaveCalls === 1, `Paldeck should leave a re-invited guild owned by a banned user.`);

	await JoinedServers.create({
		guild_id: guildId,
		guild_name: `Restricted Owned Guild`,
		owner_id: targetId,
		owner_username: `Ban Command Target`,
	});
	const acknowledgement = { content: `` };
	await banCommand.execute({
		client: {
			guilds: {
				fetch: async requestedGuildId => {
					if (requestedGuildId !== guildId) {
						return null;
					}
					return {
						id: guildId,
						leave: async () => { commandLeaveCalls += 1; },
						name: `Restricted Owned Guild`,
					};
				},
			},
			users: {
				fetch: async requestedUserId => {
					if (requestedUserId !== targetId) {
						return null;
					}
					return {
						id: targetId,
						username: `Ban Command Target`,
					};
				},
			},
		},
		deferReply: async () => undefined,
		editReply: async content => { acknowledgement.content = content; },
		options: {
			getString: () => targetId,
			getSubcommand: () => `user`,
		},
		reply: async () => undefined,
		user: { id: actorId },
	});

	assert(await BannedUsers.findByPk(targetId), `/ban user should persist the user restriction.`);
	assert(commandLeaveCalls === 1 && !await JoinedServers.findByPk(guildId),
		`/ban user should immediately leave and forget servers owned by the restricted user.`);
	assert(acknowledgement.content.includes(`Restricted Owned Guild`),
		`/ban user should report the owned servers Paldeck left.`);
}

async function validateBotRestrictions() {
	const { BannedUsers, JoinedServers } = require(resolveProject(`database`, `dbObjects.js`));
	const config = require(resolveProject(`config`, `configCheck.js`));
	const { getConfiguredOwnerIds } = requireFresh(`utils`, `configValues.js`);
	const interactionEvent = requireFresh(`events`, `eventsInteractionCreate.js`);
	const messageEvent = requireFresh(`events`, `messageCreate.js`);
	const guildCreateEvent = requireFresh(`events`, `guildCreate.js`);
	const banCommand = requireFresh(`commands`, `guildCommands`, `utility`, `ban.js`);
	const ownerId = getConfiguredOwnerIds(config)[0];
	const bannedUserId = `510000000000000001`;
	const banCommandTargetId = `510000000000000002`;
	const guildId = `520000000000000001`;

	try {
		await BannedUsers.create({ user_id: bannedUserId, user_username: `Restricted Smoke User` });
		const { blockedSubject, isBannedUser } = requireFresh(`utils`, `botAccess.js`);
		assert(await isBannedUser(bannedUserId), `Restricted smoke user should be persisted in BannedUsers.`);
		assert(await blockedSubject({ guildId, userId: bannedUserId }) === `user`,
			`Restricted smoke user should block guild interactions and invitations.`);
		await validateRestrictedUserInteractions({ bannedUserId, guildId, interactionEvent, messageEvent });
		await validateBannedOwnerHandling({
			actorId: ownerId,
			banCommand,
			guildCreateEvent,
			guildId,
			ownerId: bannedUserId,
			targetId: banCommandTargetId,
		});
	} finally {
		await BannedUsers.destroy({ where: { user_id: bannedUserId } });
		await BannedUsers.destroy({ where: { user_id: banCommandTargetId } });
		await JoinedServers.destroy({ where: { guild_id: guildId } });
	}

	const { isBannedUser } = require(resolveProject(`utils`, `botAccess.js`));
	assert(!await isBannedUser(bannedUserId), `Removing a ban record should invalidate the in-memory restriction cache immediately.`);
}

async function validateSearchSessionCleanup() {
	const { SearchSessions } = require(resolveProject(`database`, `dbObjects.js`));
	const { cleanupExpiredSearchSessions } = requireFresh(`utils`, `searchSessions.js`);
	const now = Date.now();
	const expiredId = `expired-smoke-${process.pid}`;
	const activeId = `active-smoke-${process.pid}`;

	try {
		await SearchSessions.bulkCreate([
			{
				search_id: expiredId,
				user_id: `510000000000000003`,
				criteria: `{}`,
				results: `[]`,
				expires_at: now - 1,
			},
			{
				search_id: activeId,
				user_id: `510000000000000003`,
				criteria: `{}`,
				results: `[]`,
				expires_at: now + 60_000,
			},
		]);
		await cleanupExpiredSearchSessions(now);
		assert(!await SearchSessions.findByPk(expiredId), `Expired search sessions should be deleted by scheduled cleanup.`);
		assert(await SearchSessions.findByPk(activeId), `Unexpired search sessions should survive scheduled cleanup.`);
	} finally {
		await SearchSessions.destroy({ where: { search_id: expiredId } });
		await SearchSessions.destroy({ where: { search_id: activeId } });
	}
}

module.exports = {
	validateBotRestrictions,
	validateSearchSessionCleanup,
};
