const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require(`discord.js`);
const { Suggestions } = require(`../../../database/dbObjects.js`);
const { getSuggestionsChannelId } = require(`../../../utils/suggestionsChannel.js`);
const { error } = require(`../../../utils/writeLog.js`);

function buildSuggestionEmbed(interaction, savedSuggestion, idea) {
	const sourceParts = [
		interaction.guild?.name ? `Server: ${interaction.guild.name}` : null,
		interaction.channel?.name ? `Channel: #${interaction.channel.name}` : null,
	].filter(Boolean);

	return new EmbedBuilder()
		.setAuthor({ name: `Suggestion number ${savedSuggestion.id}` })
		.setColor([255, 255, 255])
		.setTitle(`${interaction.user.username}'s suggestion:`)
		.setDescription(idea)
		.setFooter({ text: sourceParts.join(` | `) || `Direct message or unknown source` });
}

module.exports = {
	data: new SlashCommandBuilder()
		.setName(`suggest`)
		.setDescription(`Suggest a feature!`)
		.addStringOption(option =>
			option
				.setName(`idea`)
				.setDescription(`Please be as specific as possible, especially if reporting a problem.`)
				.setMaxLength(1000)
				.setRequired(true)),

	async execute(interaction) {
		await interaction.deferReply({ flags: MessageFlags.Ephemeral });

		const idea = interaction.options.getString(`idea`);
		const suggestionChannelId = await getSuggestionsChannelId();

		if (!suggestionChannelId) {
			await interaction.editReply(`Suggestions are not configured yet.`);
			return;
		}

		const channel = await interaction.client.channels.fetch(suggestionChannelId).catch(() => null);

		if (!channel?.isTextBased?.() || typeof channel.send !== `function`) {
			await interaction.editReply(`The suggestions channel could not be found.`);
			return;
		}

		const savedSuggestion = await Suggestions.create({
			suggestion: idea,
			author: `${interaction.user.username} (${interaction.user.id})`,
			author_id: interaction.user.id,
			guild_id: interaction.guildId,
			guild_name: interaction.guild?.name || null,
			channel_id: interaction.channelId,
			channel_name: interaction.channel?.name || null,
			accepted: false,
		});

		const suggestion = buildSuggestionEmbed(interaction, savedSuggestion, idea);

		try {
			const message = await channel.send({ embeds: [suggestion] });

			await savedSuggestion.update({ suggestion_id: message.id });
			await interaction.editReply(`Suggestion sent!`);
		} catch (err) {
			await savedSuggestion.destroy().catch(() => null);
			error(`Failed to post suggestion ${savedSuggestion.id} to channel ${suggestionChannelId}.`, err);
			await interaction.editReply(`I could not deliver your suggestion right now. Please try again later.`);
		}
	},
};
