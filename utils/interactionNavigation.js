// Replaces or replies to Discord interactions safely, deferring file uploads before Discord's 3-second deadline.
async function replyWithAttachmentSafety(interaction, payload) {
	const hasFiles = Boolean(payload?.files?.length);

	if (
		hasFiles &&
		!interaction.deferred &&
		!interaction.replied &&
		typeof interaction.deferReply === `function` &&
		typeof interaction.editReply === `function`
	) {
		await interaction.deferReply();
		await interaction.editReply(payload);
		return;
	}

	await interaction.reply(payload);
}

async function replaceInteractionMessage(interaction, payload) {
	// Discord retains prior attachments during edits unless they are explicitly cleared before replacement files are uploaded.
	const updatePayload = { ...payload, attachments: [] };
	const hasFiles = Boolean(payload?.files?.length);

	if (
		hasFiles &&
		!interaction.deferred &&
		!interaction.replied &&
		typeof interaction.deferUpdate === `function` &&
		typeof interaction.editReply === `function`
	) {
		await interaction.deferUpdate();
		await interaction.editReply(updatePayload);
		return;
	}

	await interaction.update(updatePayload);
}

module.exports = {
	replaceInteractionMessage,
	replyWithAttachmentSafety,
};
