// ticketPanelStyle.js — Ticket Tool–style "Ticket Opener" panel. Text/colors live in src/config/bot.js → tickets.panel
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { botConfig, getColor } from '../config/bot.js';

const OLD_DEFAULT_MESSAGE = 'Click the button below to create a support ticket.';
const OLD_DEFAULT_LABEL = 'Create Ticket';

const STYLES = {
  grey: ButtonStyle.Secondary,
  blurple: ButtonStyle.Primary,
  green: ButtonStyle.Success,
  red: ButtonStyle.Danger,
};

function panelSettings() {
  return botConfig.tickets?.panel ?? {};
}

// Text saved with /ticket setup wins, unless it's the old built-in default.
function pickText(saved, oldDefault, fallback) {
  return saved && saved !== oldDefault ? saved : fallback;
}

export function buildTicketPanelEmbed(guildConfig = {}, client = null) {
  const p = panelSettings();
  const embed = new EmbedBuilder()
    .setTitle(p.title || 'Ticket Opener')
    .setDescription(
      pickText(guildConfig.ticketPanelMessage, OLD_DEFAULT_MESSAGE,
        p.message || 'To create a ticket use the Create ticket button'),
    )
    .setColor(getColor(p.color || '#57F287'));

  const footerText = p.footer === undefined
    ? (client?.user ? `${client.user.username} - Ticketing without clutter` : null)
    : p.footer;
  if (footerText) {
    embed.setFooter({
      text: footerText,
      iconURL: client?.user?.displayAvatarURL?.() || undefined,
    });
  }
  return embed;
}

export function buildTicketPanelButtons(guildConfig = {}) {
  const p = panelSettings();
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('create_ticket')
      .setLabel(pickText(guildConfig.ticketButtonLabel, OLD_DEFAULT_LABEL, p.buttonLabel || 'Create ticket'))
      .setStyle(STYLES[p.buttonStyle] ?? ButtonStyle.Secondary)
      .setEmoji(p.buttonEmoji || '📩'),
  );
}
