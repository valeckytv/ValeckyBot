import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { logger } from '../../utils/logger.js';
import { TitanBotError, ErrorTypes } from '../../utils/errorHandler.js';
import { checkUserPermissions } from '../../utils/permissionGuard.js';
import { deleteUserLevelData } from '../../services/leveling/leveling.js';
import { listLevelUserIds } from '../../services/leveling/levelRoleSyncService.js';
import { syncLevelRoles } from '../../config/bot.js';
import { createEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

// Resets level + XP to 0 AND removes the (LVL X) reward roles.
// Roles must go too, otherwise the startup sync would give the levels back.
export default {
  data: new SlashCommandBuilder()
    .setName('levelreset')
    .setDescription('Reset levels and XP (one member, or everyone) and remove level roles')
    .addUserOption((option) =>
      option
        .setName('user')
        .setDescription('Member to reset. Leave empty to reset EVERYONE.')
        .setRequired(false)
    )
    .addBooleanOption((option) =>
      option
        .setName('confirm')
        .setDescription('Must be True to reset everyone (cannot be undone)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),
  category: 'Leveling',

  async execute(interaction, config, client) {
    await InteractionHelper.safeDefer(interaction);

    const hasPermission = await checkUserPermissions(
      interaction,
      PermissionFlagsBits.ManageGuild,
      'You need ManageGuild permission to use this command.'
    );
    if (!hasPermission) return;

    const guild = interaction.guild;
    const targetUser = interaction.options.getUser('user');
    const confirmed = interaction.options.getBoolean('confirm') === true;

    // One member
    if (targetUser) {
      const member = await guild.members.fetch(targetUser.id).catch(() => null);
      await deleteUserLevelData(client, guild.id, targetUser.id);
      if (member) await syncLevelRoles(member, 0);

      await InteractionHelper.safeEditReply(interaction, {
        embeds: [
          createEmbed({
            title: 'Level Reset',
            description: `${targetUser} is back to **level 0** and their level roles were removed.`,
            color: 'success',
          }),
        ],
      });
      logger.info(`[ADMIN] ${interaction.user.tag} reset levels for ${targetUser.tag} in guild ${guild.id}`);
      return;
    }

    // Everyone
    if (!confirmed) {
      await InteractionHelper.safeEditReply(interaction, {
        embeds: [
          createEmbed({
            title: 'Confirm Reset',
            description:
              'This resets **everyone** to level 0 and removes all level roles. It cannot be undone.\n\n' +
              'Run `/levelreset confirm:True` to do it.',
            color: 'warning',
          }),
        ],
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const members = await guild.members.fetch().catch(() => null);
    if (!members) {
      throw new TitanBotError(
        `Could not fetch members for guild ${guild.id}`,
        ErrorTypes.DISCORD_API ?? ErrorTypes.UNKNOWN,
        'Could not load the member list. Please try again.'
      );
    }

    // Everyone with saved XP (including people who left) + everyone currently in the server
    const userIds = new Set(await listLevelUserIds(client, guild.id));
    for (const m of members.values()) if (!m.user.bot) userIds.add(m.id);

    let reset = 0;
    let rolesCleared = 0;
    for (const userId of userIds) {
      try {
        await deleteUserLevelData(client, guild.id, userId);
        const member = members.get(userId);
        if (member) {
          const before = member.roles.cache.size;
          await syncLevelRoles(member, 0);
          if (member.roles.cache.size < before) rolesCleared += 1;
        }
        reset += 1;
      } catch (error) {
        logger.warn(`Level reset failed for ${userId} in guild ${guild.id}:`, error.message);
      }
    }

    await InteractionHelper.safeEditReply(interaction, {
      embeds: [
        createEmbed({
          title: 'Levels Reset',
          description: `Reset **${reset}** members to level 0 and removed level roles from **${rolesCleared}** members.`,
          color: 'success',
        }),
      ],
    });
    logger.info(`[ADMIN] ${interaction.user.tag} reset ALL levels (${reset} users) in guild ${guild.id}`);
  },
};
