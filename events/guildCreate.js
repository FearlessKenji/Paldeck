const { Events } = require(`discord.js`);
const { info, error, warn } = require(`../utils/writeLog.js`);
const { JoinedServers } = require(`../database/dbObjects.js`);
const { blockedSubject } = require(`../utils/botAccess.js`);

module.exports = {
	name: Events.GuildCreate,
	async execute(guild) {
		try {
			const owner = await guild.fetchOwner();
			const blockedReason = await blockedSubject({ guildId: guild.id, userId: owner.id });

			if (blockedReason) {
				info(`Leaving banned server: ${guild.name} | ID: ${guild.id}`);
				await guild.leave();
				await JoinedServers.destroy({ where: { guild_id: guild.id } }).catch(err => {
					warn(`Could not remove the blocked guild after leaving it.`, { meta: { error: err.message, guildId: guild.id } });
				});
				return;
			}
			info(`Added to new server: ${guild.name} | ID: ${guild.id} | Owner: ${owner} | OwnerUsername: ${owner.user.username}.`);
			// Add the guild and owner information to the JoinedServers table
			await JoinedServers.upsert({
				guild_id: guild.id,
				guild_name: guild.name,
				owner_id: owner.id,
				owner_username: owner.user.username,
			});
		} catch (err) {
			error(`Failed to update log upon arrival.`, err);
		}
	},
};
