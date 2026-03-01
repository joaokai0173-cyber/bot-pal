const { 
  Client, GatewayIntentBits, Partials,
  ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder,
  EmbedBuilder, ButtonBuilder, ButtonStyle
} = require('discord.js');

require('dotenv').config();

/* =========================
   SERVIDOR WEB (RENDER)
========================= */
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("PAL Bot está online!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor web rodando na porta ${PORT}`);
});

/* =========================
   CONFIGURAÇÕES
========================= */

const COMMANDS_CHANNEL_ID = '1474459912536064020';
const FREE_AGENCY_CHANNEL_ID = '1474460168929677545';
const TRANSACTIONS_CHANNEL_ID = '1474460210822385684';
const PINGS_CHANNEL_ID = '1477399078332534895';

const MANAGER_D1_ROLE = '1474459334879481868';
const MANAGER_D2_ROLE = '1474459324033007718';

const TIMES = {
  '1476688548567580775': 'Flamengo',
  '1474459120798273763': 'Palmeiras',
  '1474459269821763777': 'Boca Junior',
  '1474459259373748384': 'Colo Colo',
  '1474459248539996303': 'Grêmio',
  '1474459225148362924': 'Penarol',
  '1474459236514926593': 'Atlético Mineiro',
  '1474459214758940702': 'River Plate',
  '1474459203295776951': 'Fluminense',
  '1474459192877256784': 'Del Valle',
  '1474459182265798657': 'Nacional',
  '1474459165689647224': 'Corinthians',
  '1474459144307347710': 'Cruzeiro',
  '1474459109515591721': 'Liga de Quito',
  '1474459133825650811': 'Internacional',
  '1474459155032182855': 'Barcelona SC'
};

const ROLES = {
  '⚽': '1477402850769506434',
  '📸': '1474459099369308447',
  '💢': '1477403357349150770',
  '⭐': '1477403717736337438'
};

/* =========================
   CLIENT
========================= */

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}!`);
});

/* =========================
   REACTION ROLES
========================= */

client.on('messageReactionAdd', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch();
  if (reaction.message.channel.id !== PINGS_CHANNEL_ID) return;

  const member = reaction.message.guild.members.cache.get(user.id);

  if (ROLES[reaction.emoji.name]) {
    await member.roles.add(ROLES[reaction.emoji.name]);
  } else {
    reaction.users.remove(user.id);
  }
});

client.on('messageReactionRemove', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch();
  if (reaction.message.channel.id !== PINGS_CHANNEL_ID) return;

  const member = reaction.message.guild.members.cache.get(user.id);

  if (ROLES[reaction.emoji.name]) {
    await member.roles.remove(ROLES[reaction.emoji.name]);
  }
});

/* =========================
   INTERAÇÕES
========================= */

client.on('interactionCreate', async interaction => {

  if (interaction.isChatInputCommand()) {

    /* ===== FREE AGENTS ===== */
    if (interaction.commandName === 'free-agents') {

      if (interaction.channel.id !== COMMANDS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #commands.', ephemeral: true });

      const modal = new ModalBuilder()
        .setCustomId('freeAgentModal')
        .setTitle('Preencher Perfil');

      const posicao = new TextInputBuilder()
        .setCustomId('posicao')
        .setLabel('Qual sua posição?')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const experiencia = new TextInputBuilder()
        .setCustomId('experiencia')
        .setLabel('Qual sua experiência?')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const sobre = new TextInputBuilder()
        .setCustomId('sobre')
        .setLabel('Fale sobre você')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(posicao),
        new ActionRowBuilder().addComponents(experiencia),
        new ActionRowBuilder().addComponents(sobre)
      );

      await interaction.showModal(modal);
    }

    /* ===== CONTRACT ===== */
    if (interaction.commandName === 'contract') {

      if (interaction.channel.id !== TRANSACTIONS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #transactions.', ephemeral: true });

      const isManager =
        interaction.member.roles.cache.has(MANAGER_D1_ROLE) ||
        interaction.member.roles.cache.has(MANAGER_D2_ROLE);

      if (!isManager)
        return interaction.reply({ content: '❌ Apenas Managers podem enviar contratos.', ephemeral: true });

      const managerTeamRole = interaction.member.roles.cache.find(role => TIMES[role.id]);

      if (!managerTeamRole)
        return interaction.reply({ content: '❌ Você não possui cargo de time.', ephemeral: true });

      const teamName = TIMES[managerTeamRole.id];
      const target = interaction.options.getUser('jogador');
      const member = interaction.guild.members.cache.get(target.id);

      if (member.roles.cache.some(r => Object.keys(TIMES).includes(r.id)))
        return interaction.reply({ content: '❌ Jogador já possui contrato.', ephemeral: true });

      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('📜 CONTRATO OFICIAL - PAL')
        .setDescription(
`🏆 **Time:** ${teamName}
👤 **Manager:** ${interaction.user}
📝 **Jogador:** ${target}

${target}, você aceita jogar pelo **${teamName}**?`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`accept_${target.id}_${managerTeamRole.id}`)
          .setLabel('Aceitar')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`reject_${target.id}`)
          .setLabel('Recusar')
          .setStyle(ButtonStyle.Danger)
      );

      await interaction.reply({ embeds: [embed], components: [row] });
    }

    /* ===== RELEASE ===== */
    if (interaction.commandName === 'release') {

      if (interaction.channel.id !== TRANSACTIONS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #transactions.', ephemeral: true });

      const managerTeamRole = interaction.member.roles.cache.find(role => TIMES[role.id]);

      if (!managerTeamRole)
        return interaction.reply({ content: '❌ Você não possui cargo de time válido.', ephemeral: true });

      const target = interaction.options.getUser('jogador');
      const member = interaction.guild.members.cache.get(target.id);

      if (!member.roles.cache.has(managerTeamRole.id))
        return interaction.reply({ content: '❌ Esse jogador não pertence ao seu time.', ephemeral: true });

      await member.roles.remove(managerTeamRole.id);

      await interaction.reply(`🚫 ${target} foi dispensado do ${TIMES[managerTeamRole.id]}.`);
    }
  }

  /* ===== BOTÕES ===== */
  if (interaction.isButton()) {

    const parts = interaction.customId.split('_');
    const action = parts[0];
    const userId = parts[1];

    if (interaction.user.id !== userId)
      return interaction.reply({ content: '❌ Apenas o jogador pode responder.', ephemeral: true });

    const member = interaction.guild.members.cache.get(userId);

    if (action === 'accept') {
      const teamRoleId = parts[2];
      await member.roles.add(teamRoleId);
      await interaction.update({ content: '✅ Contrato aceito!', embeds: [], components: [] });
    }

    if (action === 'reject') {
      await interaction.update({ content: '❌ Contrato recusado.', embeds: [], components: [] });
    }
  }

  /* ===== MODAL ===== */
  if (interaction.isModalSubmit() && interaction.customId === 'freeAgentModal') {

    const posicao = interaction.fields.getTextInputValue('posicao');
    const experiencia = interaction.fields.getTextInputValue('experiencia');
    const sobre = interaction.fields.getTextInputValue('sobre');

    const canal = interaction.guild.channels.cache.get(FREE_AGENCY_CHANNEL_ID);

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🎯 Jogador Disponível')
      .addFields(
        { name: '👤 Jogador', value: `${interaction.user}` },
        { name: '⚽ Posição', value: posicao },
        { name: '📜 Experiência', value: experiencia },
        { name: '📝 Sobre Mim', value: sobre }
      )
      .setTimestamp();

    await canal.send({ embeds: [embed] });
    await interaction.reply({ content: '✅ Perfil enviado!', ephemeral: true });
  }
});

/* =========================
   LOGIN
========================= */

client.login(process.env.TOKEN);