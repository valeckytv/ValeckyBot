// xpSystem.js

import { logger } from '../../utils/logger.js';
import { getLevelingConfig, getXpForLevel, getUserLevelData, saveUserLevelData } from './leveling.js';
import { logEvent, EVENT_TYPES } from '../loggingService.js';
import { formatLogLine } from '../../utils/logging/logEmbeds.js';
import { Mutex } from '../../utils/mutex.js';
import { wrapServiceBoundary } from '../../utils/errorHandler.js';
import { botConfig, resolveChannel, formatLevelUpMessage, syncLevelRoles } from '../../config/bot.js';
import { createLevelUpCard } from './levelUpCard.js';

/**
 * Award XP to a member. Returns null when XP is skipped (disabled/invalid amount).
 * Throws on storage or unexpected failures.
 */
export const addXp = wrapServiceBoundary(async function addXp(client, guild, member, xpToAdd) {
  const lockKey = `leveling:${guild.id}:${member.user.id}`;
  return await Mutex.runExclusive(lockKey, async () => {
    if (!xpToAdd || xpToAdd <= 0) {
      return null;
    }

    const config = await getLevelingConfig(client, guild.id);

    if (!config.enabled) {
      return null;
    }

    const levelData = await getUserLevelData(client, guild.id, member.user.id);

    levelData.xp += xpToAdd;
    levelData.totalXp += xpToAdd;
    levelData.lastMessage = Date.now();

    let xpNeededForNextLevel = getXpForLevel(levelData.level);
    let didLevelUp = false;
    const initialLevel = levelData.level;

    while (levelData.xp >= xpNeededForNextLevel && levelData.level < 1000) {
      levelData.xp -= xpNeededForNextLevel;
      levelData.level += 1;
      didLevelUp = true;
      xpNeededForNextLevel = getXpForLevel(levelData.level);

      logger.info(`🎉 ${member.user.tag} leveled up to level ${levelData.level} in ${guild.name}`);

      if (config.roleRewards && config.roleRewards[levelData.level]) {
        await awardRoleReward(guild, member, config.roleRewards[levelData.level], levelData.level);
      }
    }

    if (didLevelUp) {
      // Give the reward role for the new level and remove the old one (bot.js → leveling.roleRewards)
      const earnedRole = await syncLevelRoles(member, levelData.level);

      if (config.announceLevelUp !== false && botConfig.leveling.levelUp.enabled) {
        await sendLevelUpAnnouncement(client, guild, member, levelData, config, earnedRole, initialLevel);
      }

      try {
        await logEvent({
          client,
          guildId: guild.id,
          eventType: EVENT_TYPES.LEVELING_LEVELUP,
          data: {
            title: 'Level Up',
            lines: [
              formatLogLine('Member', `${member.user.tag} (\`${member.user.id}\`)`),
              formatLogLine('New Level', levelData.level.toString()),
              formatLogLine('Levels Gained', (levelData.level - initialLevel).toString()),
              formatLogLine('Total XP', levelData.totalXp.toString()),
            ],
            userId: member.user.id,
          },
        });
      } catch (logError) {
        logger.debug('Failed to log leveling event:', logError.message);
      }
    }

    await saveUserLevelData(client, guild.id, member.user.id, levelData);

    return {
      level: levelData.level,
      xp: levelData.xp,
      totalXp: levelData.totalXp,
      xpNeeded: getXpForLevel(levelData.level + 1),
      leveledUp: didLevelUp,
    };
  });
}, {
  service: 'xpSystem',
  operation: 'addXp',
  userMessage: 'Failed to award XP. Please try again.',
});

async function awardRoleReward(guild, member, roleId, level) {
  try {
    const role = guild.roles.cache.get(roleId);

    if (!role) {
      logger.warn(`Role ${roleId} not found for level ${level} reward in guild ${guild.id}`);
      return;
    }

    if (member.roles.cache.has(roleId)) {
      return;
    }

    await member.roles.add(role, `Level ${level} reward`);
    logger.info(`✅ Awarded role ${role.name} to ${member.user.tag} for reaching level ${level}`);
  } catch (error) {
    logger.error(`Failed to award role reward to ${member.user.id}:`, error);
  }
}

async function sendLevelUpAnnouncement(client, guild, member, levelData, config, earnedRole = null, oldLevel = levelData.level - 1) {
  try {
    // Priority: bot.js channel → channel saved with /level setup → server system channel
    const levelUpChannel =
      resolveChannel(guild, botConfig.leveling.levelUp.channel) ||
      (config.levelUpChannel ? guild.channels.cache.get(config.levelUpChannel) : null) ||
      guild.systemChannel;

    if (!levelUpChannel || !levelUpChannel.isTextBased()) {
      return;
    }

    const permissions = levelUpChannel.permissionsFor(guild.members.me);
    const withImage = botConfig.leveling.levelUp.includeImage !== false;
    const needed = withImage ? ['SendMessages', 'AttachFiles'] : ['SendMessages'];
    if (!permissions || !permissions.has(needed)) {
      logger.warn(`Missing permissions to send levelup message in ${levelUpChannel.id}`);
      return;
    }

    const message = botConfig.leveling.levelUp.message
      ? formatLevelUpMessage(member, levelData.level, levelData.totalXp, earnedRole)
      : (config.levelUpMessage || '{user} has leveled up to level {level}!')
          .replace(/{user}/g, member.toString())
          .replace(/{level}/g, levelData.level)
          .replace(/{xp}/g, levelData.xp)
          .replace(/{xpNeeded}/g, getXpForLevel(levelData.level + 1));

    // Arcane-style image card (bot banner background, avatar, "old • new" level, earned role)
    const card = withImage
      ? await createLevelUpCard(client, guild, member, oldLevel, levelData.level, earnedRole)
      : null;

    // Text can be empty for levels without a role (the {earned:...} tag) — the card still posts.
    if (!message && !card) return;

    await levelUpChannel.send({
      content: message || undefined,
      files: card ? [card] : [],
      allowedMentions: { users: [member.id], roles: [] },
    }).catch(error => {
      logger.error(`Failed to send level up message in channel ${levelUpChannel.id}:`, error);
    });
  } catch (error) {
    logger.error('Error sending level up announcement:', error);
  }
}
